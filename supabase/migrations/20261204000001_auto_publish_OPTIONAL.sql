-- =====================================================================================
-- OPTIONAL: publish again by itself after a save in Admin
-- Every 15 minutes Supabase checks whether something was saved; if so it asks Vercel to build the site again,
-- so Google's copies, the sitemap and the share previews follow the Admin panel.
--
-- BEFORE this file:
--   1. Vercel > your project > Settings > Git > Deploy Hooks. Name: admin-save. Branch: main. Create, and copy the address.
--   2. In the SQL Editor run this one line with that address in it. Treat the address like a password.
--        select vault.create_secret('PASTE-THE-ADDRESS-HERE', 'vercel_deploy_hook');
--
-- To undo:  select cron.unschedule('publish-after-admin-save');
-- =====================================================================================
create extension if not exists pg_net;
create extension if not exists pg_cron;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.publish_state (id int primary key default 1 check (id = 1), version bigint not null);
alter table private.publish_state enable row level security;
insert into private.publish_state (id, version) select 1, version from public.site_meta where id = 1 on conflict (id) do nothing;

create or replace function private.publish_if_changed() returns void
language plpgsql security definer set search_path = '' as $$
declare
  hook text; v bigint; saved timestamptz;
begin
  v := (select m.version from public.site_meta m where m.id = 1);
  saved := (select m.updated_at from public.site_meta m where m.id = 1);
  -- nothing new, or somebody is still saving
  if v = (select s.version from private.publish_state s where s.id = 1) or saved > now() - interval '2 minutes' then return; end if;
  hook := (select d.decrypted_secret from vault.decrypted_secrets d where d.name = 'vercel_deploy_hook');
  if hook is null then return; end if;
  perform net.http_post(url := hook, body := '{}'::jsonb);
  update private.publish_state set version = v where id = 1;
end $$;
revoke all on function private.publish_if_changed() from public, anon, authenticated;

select cron.schedule('publish-after-admin-save', '*/15 * * * *', 'select private.publish_if_changed()');
