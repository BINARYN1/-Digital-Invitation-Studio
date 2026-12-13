-- ============================================================
-- Taklifnoma Studio — hosted backend schema
--
-- The shipped app is local-first. This migration is the server
-- counterpart for multi-user hosting: accounts, invitations,
-- guests, RSVP, analytics and storage.
--
-- Apply with:  supabase db push
--         or:  paste into the SQL editor of your project.
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- Profiles (one row per auth user)
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Categories
-- ------------------------------------------------------------
create table if not exists public.categories (
  id text primary key,
  name text not null,
  latin text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Templates (managed from the admin panel)
-- ------------------------------------------------------------
create table if not exists public.templates (
  id text primary key,
  name text not null,
  category_id text references public.categories (id) on delete set null,
  layout text not null,
  palette jsonb not null default '{}'::jsonb,
  font text not null default 'cormorant',
  three_d text not null default 'none' check (three_d in ('envelope', 'book', 'none')),
  description text not null default '',
  traits text[] not null default '{}',
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Invitations
-- ------------------------------------------------------------
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  slug text not null unique,
  template_id text references public.templates (id) on delete set null,
  title text not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  content jsonb not null default '{}'::jsonb,
  design jsonb not null default '{}'::jsonb,
  music jsonb not null default '{}'::jsonb,
  three_d text not null default 'envelope' check (three_d in ('envelope', 'book', 'none')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists invitations_owner_idx on public.invitations (owner_id);
create index if not exists invitations_published_idx
  on public.invitations (slug) where status = 'published';

-- ------------------------------------------------------------
-- Guests (never publicly readable)
-- ------------------------------------------------------------
create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  name text not null,
  token text not null unique default encode(gen_random_bytes(8), 'hex'),
  group_name text not null default '',
  seats integer not null default 1 check (seats between 1 and 12),
  created_at timestamptz not null default now()
);

create index if not exists guests_invitation_idx on public.guests (invitation_id);

-- ------------------------------------------------------------
-- RSVP
-- ------------------------------------------------------------
create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  guest_id uuid references public.guests (id) on delete set null,
  name text not null,
  answer text not null check (answer in ('yes', 'no', 'maybe')),
  seats integer not null default 1 check (seats between 0 and 12),
  message text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists rsvps_invitation_idx on public.rsvps (invitation_id);

-- One answer per personal guest link.
create unique index if not exists rsvps_guest_unique
  on public.rsvps (guest_id) where guest_id is not null;

-- ------------------------------------------------------------
-- Privacy-conscious view analytics (no IP, no user agent)
-- ------------------------------------------------------------
create table if not exists public.invitation_views (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  guest_id uuid references public.guests (id) on delete set null,
  device text not null check (device in ('mobile', 'tablet', 'desktop')),
  viewed_at timestamptz not null default now()
);

create index if not exists views_invitation_idx on public.invitation_views (invitation_id);

-- ------------------------------------------------------------
-- Helpers
-- ------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists invitations_touch on public.invitations;
create trigger invitations_touch
  before update on public.invitations
  for each row execute function public.touch_updated_at();

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Auto-create a profile on signup.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------
-- Row Level Security
-- ------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.templates enable row level security;
alter table public.invitations enable row level security;
alter table public.guests enable row level security;
alter table public.rsvps enable row level security;
alter table public.invitation_views enable row level security;

-- profiles
create policy "profiles: read own or admin"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

create policy "profiles: update own"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- categories
create policy "categories: public read"
  on public.categories for select
  using (true);

create policy "categories: admin write"
  on public.categories for insert
  with check (public.is_admin());

create policy "categories: admin update"
  on public.categories for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "categories: admin delete"
  on public.categories for delete
  using (public.is_admin());

-- templates
create policy "templates: public read active"
  on public.templates for select
  using (archived = false or public.is_admin());

create policy "templates: admin write"
  on public.templates for insert
  with check (public.is_admin());

create policy "templates: admin update"
  on public.templates for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "templates: admin delete"
  on public.templates for delete
  using (public.is_admin());

-- invitations
create policy "invitations: owner or admin read"
  on public.invitations for select
  using (owner_id = auth.uid() or public.is_admin());

create policy "invitations: public read published"
  on public.invitations for select
  using (status = 'published');

create policy "invitations: owner insert"
  on public.invitations for insert
  with check (owner_id = auth.uid());

create policy "invitations: owner update"
  on public.invitations for update
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "invitations: owner or admin delete"
  on public.invitations for delete
  using (owner_id = auth.uid() or public.is_admin());

-- guests: never exposed publicly
create policy "guests: owner or admin read"
  on public.guests for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.invitations i
      where i.id = guests.invitation_id and i.owner_id = auth.uid()
    )
  );

create policy "guests: owner write"
  on public.guests for insert
  with check (
    exists (
      select 1 from public.invitations i
      where i.id = guests.invitation_id and i.owner_id = auth.uid()
    )
  );

create policy "guests: owner update"
  on public.guests for update
  using (
    exists (
      select 1 from public.invitations i
      where i.id = guests.invitation_id and i.owner_id = auth.uid()
    )
  );

create policy "guests: owner delete"
  on public.guests for delete
  using (
    exists (
      select 1 from public.invitations i
      where i.id = guests.invitation_id and i.owner_id = auth.uid()
    )
  );

-- rsvps: guests may submit, owners read
create policy "rsvps: public insert on published"
  on public.rsvps for insert
  with check (
    exists (
      select 1 from public.invitations i
      where i.id = rsvps.invitation_id and i.status = 'published'
    )
  );

create policy "rsvps: owner or admin read"
  on public.rsvps for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.invitations i
      where i.id = rsvps.invitation_id and i.owner_id = auth.uid()
    )
  );

create policy "rsvps: owner delete"
  on public.rsvps for delete
  using (
    exists (
      select 1 from public.invitations i
      where i.id = rsvps.invitation_id and i.owner_id = auth.uid()
    )
  );

-- views: anonymous insert, owner read
create policy "views: public insert on published"
  on public.invitation_views for insert
  with check (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_views.invitation_id and i.status = 'published'
    )
  );

create policy "views: owner or admin read"
  on public.invitation_views for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.invitations i
      where i.id = invitation_views.invitation_id and i.owner_id = auth.uid()
    )
  );

-- ------------------------------------------------------------
-- Guest link lookup: returns only the guest row for a valid
-- (slug, token) pair. Security definer keeps the guests table
-- itself unreadable by anonymous visitors.
-- ------------------------------------------------------------
create or replace function public.guest_by_token(p_slug text, p_token text)
returns table (guest_id uuid, invitation_id uuid, name text, seats integer, group_name text)
language sql
stable
security definer
set search_path = public
as $$
  select g.id, g.invitation_id, g.name, g.seats, g.group_name
  from public.guests g
  join public.invitations i on i.id = g.invitation_id
  where i.slug = p_slug
    and i.status = 'published'
    and g.token = p_token
  limit 1;
$$;

revoke all on function public.guest_by_token(text, text) from public;
grant execute on function public.guest_by_token(text, text) to anon, authenticated;

-- ------------------------------------------------------------
-- Storage: invitation photos
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('invitation-media', 'invitation-media', true)
on conflict (id) do nothing;

create policy "media: public read"
  on storage.objects for select
  using (bucket_id = 'invitation-media');

create policy "media: owner upload"
  on storage.objects for insert
  with check (
    bucket_id = 'invitation-media'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "media: owner update"
  on storage.objects for update
  using (
    bucket_id = 'invitation-media'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "media: owner delete"
  on storage.objects for delete
  using (
    bucket_id = 'invitation-media'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
