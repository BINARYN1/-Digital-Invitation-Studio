-- ============================================================
-- Taklifnoma Studio — security hardening (Phase 9)
--
-- Tightens public write paths, adds server-side input limits
-- and locks the media bucket. Apply after 0001 and 0002.
-- ============================================================

-- ------------------------------------------------------------
-- RSVP: length and range limits enforced by the database, not
-- only by the form. The browser can be bypassed; a check
-- constraint cannot.
-- ------------------------------------------------------------
-- Existing rows are normalised first, so the new constraints can be added
-- to a live database without failing on old data.
update public.rsvps
set name = left(btrim(name), 80),
    message = left(btrim(message), 1000),
    seats = case
      when answer = 'no' then 0
      else least(greatest(seats, 1), 12)
    end;

update public.rsvps
set name = 'Mehmon'
where char_length(btrim(name)) < 2;

alter table public.rsvps
  drop constraint if exists rsvps_name_length,
  add constraint rsvps_name_length check (char_length(btrim(name)) between 2 and 80);

alter table public.rsvps
  drop constraint if exists rsvps_message_length,
  add constraint rsvps_message_length check (char_length(message) <= 1000);

-- A "no" carries no seats; accepted answers carry 1..12.
alter table public.rsvps
  drop constraint if exists rsvps_seats_sane,
  add constraint rsvps_seats_sane check (
    (answer = 'no' and seats = 0) or (answer in ('yes', 'maybe') and seats between 1 and 12)
  );

-- ------------------------------------------------------------
-- A guest link may only answer for a guest of the *same*
-- invitation. The previous policy checked the invitation status
-- only, so a crafted request could attach any guest uuid.
-- ------------------------------------------------------------
drop policy if exists "rsvps: public insert on published" on public.rsvps;

create policy "rsvps: public insert on published"
  on public.rsvps for insert
  with check (
    exists (
      select 1 from public.invitations i
      where i.id = rsvps.invitation_id and i.status = 'published'
    )
    and (
      rsvps.guest_id is null
      or exists (
        select 1 from public.guests g
        where g.id = rsvps.guest_id and g.invitation_id = rsvps.invitation_id
      )
    )
  );

-- ------------------------------------------------------------
-- Views: bound the anonymous payload.
-- ------------------------------------------------------------
alter table public.invitation_views
  drop constraint if exists views_viewer_key_length,
  add constraint views_viewer_key_length check (viewer_key is null or char_length(viewer_key) <= 64);

drop policy if exists "views: public insert on published" on public.invitation_views;

create policy "views: public insert on published"
  on public.invitation_views for insert
  with check (
    exists (
      select 1 from public.invitations i
      where i.id = invitation_views.invitation_id and i.status = 'published'
    )
  );

-- ------------------------------------------------------------
-- Media bucket: server-side size and type limits, so an upload
-- cannot be used as free file storage.
-- ------------------------------------------------------------
update storage.buckets
set file_size_limit = 5242880, -- 5 MB
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'invitation-media';

drop policy if exists "media: owner upload" on storage.objects;

create policy "media: owner upload"
  on storage.objects for insert
  with check (
    bucket_id = 'invitation-media'
    and auth.uid()::text = (storage.foldername(name))[1]
    and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp')
  );

-- ------------------------------------------------------------
-- Admin helpers must not be reachable with the anon key.
-- ------------------------------------------------------------
revoke all on function public.admin_overview(integer) from anon;
revoke all on function public.admin_daily_activity(integer) from anon;
revoke all on function public.admin_users(text, integer) from anon;
revoke all on function public.admin_invitations(text, integer) from anon;
revoke all on function public.invitation_analytics(uuid, integer) from anon;
revoke all on function public.admin_rsvp_feed(integer) from anon;
revoke all on function public.admin_update_template(text, text, text, text, boolean, integer) from anon;
revoke all on function public.admin_archive_template(text, boolean) from anon;
revoke all on function public.admin_migrate_template(text, text) from anon;
revoke all on function public.admin_upsert_category(text, text, text, integer) from anon;

-- A suspended account keeps read access to its own data but cannot write.
create or replace function public.is_active_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'active'
  );
$$;

drop policy if exists "invitations: owner insert" on public.invitations;
create policy "invitations: owner insert"
  on public.invitations for insert
  with check (owner_id = auth.uid() and public.is_active_user());

drop policy if exists "invitations: owner update" on public.invitations;
create policy "invitations: owner update"
  on public.invitations for update
  using (owner_id = auth.uid() and public.is_active_user())
  with check (owner_id = auth.uid() and public.is_active_user());
