-- Hotfix for Supabase Cloud's pg_safeupdate extension ("DELETE requires a WHERE clause").
-- Replaces public.replace_section() adding explicit primary-key WHERE clauses to full-section DELETE statements.
create or replace function public.replace_section(p_name text, p_value jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  e jsonb; i int;
begin
  if not (public.is_admin() or coalesce(current_setting('role', true), 'none') not in ('anon', 'authenticated')) then
    raise exception 'Only council admins can change site content' using errcode = '42501';
  end if;

  case p_name
  when 'site', 'about', 'mission', 'feedbackPositions' then
    insert into site_documents (name, value) values (p_name, p_value)
    on conflict (name) do update set value = excluded.value;

  when 'councils' then
    i := 0;
    for e in select * from jsonb_array_elements(p_value) loop
      insert into councils (slug, name, head, description, secretary, sort, extra)
      values (e->>'slug', e->>'name', coalesce(e->>'head', ''), coalesce(e->>'description', ''), e->'secretary', i,
              e - array['slug','name','head','description','secretary'])
      on conflict (slug) do update set name = excluded.name, head = excluded.head, description = excluded.description,
        secretary = excluded.secretary, sort = excluded.sort, extra = excluded.extra;
      i := i + 1;
    end loop;
    delete from councils where slug not in (select x->>'slug' from jsonb_array_elements(p_value) x);

  when 'leaders' then
    delete from leaders where council_slug is not null;
    insert into leaders (council_slug, branch, year, hours, room, quote, backdrop, responsibilities, team, asks, extra)
    select k, v->>'branch', v->>'year', v->>'hours', v->>'room', v->>'quote', v->>'backdrop', v->'responsibilities', v->'team', v->'asks',
           v - array['branch','year','hours','room','quote','backdrop','responsibilities','team','asks']
    from jsonb_each(p_value) as t(k, v) where exists (select 1 from councils c where c.slug = k);

  when 'bearers' then
    delete from office_bearers where id is not null;
    insert into office_bearers (academic_year, name, role, phone, email, sort, extra)
    select y.k, b.v->>'name', coalesce(b.v->>'role', ''), b.v->>'phone', b.v->>'email', b.n - 1,
           b.v - array['name','role','phone','email']
    from jsonb_each(p_value) as y(k, list), jsonb_array_elements(y.list) with ordinality as b(v, n);

  when 'faculty' then
    delete from faculty where id is not null;
    insert into faculty (name, role, email, phone, sort, extra)
    select v->>'name', v->>'role', v->>'email', v->>'phone', n - 1, v - array['name','role','email','phone']
    from jsonb_array_elements(p_value) with ordinality as t(v, n);

  when 'events' then
    delete from events where slug is not null;
    insert into events (slug, type, title, council, start_date, end_date, venue, summary, description, image, reg, reg_link, extra)
    select v->>'slug', coalesce(v->>'type', 'Event'), v->>'title',
           (select slug from councils where slug = v->>'council'), jdate(v->>'start'), jdate(v->>'end'),
           v->>'venue', v->>'summary', v->>'description', v->>'image', coalesce(nullif(v->>'reg', ''), 'site'), v->>'regLink',
           v - array['slug','type','title','council','start','end','venue','summary','description','image','reg','regLink']
    from jsonb_array_elements(p_value) as t(v);

  when 'notices' then
    delete from notices where id is not null;
    insert into notices (id, title, category, date, pinned, body, link, extra)
    select coalesce(v->>'id', gen_random_uuid()::text), v->>'title', v->>'category', coalesce(jdate(v->>'date'), current_date),
           coalesce((v->>'pinned')::boolean, false), v->>'body', v->>'link',
           v - array['id','title','category','date','pinned','body','link']
    from jsonb_array_elements(p_value) as t(v);

  when 'popups' then
    delete from popups where id is not null;
    insert into popups (id, active, kicker, title, message, image, button, link, start_date, end_date, duration, extra)
    select coalesce(v->>'id', gen_random_uuid()::text), coalesce((v->>'active')::boolean, true), v->>'kicker', v->>'title', v->>'message',
           v->>'image', v->>'button', v->>'link', jdate(v->>'start'), jdate(v->>'end'), nullif(v->>'duration', '')::numeric,
           v - array['id','active','kicker','title','message','image','button','link','start','end','duration']
    from jsonb_array_elements(p_value) as t(v);

  when 'posts' then
    delete from posts where slug is not null;
    insert into posts (slug, title, category, council, date, author, excerpt, body, photos, event, extra)
    select v->>'slug', v->>'title', v->>'category', v->>'council', coalesce(jdate(v->>'date'), current_date), v->>'author',
           v->>'excerpt', v->>'body', coalesce(v->'photos', '[]'::jsonb), v->>'event',
           v - array['slug','title','category','council','date','author','excerpt','body','photos','event']
    from jsonb_array_elements(p_value) as t(v);

  when 'gallery' then
    delete from gallery where id is not null;
    insert into gallery (src, caption, council, sort, extra)
    select v->>'src', v->>'caption', v->>'council', n - 1, v - array['src','caption','council']
    from jsonb_array_elements(p_value) with ordinality as t(v, n);

  when 'fests' then
    delete from fests where id is not null;
    insert into fests (name, council, description, image, link, sort, extra)
    select v->>'name', v->>'council', v->>'desc', v->>'image', v->>'link', n - 1, v - array['name','council','desc','image','link']
    from jsonb_array_elements(p_value) with ordinality as t(v, n);

  when 'guide' then
    delete from guide_links where id is not null; delete from guide_docs where id is not null;
    insert into guide_links (title, icon, description, url, sort, extra)
    select v->>'title', v->>'icon', v->>'desc', v->>'url', n - 1, v - array['title','icon','desc','url']
    from jsonb_array_elements(coalesce(p_value->'links', '[]')) with ordinality as t(v, n);
    insert into guide_docs (title, description, url, sort, extra)
    select v->>'title', v->>'desc', v->>'url', n - 1, v - array['title','desc','url']
    from jsonb_array_elements(coalesce(p_value->'docs', '[]')) with ordinality as t(v, n);

  when 'opportunities' then
    delete from opportunities where id is not null;
    insert into opportunities (id, type, title, org, deadline, description, link, featured, extra)
    select coalesce(v->>'id', gen_random_uuid()::text), v->>'type', v->>'title', v->>'org', jdate(v->>'deadline'), v->>'desc', v->>'link',
           coalesce((v->>'featured')::boolean, false), v - array['id','type','title','org','deadline','desc','link','featured']
    from jsonb_array_elements(p_value) as t(v);

  when 'projects' then
    delete from projects where id is not null;
    insert into projects (id, title, team, branch, description, image, link, sort, extra)
    select coalesce(v->>'id', gen_random_uuid()::text), v->>'title', v->>'team', v->>'branch', v->>'desc', v->>'image', v->>'link', n - 1,
           v - array['id','title','team','branch','desc','image','link']
    from jsonb_array_elements(p_value) with ordinality as t(v, n);

  when 'achievements' then
    delete from achievements where id is not null;
    insert into achievements (id, title, who, date, description, sort, extra)
    select coalesce(v->>'id', gen_random_uuid()::text), v->>'title', v->>'who', jdate(v->>'date'), v->>'desc', n - 1,
           v - array['id','title','who','date','desc']
    from jsonb_array_elements(p_value) with ordinality as t(v, n);

  when 'testimonials' then
    delete from testimonials where id is not null;
    insert into testimonials (id, quote, name, detail, sort, extra)
    select coalesce(v->>'id', gen_random_uuid()::text), v->>'quote', v->>'name', v->>'detail', n - 1, v - array['id','quote','name','detail']
    from jsonb_array_elements(p_value) with ordinality as t(v, n);

  when 'faqs' then
    delete from faqs where id is not null;
    insert into faqs (id, topic, question, answer, sort, extra)
    select coalesce(v->>'id', gen_random_uuid()::text), v->>'topic', v->>'q', v->>'a', n - 1, v - array['id','topic','q','a']
    from jsonb_array_elements(p_value) with ordinality as t(v, n);

  when 'volunteerRoles' then
    delete from volunteer_roles where id is not null;
    insert into volunteer_roles (id, title, council, commitment, description, sort, extra)
    select coalesce(v->>'id', gen_random_uuid()::text), v->>'title', v->>'council', v->>'commitment', v->>'desc', n - 1,
           v - array['id','title','council','commitment','desc']
    from jsonb_array_elements(p_value) with ordinality as t(v, n);

  when 'feedback' then
    insert into messages (id, date, type, kind, position, event, title, name, email, phone, roll, branch, year, interest, message, done, extra)
    select coalesce(v->>'id', gen_random_uuid()::text), coalesce(jdate(v->>'date'), current_date), coalesce(v->>'type', 'Feedback'),
           v->>'kind', v->>'position', v->>'event', v->>'title', v->>'name', v->>'email', v->>'phone', v->>'roll', v->>'branch', v->>'year',
           v->>'interest', v->>'message', coalesce((v->>'done')::boolean, false),
           v - array['id','date','type','kind','position','event','title','name','email','phone','roll','branch','year','interest','message','done']
    from jsonb_array_elements(p_value) as t(v)
    on conflict (id) do update set done = excluded.done, extra = excluded.extra;

  else
    raise exception 'Unknown section: %', p_name using errcode = '22023';
  end case;

  update site_meta set version = version + 1, updated_at = now() where id = 1;
  insert into section_meta (name, version, updated_at, updated_by, updated_by_name)
  values (
    p_name, 1, now(), auth.uid(),
    coalesce((select nullif(btrim(display_name), '') from public.admins where user_id = auth.uid()), 'System')
  )
  on conflict (name) do update set
    version = section_meta.version + 1,
    updated_at = now(),
    updated_by = auth.uid(),
    updated_by_name = coalesce((select nullif(btrim(display_name), '') from public.admins where user_id = auth.uid()), 'System');
end $$;
