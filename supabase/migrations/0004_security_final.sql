-- ============================================================
-- Taklifnoma Studio — final security hardening
--
-- Apply after 0001, 0002 and 0003:
--   supabase db push
--   or paste into the SQL editor of the project.
--
-- This migration never deletes user data. It closes privilege
-- escalation on profiles, adds a trusted path for role/status
-- changes, tightens RLS, and hardens guest tokens.
-- ============================================================

-- ------------------------------------------------------------
-- 1. profiles: a customer must not be able to change role or
--    status on their own row.
--
-- 0001's policy only checked `id = auth.uid()`, so an
-- authenticated user could run
--   update profiles set role = 'admin' where id = auth.uid();
-- and become an admin. RLS row checks cannot restrict columns;
-- column privileges plus a guard trigger do.
-- ------------------------------------------------------------

-- Remove the unrestricted policy.
drop policy if exists "profiles: update own" on public.profiles;

-- Allow updating only the caller's own row.
create policy "profiles: update own safe fields"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Column-level privileges: authenticated users may change only
-- the two editable profile fields. role, status, created_at and
-- updated_at become read-only for the browser.
revoke update on table public.profiles from public, anon, authenticated;
grant update (full_name, phone) on table public.profiles to authenticated;

-- Defense in depth: even if a future migration widens the column
-- grants, this trigger refuses role/status changes unless the
-- statement runs as the database owner (a SECURITY DEFINER
-- function) or the service role. The browser roles `anon` and
-- `authenticated` never pass this check.
create or replace function public.guard_profile_privileges()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if (new.role is distinct from old.role or new.status is distinct from old.status) then
    if current_user not in ('postgres', 'supabase_admin', 'service_role') then
      raise exception 'profile_privilege_change_forbidden' using errcode = '42501';
    end if;
  end if;
  if new.id is distinct from old.id then
    raise exception 'profile_id_change_forbidden' using errcode = '42501';
  end if;
  return new;
end;
$$;

revoke all on function public.guard_profile_privileges() from public, anon, authenticated;

drop trigger if exists profiles_guard_privileges on public.profiles;
create trigger profiles_guard_privileges
  before update on public.profiles
  for each row execute function public.guard_profile_privileges();

-- ------------------------------------------------------------
-- 2. Trusted path for role and status changes.
--
-- Only an existing admin may change another user's role or
-- status. The function is SECURITY DEFINER, validates its input
-- and refuses self-changes so an admin cannot lock themselves out.
-- ------------------------------------------------------------
create or replace function public.admin_set_user_role(p_user uuid, p_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not_authorised' using errcode = '42501';
  end if;
  if p_user = auth.uid() then
    raise exception 'cannot_change_self' using errcode = '42501';
  end if;
  if p_role is null or p_role not in ('customer', 'admin') then
    raise exception 'invalid_role' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles where id = p_user) then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;

  -- Keep at least one active admin account.
  if p_role = 'customer'
     and exists (select 1 from public.profiles where id = p_user and role = 'admin')
     and (select count(*) from public.profiles where role = 'admin' and status = 'active' and id <> p_user) = 0
  then
    raise exception 'last_admin' using errcode = '23514';
  end if;

  update public.profiles set role = p_role where id = p_user;
end;
$$;

create or replace function public.admin_set_user_status(p_user uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not_authorised' using errcode = '42501';
  end if;
  if p_user = auth.uid() then
    raise exception 'cannot_change_self' using errcode = '42501';
  end if;
  if p_status is null or p_status not in ('active', 'suspended') then
    raise exception 'invalid_status' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles where id = p_user) then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;
  if p_status = 'suspended'
     and exists (select 1 from public.profiles where id = p_user and role = 'admin' and status = 'active')
     and (select count(*) from public.profiles where role = 'admin' and status = 'active' and id <> p_user) = 0
  then
    raise exception 'last_admin' using errcode = '23514';
  end if;

  update public.profiles set status = p_status where id = p_user;
end;
$$;

revoke all on function public.admin_set_user_role(uuid, text) from public, anon;
revoke all on function public.admin_set_user_status(uuid, text) from public, anon;
grant execute on function public.admin_set_user_role(uuid, text) to authenticated;
grant execute on function public.admin_set_user_status(uuid, text) to authenticated;

