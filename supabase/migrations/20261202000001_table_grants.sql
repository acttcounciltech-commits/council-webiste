-- Explicit table grants so RLS-enabled tables are readable/writable by PostgREST (anon / authenticated)
-- Safe to re-run at any time in the Supabase SQL Editor.
grant usage on schema public to anon, authenticated;

do $$ declare t text; begin
  foreach t in array array['site_documents','site_meta','councils','leaders','office_bearers','faculty','events','notices','popups',
                           'posts','gallery','fests','guide_links','guide_docs','opportunities','projects','achievements','testimonials',
                           'faqs','volunteer_roles'] loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

revoke all on public.messages from public, anon;
grant select, update, delete on public.messages to authenticated;

revoke all on public.admins from public, anon;
grant select, insert, update, delete on public.admins to authenticated;

revoke all on public.section_meta from public, anon;
grant select on public.section_meta to authenticated;
