-- ============================================================
-- Taklifnoma Studio — admin dashboard and analytics
--
-- Apply after 0001_init.sql:
--   supabase db push
--   or paste into the project's SQL editor.
--
-- Every function here is SECURITY DEFINER and starts with an
-- is_admin() guard, so the browser cannot bypass the role check
-- by calling the RPC directly. No function returns passwords,
-- tokens, IP addresses or other secrets.
-- ============================================================

-- ------------------------------------------------------------
-- Columns the dashboard needs
-- ------------------------------------------------------------

-- Account status, used by user management. Suspended users can
-- still read their own data; the flag is informational plus a
-- guard for future writes.
alter table public.profiles
  add column if not exists status text not null default 'active'
  check (status in ('active', 'suspended'));

-- Unique-visit key. One random session id per browser visit; no
-- IP address and no cross-site identifier.
alter table public.invitation_views
  add column if not exists viewer_key text;

create index if not exists views_viewer_idx
  on public.invitation_views (invitation_id, viewer_key);

-- Template metadata managed from the admin panel.
alter table public.templates
  add column if not exists featured boolean not null default false,
  add column if not exists sort_order integer not null default 0;

-- A template that is still referenced by a user's invitation must
-- not disappear. Deletion is blocked by a trigger; archiving is the
-- supported path.
create or replace function public.protect_template_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.invitations where template_id = old.id) then
    raise exception 'template_in_use: move invitations to another template first'
      using errcode = '23503';
  end if;
  return old;
end;
$$;

drop trigger if exists templates_protect_delete on public.templates;
create trigger templates_protect_delete
  before delete on public.templates
  for each row execute function public.protect_template_delete();