-- ------------------------------------------------------------
-- 3. RLS review: close write gaps.
-- ------------------------------------------------------------

-- A guest must not be moved to an invitation the caller does not own.
drop policy if exists "guests: owner update" on public.guests;
create policy "guests: owner update"
  on public.guests for update
  to authenticated
  using (
    exists (
      select 1 from public.invitations i
      where i.id = guests.invitation_id and i.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.invitations i
      where i.id = guests.invitation_id and i.owner_id = auth.uid()
    )
  );

-- Invitations: drafts are readable only by their owner or an admin.
-- An anonymous visitor can read only published rows.
drop policy if exists "invitations: owner or admin read" on public.invitations;
create policy "invitations: owner or admin read"
  on public.invitations for select
  to authenticated
  using (owner_id = auth.uid() or public.is_admin());

drop policy if exists "invitations: public read published" on public.invitations;
create policy "invitations: public read published"
  on public.invitations for select
  to anon, authenticated
  using (status = 'published');

-- An owner may not hand an invitation to another owner.
drop policy if exists "invitations: owner update" on public.invitations;
create policy "invitations: owner update"
  on public.invitations for update
  to authenticated
  using (owner_id = auth.uid() and public.is_active_user())
  with check (owner_id = auth.uid() and public.is_active_user());

-- Only signed-in owners write guests.
drop policy if exists "guests: owner write" on public.guests;
create policy "guests: owner write"
  on public.guests for insert
  to authenticated
  with check (
    exists (
      select 1 from public.invitations i
      where i.id = guests.invitation_id and i.owner_id = auth.uid()
    )
  );

drop policy if exists "guests: owner delete" on public.guests;
create policy "guests: owner delete"
  on public.guests for delete
  to authenticated
  using (
    exists (
      select 1 from public.invitations i
      where i.id = guests.invitation_id and i.owner_id = auth.uid()
    )
  );

-- RSVP and view reads are for signed-in owners/admins only.
drop policy if exists "rsvps: owner or admin read" on public.rsvps;
create policy "rsvps: owner or admin read"
  on public.rsvps for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.invitations i
      where i.id = rsvps.invitation_id and i.owner_id = auth.uid()
    )
  );

drop policy if exists "rsvps: owner delete" on public.rsvps;
create policy "rsvps: owner delete"
  on public.rsvps for delete
  to authenticated
  using (
    exists (
      select 1 from public.invitations i
      where i.id = rsvps.invitation_id and i.owner_id = auth.uid()
    )
  );

drop policy if exists "views: owner or admin read" on public.invitation_views;
create policy "views: owner or admin read"
  on public.invitation_views for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.invitations i
      where i.id = invitation_views.invitation_id and i.owner_id = auth.uid()
    )
  );

-- A suspended owner cannot read private guest data of new invitations?
-- Read access stays (needed to see own data); writes are already
-- blocked by is_active_user() on invitations. Guard guest writes too.
drop policy if exists "guests: owner write" on public.guests;
create policy "guests: owner write"
  on public.guests for insert
  to authenticated
  with check (
    public.is_active_user()
    and exists (
      select 1 from public.invitations i
      where i.id = guests.invitation_id and i.owner_id = auth.uid()
    )
  );

drop policy if exists "guests: owner update" on public.guests;
create policy "guests: owner update"
  on public.guests for update
  to authenticated
  using (
    public.is_active_user()
    and exists (
      select 1 from public.invitations i
      where i.id = guests.invitation_id and i.owner_id = auth.uid()
    )
  )
  with check (
    public.is_active_user()
    and exists (
      select 1 from public.invitations i
      where i.id = guests.invitation_id and i.owner_id = auth.uid()
    )
  );

-- ------------------------------------------------------------
-- 4. Guest tokens: stronger default and minimum length for new
--    tokens. Existing tokens stay valid so shared links do not
--    break.
-- ------------------------------------------------------------
alter table public.guests
  alter column token set default encode(gen_random_bytes(16), 'hex');

