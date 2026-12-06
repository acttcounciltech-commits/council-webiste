-- =====================================================================================
-- Two-step sign-in is enforced by the database (security review, 6 Dec 2026)
-- An admin who has set up an authenticator app (Admin > Tools > Two-step sign-in) only counts as an admin once they
-- have also typed the app's 6-digit code in this session (Supabase calls that "aal2"). With only the password ("aal1")
-- they can read the public site like anyone else, but cannot see the inbox, save content, upload photos or manage admins.
-- Admins who have not set up an app are not affected.
--
-- Run it once in Supabase > SQL Editor, AFTER the new Admin page (with "Two-step sign-in") is live. Safe to run again.
-- Supabase > Authentication > Multi-Factor: "TOTP (App Authenticator)" must be on (it is on by default).
--
-- Someone lost their phone? Supabase > Authentication > Users > their account > remove the factor. They can then sign
-- in with the password and set up the app again.
--
-- To undo (back to "the admins list is enough"):
--   create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
--     select exists (select 1 from public.admins where user_id = auth.uid()); $$;
--   create or replace function public.is_owner() returns boolean language sql stable security definer set search_path = public as $$
--     select exists (select 1 from public.admins where user_id = auth.uid() and role = 'owner'); $$;
-- =====================================================================================

-- true when this session has passed every step the user set up: the code too, if they have an authenticator app
create or replace function public.passed_two_step() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
      or not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified');
$$;
revoke all on function public.passed_two_step() from public, anon;
grant execute on function public.passed_two_step() to authenticated;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid()) and public.passed_two_step();
$$;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid() and role = 'owner') and public.passed_two_step();
$$;