-- ------------------------------------------------------------
-- Overview: one call, real aggregates
-- ------------------------------------------------------------
create or replace function public.admin_overview(p_days integer default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_days integer := greatest(1, least(coalesce(p_days, 30), 365));
  v_from timestamptz := date_trunc('day', now()) - make_interval(days => v_days - 1);
  v_result jsonb;
begin
  if not public.is_admin() then
    raise exception 'not_authorised' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'days', v_days,
    'from', v_from,
    'totals', jsonb_build_object(
      'users', (select count(*) from public.profiles),
      'admins', (select count(*) from public.profiles where role = 'admin'),
      'suspended', (select count(*) from public.profiles where status = 'suspended'),
      'invitations', (select count(*) from public.invitations),
      'published', (select count(*) from public.invitations where status = 'published'),
      'drafts', (select count(*) from public.invitations where status = 'draft'),
      'guests', (select count(*) from public.guests),
      'templates', (select count(*) from public.templates),
      'templates_archived', (select count(*) from public.templates where archived),
      'categories', (select count(*) from public.categories),
      -- Range-scoped numbers. The UI labels the range, so a zero
      -- here means "nothing in this range", not "unknown".
      'views', (select count(*) from public.invitation_views where viewed_at >= v_from),
      'unique_views', (
        select count(distinct coalesce(viewer_key, guest_id::text, id::text))
        from public.invitation_views where viewed_at >= v_from
      ),
      'rsvps', (select count(*) from public.rsvps where created_at >= v_from),
      'attending', (
        select coalesce(sum(seats), 0) from public.rsvps
        where created_at >= v_from and answer = 'yes'
      ),
      'new_invitations', (select count(*) from public.invitations where created_at >= v_from),
      'new_published', (
        select count(*) from public.invitations where published_at >= v_from
      )
    ),
    'daily', coalesce((
      select jsonb_agg(row order by row->>'day')
      from (
        select jsonb_build_object(
          'day', to_char(d.day, 'YYYY-MM-DD'),
          'views', coalesce(v.count, 0),
          'unique_views', coalesce(v.unique_count, 0),
          'rsvps', coalesce(r.count, 0)
        ) as row
        from generate_series(v_from, date_trunc('day', now()), interval '1 day') as d(day)
        left join (
          select date_trunc('day', viewed_at) as day,
                 count(*) as count,
                 count(distinct coalesce(viewer_key, guest_id::text, id::text)) as unique_count
          from public.invitation_views
          where viewed_at >= v_from
          group by 1
        ) v on v.day = d.day
        left join (
          select date_trunc('day', created_at) as day, count(*) as count
          from public.rsvps
          where created_at >= v_from
          group by 1
        ) r on r.day = d.day
      ) rows
    ), '[]'::jsonb),
    'template_usage', coalesce((
      select jsonb_agg(row order by (row->>'invitations')::int desc, row->>'name')
      from (
        select jsonb_build_object(
          'template_id', t.id,
          'name', t.name,
          'category_id', t.category_id,
          'archived', t.archived,
          'featured', t.featured,
          'invitations', count(i.id),
          'published', count(i.id) filter (where i.status = 'published')
        ) as row
        from public.templates t
        left join public.invitations i on i.template_id = t.id
        group by t.id, t.name, t.category_id, t.archived, t.featured
      ) rows
    ), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

-- ------------------------------------------------------------
-- Daily activity across the platform (users, invitations, RSVP)
-- ------------------------------------------------------------
create or replace function public.admin_daily_activity(p_days integer default 30)
returns table (
  day date,
  new_users integer,
  new_invitations integer,
  published integer,
  views integer,
  unique_views integer,
  rsvps integer
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_days integer := greatest(1, least(coalesce(p_days, 30), 365));
  v_from timestamptz := date_trunc('day', now()) - make_interval(days => v_days - 1);
begin
  if not public.is_admin() then
    raise exception 'not_authorised' using errcode = '42501';
  end if;

  return query
  select d.day::date,
    coalesce(u.count, 0)::int,
    coalesce(i.invitations, 0)::int,
    coalesce(i.published, 0)::int,
    coalesce(v.views, 0)::int,
    coalesce(v.unique_views, 0)::int,
    coalesce(r.count, 0)::int
  from generate_series(v_from, date_trunc('day', now()), interval '1 day') as d(day)
  left join (
    select date_trunc('day', created_at) as day, count(*) as count
    from public.profiles group by 1
  ) u on u.day = d.day
  left join (
    select date_trunc('day', created_at) as day,
           count(*) as invitations,
           count(*) filter (where status = 'published') as published
    from public.invitations group by 1
  ) i on i.day = d.day
  left join (
    select date_trunc('day', viewed_at) as day,
           count(*) as views,
           count(distinct coalesce(viewer_key, guest_id::text, id::text)) as unique_views
    from public.invitation_views group by 1
  ) v on v.day = d.day
  left join (
    select date_trunc('day', created_at) as day, count(*) as count
    from public.rsvps group by 1
  ) r on r.day = d.day
  where d.day >= v_from
  order by d.day;
end;
$$;

-- ------------------------------------------------------------
-- Users: search, status and ownership counts. No passwords.
-- ------------------------------------------------------------
create or replace function public.admin_users(p_search text default '', p_limit integer default 50)
returns table (
  user_id uuid,
  email text,
  full_name text,
  phone text,
  role text,
  status text,
  created_at timestamptz,
  invitations integer,
  published integer,
  views integer,
  last_activity timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_search text := trim(coalesce(p_search, ''));
  v_limit integer := greatest(1, least(coalesce(p_limit, 50), 200));
begin
  if not public.is_admin() then
    raise exception 'not_authorised' using errcode = '42501';
  end if;

  return query
  select p.id,
         coalesce(a.email, ''),
         p.full_name,
         p.phone,
         p.role,
         p.status,
         p.created_at,
         count(i.id)::int,
         count(i.id) filter (where i.status = 'published')::int,
         coalesce(sum((select count(*) from public.invitation_views v where v.invitation_id = i.id)), 0)::int,
         greatest(
           coalesce(max(i.updated_at), 'epoch'::timestamptz),
           coalesce(max(v.last_view), 'epoch'::timestamptz)
         )
  from public.profiles p
  left join auth.users a on a.id = p.id
  left join public.invitations i on i.owner_id = p.id
  left join lateral (
    select max(viewed_at) as last_view
    from public.invitation_views v2
    where v2.invitation_id = i.id
  ) v on true
  where v_search = ''
     or p.full_name ilike '%' || v_search || '%'
     or coalesce(a.email, '') ilike '%' || v_search || '%'
  group by p.id, a.email, p.full_name, p.phone, p.role, p.status, p.created_at
  order by p.created_at desc
  limit v_limit;
end;
$$;

-- ------------------------------------------------------------
-- Admin reads of invitations with their owner (no guest tokens)
-- ------------------------------------------------------------
create or replace function public.admin_invitations(p_search text default '', p_limit integer default 100)
returns table (
  id uuid,
  title text,
  slug text,
  status text,
  template_id text,
  owner_id uuid,
  owner_email text,
  owner_name text,
  created_at timestamptz,
  updated_at timestamptz,
  published_at timestamptz,
  views integer,
  unique_views integer,
  rsvps integer,
  attending integer
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_search text := trim(coalesce(p_search, ''));
  v_limit integer := greatest(1, least(coalesce(p_limit, 100), 500));
begin
  if not public.is_admin() then
    raise exception 'not_authorised' using errcode = '42501';
  end if;

  return query
  select i.id, i.title, i.slug, i.status, i.template_id, i.owner_id,
         coalesce(a.email, ''), p.full_name,
         i.created_at, i.updated_at, i.published_at,
         (select count(*) from public.invitation_views v where v.invitation_id = i.id)::int,
         (select count(distinct coalesce(v.viewer_key, v.guest_id::text, v.id::text))
            from public.invitation_views v where v.invitation_id = i.id)::int,
         (select count(*) from public.rsvps r where r.invitation_id = i.id)::int,
         (select coalesce(sum(r.seats), 0) from public.rsvps r
            where r.invitation_id = i.id and r.answer = 'yes')::int
  from public.invitations i
  left join public.profiles p on p.id = i.owner_id
  left join auth.users a on a.id = i.owner_id
  where v_search = ''
     or i.title ilike '%' || v_search || '%'
     or i.slug ilike '%' || v_search || '%'
     or coalesce(a.email, '') ilike '%' || v_search || '%'
  order by i.updated_at desc
  limit v_limit;
end;
$$;

-- ------------------------------------------------------------
-- One invitation: range analytics for owners and admins.
-- The RLS policies already limit owners to their own rows; the
-- function adds the same check explicitly.
-- ------------------------------------------------------------
create or replace function public.invitation_analytics(p_id uuid, p_days integer default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_days integer := greatest(1, least(coalesce(p_days, 30), 365));
  v_from timestamptz := date_trunc('day', now()) - make_interval(days => v_days - 1);
  v_owner uuid;
  v_result jsonb;
begin
  select owner_id into v_owner from public.invitations where id = p_id;
  if v_owner is null then
    raise exception 'invitation_not_found' using errcode = 'P0002';
  end if;
  if not (public.is_admin() or v_owner = auth.uid()) then
    raise exception 'not_authorised' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'days', v_days,
    'from', v_from,
    'totals', jsonb_build_object(
      'views', (select count(*) from public.invitation_views where invitation_id = p_id and viewed_at >= v_from),
      'unique_views', (
        select count(distinct coalesce(viewer_key, guest_id::text, id::text))
        from public.invitation_views where invitation_id = p_id and viewed_at >= v_from
      ),
      'all_views', (select count(*) from public.invitation_views where invitation_id = p_id),
      'rsvps', (select count(*) from public.rsvps where invitation_id = p_id and created_at >= v_from),
      'attending', (
        select coalesce(sum(seats), 0) from public.rsvps
        where invitation_id = p_id and answer = 'yes' and created_at >= v_from
      ),
      'declined', (
        select count(*) from public.rsvps
        where invitation_id = p_id and answer = 'no' and created_at >= v_from
      ),
      'maybe', (
        select count(*) from public.rsvps
        where invitation_id = p_id and answer = 'maybe' and created_at >= v_from
      )
    ),
    'daily', coalesce((
      select jsonb_agg(jsonb_build_object('day', to_char(d.day, 'YYYY-MM-DD'),
                                          'views', coalesce(v.count, 0),
                                          'unique_views', coalesce(v.unique_count, 0),
                                          'rsvps', coalesce(r.count, 0))
                       order by to_char(d.day, 'YYYY-MM-DD'))
      from generate_series(v_from, date_trunc('day', now()), interval '1 day') as d(day)
      left join (
        select date_trunc('day', viewed_at) as day, count(*) as count,
               count(distinct coalesce(viewer_key, guest_id::text, id::text)) as unique_count
        from public.invitation_views
        where invitation_id = p_id and viewed_at >= v_from
        group by 1
      ) v on v.day = d.day
      left join (
        select date_trunc('day', created_at) as day, count(*) as count
        from public.rsvps
        where invitation_id = p_id and created_at >= v_from
        group by 1
      ) r on r.day = d.day
    ), '[]'::jsonb),
    'recent_views', coalesce((
      select jsonb_agg(jsonb_build_object('id', id, 'at', viewed_at, 'device', device)
                       order by viewed_at desc)
      from (
        select id, viewed_at, device from public.invitation_views
        where invitation_id = p_id
        order by viewed_at desc limit 20
      ) recent
    ), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

-- ------------------------------------------------------------
-- RSVP feed for the admin dashboard
-- ------------------------------------------------------------
create or replace function public.admin_rsvp_feed(p_limit integer default 50)
returns table (
  id uuid,
  invitation_id uuid,
  invitation_title text,
  name text,
  answer text,
  seats integer,
  message text,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_limit integer := greatest(1, least(coalesce(p_limit, 50), 200));
begin
  if not public.is_admin() then
    raise exception 'not_authorised' using errcode = '42501';
  end if;

  return query
  select r.id, r.invitation_id, i.title, r.name, r.answer, r.seats, r.message, r.created_at
  from public.rsvps r
  join public.invitations i on i.id = r.invitation_id
  order by r.created_at desc
  limit v_limit;
end;
$$;

-- ------------------------------------------------------------
-- Template management (admin only)
-- ------------------------------------------------------------
create or replace function public.admin_update_template(
  p_id text,
  p_name text default null,
  p_description text default null,
  p_category_id text default null,
  p_featured boolean default null,
  p_sort_order integer default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not_authorised' using errcode = '42501';
  end if;

  update public.templates set
    name = coalesce(nullif(trim(p_name), ''), name),
    description = coalesce(p_description, description),
    category_id = coalesce(p_category_id, category_id),
    featured = coalesce(p_featured, featured),
    sort_order = coalesce(p_sort_order, sort_order)
  where id = p_id;

  if not found then
    raise exception 'template_not_found' using errcode = 'P0002';
  end if;
end;
$$;

create or replace function public.admin_archive_template(p_id text, p_archived boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not_authorised' using errcode = '42501';
  end if;

  update public.templates set archived = coalesce(p_archived, true) where id = p_id;
  if not found then
    raise exception 'template_not_found' using errcode = 'P0002';
  end if;
end;
$$;

-- Moves invitations from one template to another before deletion.
create or replace function public.admin_migrate_template(p_from text, p_to text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_moved integer;
begin
  if not public.is_admin() then
    raise exception 'not_authorised' using errcode = '42501';
  end if;
  if not exists (select 1 from public.templates where id = p_to) then
    raise exception 'target_template_not_found' using errcode = 'P0002';
  end if;

  update public.invitations set template_id = p_to where template_id = p_from;
  get diagnostics v_moved = row_count;
  return v_moved;
end;
$$;

-- ------------------------------------------------------------
-- Categories (admin only; RLS already covers the table)
-- ------------------------------------------------------------
create or replace function public.admin_upsert_category(
  p_id text,
  p_name text,
  p_description text default '',
  p_sort_order integer default 0
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not_authorised' using errcode = '42501';
  end if;

  insert into public.categories (id, name, latin, description, sort_order)
  values (p_id, p_name, p_name, coalesce(p_description, ''), coalesce(p_sort_order, 0))
  on conflict (id) do update
    set name = excluded.name,
        description = excluded.description,
        sort_order = excluded.sort_order;
end;
$$;

-- ------------------------------------------------------------
-- Grants
-- ------------------------------------------------------------
revoke all on function public.admin_overview(integer) from public;
revoke all on function public.admin_daily_activity(integer) from public;
revoke all on function public.admin_users(text, integer) from public;
revoke all on function public.admin_invitations(text, integer) from public;
revoke all on function public.invitation_analytics(uuid, integer) from public;
revoke all on function public.admin_rsvp_feed(integer) from public;
revoke all on function public.admin_update_template(text, text, text, text, boolean, integer) from public;
revoke all on function public.admin_archive_template(text, boolean) from public;
revoke all on function public.admin_migrate_template(text, text) from public;
revoke all on function public.admin_upsert_category(text, text, text, integer) from public;

grant execute on function public.admin_overview(integer) to authenticated;
grant execute on function public.admin_daily_activity(integer) to authenticated;
grant execute on function public.admin_users(text, integer) to authenticated;
grant execute on function public.admin_invitations(text, integer) to authenticated;
grant execute on function public.invitation_analytics(uuid, integer) to authenticated;
grant execute on function public.admin_rsvp_feed(integer) to authenticated;
grant execute on function public.admin_update_template(text, text, text, text, boolean, integer) to authenticated;
grant execute on function public.admin_archive_template(text, boolean) to authenticated;
grant execute on function public.admin_migrate_template(text, text) to authenticated;
grant execute on function public.admin_upsert_category(text, text, text, integer) to authenticated;
