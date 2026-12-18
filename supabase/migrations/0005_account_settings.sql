-- ============================================================
-- Taklifnoma Studio — account settings centre
--
-- Apply after 0001, 0002, 0003 and 0004:
--   supabase db push
--   or paste into the project's SQL editor.
--
-- Additive only: existing profiles columns (full_name, phone, role,
-- status) and auth.users keep their meaning. Two optional columns
-- store the avatar reference and UI preferences, and one
-- SECURITY DEFINER RPC lets a signed-in user delete only their own
-- account (deleting auth.users needs privileges the browser key
-- must never hold).
-- ============================================================

alter table public.profiles
  add column if not exists avatar_url text not null default '';

alter table public.profiles
  add column if not exists preferences jsonb not null default '{}'::jsonb;

-- 0004 granted UPDATE only on (full_name, phone). Keep role, status
-- and timestamps read-only; add the two new user-editable columns.
grant update (full_name, phone, avatar_url, preferences)
  on table public.profiles to authenticated;

-- ------------------------------------------------------------
-- Delete my own account
-- ------------------------------------------------------------
-- Deletes the caller's storage objects, then the auth user. Profiles,
-- invitations, guests, RSVPs and views cascade from auth.users(id).
-- A caller can only ever delete auth.uid(); there is no parameter.
create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public, storage, auth
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  delete from storage.objects
   where bucket_id = 'invitation-media'
     and (storage.foldername(name))[1] = uid::text;

  delete from auth.users
   where id = uid;
end;
$$;

revoke all on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;

comment on function public.delete_own_account() is
  'Deletes the signed-in user''s own storage objects and auth account. No arguments: always auth.uid().';