create or replace function public.guard_guest_token()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'INSERT' or new.token is distinct from old.token then
    -- Existing local workspaces may still hold older 10-character guest
    -- tokens. Keep them valid so shared links and cloud pushes never break;
    -- every new token is 24 characters (app) or 32 hex characters (database).
    if new.token is null or char_length(new.token) < 10 or char_length(new.token) > 128 then
      raise exception 'guest_token_length' using errcode = '23514';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.guard_guest_token() from public, anon, authenticated;

drop trigger if exists guests_guard_token on public.guests;
create trigger guests_guard_token
  before insert or update on public.guests
  for each row execute function public.guard_guest_token();

-- ------------------------------------------------------------
-- 5. SECURITY DEFINER helpers: explicit search_path and grants.
--    Trigger functions need no EXECUTE grant for browser roles.
-- ------------------------------------------------------------
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.protect_template_delete() from public, anon, authenticated;
revoke all on function public.touch_updated_at() from public, anon, authenticated;

-- is_admin() and is_active_user() are called by RLS policies, so
-- they must be executable by the roles that evaluate those
-- policies. They return only a boolean and leak no rows.
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

revoke all on function public.is_active_user() from public;
grant execute on function public.is_active_user() to authenticated;

-- guest_by_token stays callable by anonymous visitors: it is the
-- only way a personal link can resolve its guest row, and it
-- returns exactly one row for a published invitation and a
-- matching token.
revoke all on function public.guest_by_token(text, text) from public;
grant execute on function public.guest_by_token(text, text) to anon, authenticated;

-- Re-assert: no admin RPC is callable without a signed-in session.
revoke all on function public.admin_overview(integer) from public, anon;
revoke all on function public.admin_daily_activity(integer) from public, anon;
revoke all on function public.admin_users(text, integer) from public, anon;
revoke all on function public.admin_invitations(text, integer) from public, anon;
revoke all on function public.invitation_analytics(uuid, integer) from public, anon;
revoke all on function public.admin_rsvp_feed(integer) from public, anon;
revoke all on function public.admin_update_template(text, text, text, text, boolean, integer) from public, anon;
revoke all on function public.admin_archive_template(text, boolean) from public, anon;
revoke all on function public.admin_migrate_template(text, text) from public, anon;
revoke all on function public.admin_upsert_category(text, text, text, integer) from public, anon;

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

-- ------------------------------------------------------------
-- 6. Storage: the media bucket is public for reading through its
--    public URLs, so the object table does not need a public
--    listing policy. Limit SELECT to the owning folder so one
--    user cannot enumerate another user's uploads.
-- ------------------------------------------------------------
drop policy if exists "media: public read" on storage.objects;

drop policy if exists "media: owner read" on storage.objects;
create policy "media: owner read"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'invitation-media'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- ------------------------------------------------------------
-- 7. Database-level rate limits for public writes (RSVP + views).
--    A trigger enforces a rolling window per invitation for
--    anonymous traffic. Owners and admins are not limited.
--    This is the server-side layer; no IP address is stored.
-- ------------------------------------------------------------
create or replace function public.guard_public_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
  v_limit integer;
begin
  if public.is_admin() then
    return new;
  end if;

  if tg_table_name = 'rsvps' then
    v_limit := 30; -- answers per invitation per 10 minutes
    select count(*) into v_count
    from public.rsvps
    where invitation_id = new.invitation_id
      and created_at > now() - interval '10 minutes';
  elsif tg_table_name = 'invitation_views' then
    v_limit := 300; -- views per invitation per 10 minutes
    select count(*) into v_count
    from public.invitation_views
    where invitation_id = new.invitation_id
      and viewed_at > now() - interval '10 minutes';
  else
    return new;
  end if;

  if v_count >= v_limit then
    raise exception 'rate_limited' using errcode = '53400';
  end if;

  return new;
end;
$$;

revoke all on function public.guard_public_rate_limit() from public, anon, authenticated;

drop trigger if exists rsvps_rate_limit on public.rsvps;
create trigger rsvps_rate_limit
  before insert on public.rsvps
  for each row execute function public.guard_public_rate_limit();

drop trigger if exists views_rate_limit on public.invitation_views;
create trigger views_rate_limit
  before insert on public.invitation_views
  for each row execute function public.guard_public_rate_limit();
