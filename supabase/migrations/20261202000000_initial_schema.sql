-- =====================================================================================
-- CEC Student Council website: Supabase schema
--
-- One table per kind of content, a private inbox, council admins, photo storage and
-- two functions that keep the website code almost unchanged:
--   get_site_bundle()            -> every public section in the exact shape the pages use today (SEED)
--   replace_section(name, value) -> saves one admin section, like Store.set(name, value) does now
-- Public forms write through submit_message(), which checks the input; nobody but an admin can
-- read the inbox. See docs/backend/BACKEND-PLAN.md for the full plan.
-- =====================================================================================

-- ---------- helpers ----------
create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- JSON date text ('2026-12-05' or '') -> date
create or replace function public.jdate(v text) returns date language sql immutable as $$
  select case when v is null or btrim(v) = '' then null else v::date end $$;
-- date -> JSON date text
create or replace function public.jtext(d date) returns text language sql immutable as $$
  select case when d is null then null else to_char(d, 'YYYY-MM-DD') end $$;

-- ---------- council admins (people who can sign in to admin.html) ----------
create table public.admins (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  role         text not null default 'editor' check (role in ('owner', 'editor')),
  created_at   timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- one-off documents: site settings, About text, mission, feedback positions ----------
create table public.site_documents (
  name       text primary key check (name in ('site', 'about', 'mission', 'feedbackPositions')),
  value      jsonb not null,
  updated_at timestamptz not null default now(),
  -- the Home page only knows two hero styles
  constraint site_hero_style check (name <> 'site' or coalesce(value ->> 'heroStyle', 'wave') in ('wave', 'crowd', 'ribbons'))
);

-- bumped on every admin save, so browsers can tell cheaply whether their cached copy is stale
create table public.site_meta (
  id         int primary key default 1 check (id = 1),
  version    bigint not null default 1,
  updated_at timestamptz not null default now()
);
insert into public.site_meta (id) values (1);

-- per-section save metadata, used by the admin panel for save status and concurrent-edit warnings
create table public.section_meta (
  name            text primary key,
  version         bigint not null default 1,
  updated_at      timestamptz not null default now(),
  updated_by      uuid references auth.users (id) on delete set null,
  updated_by_name text not null default ''
);

-- ---------- councils and people ----------
create table public.councils (
  slug        text primary key,
  name        text not null,
  head        text not null default '',
  description text not null default '',
  secretary   jsonb,                      -- { name, role, phone, email } of the council head
  sort        int not null default 0,
  extra       jsonb not null default '{}',
  updated_at  timestamptz not null default now()
);

create table public.leaders (                 -- one profile per council head (SEED.leaders[slug])
  council_slug     text primary key references public.councils (slug) on update cascade on delete cascade,
  branch           text, year text, hours text, room text, quote text, backdrop text,
  responsibilities jsonb, team jsonb, asks jsonb,
  extra            jsonb not null default '{}',
  updated_at       timestamptz not null default now()
);

create table public.office_bearers (          -- SEED.bearers["2026-27"][...]
  id            bigint generated always as identity primary key,
  academic_year text not null check (academic_year ~ '^\d{4}-\d{2}$'),
  name          text not null,
  role          text not null default '',
  phone         text, email text,
  sort          int not null default 0,
  extra         jsonb not null default '{}'
);
create index on public.office_bearers (academic_year, sort);

create table public.faculty (
  id bigint generated always as identity primary key,
  name text not null, role text, email text, phone text,
  sort int not null default 0, extra jsonb not null default '{}'
);

-- ---------- events, notices, pop-ups, blog, gallery ----------
create table public.events (
  slug        text primary key,
  type        text not null default 'Event',
  title       text not null,
  council     text references public.councils (slug) on update cascade on delete set null,
  start_date  date not null,
  end_date    date,
  venue       text, summary text, description text, image text,
  reg         text not null default 'site' check (reg in ('site', 'link', 'none')),  -- how students sign up
  reg_link    text,
  max_seats   int check (max_seats is null or max_seats > 0),
  reg_close   date,
  extra       jsonb not null default '{}',
  updated_at  timestamptz not null default now(),
  check (end_date is null or end_date >= start_date)
);
create index on public.events (start_date);

create table public.notices (
  id text primary key default gen_random_uuid()::text,
  title text not null, category text, date date not null default current_date,
  pinned boolean not null default false, body text, link text,
  extra jsonb not null default '{}', updated_at timestamptz not null default now()
);

create table public.popups (                  -- Home page pop-up announcements
  id text primary key default gen_random_uuid()::text,
  active boolean not null default true,
  kicker text, title text not null, message text, image text, button text, link text,
  start_date date, end_date date, duration numeric,
  extra jsonb not null default '{}', updated_at timestamptz not null default now()
);

create table public.posts (                   -- Blogs & insights
  slug text primary key,
  title text not null, category text, council text, date date not null default current_date,
  author text, excerpt text, body text,
  photos jsonb not null default '[]',         -- [{ src, caption }]
  event text,                                 -- slug of the event the story is about (optional)
  extra jsonb not null default '{}', updated_at timestamptz not null default now()
);
create index on public.posts (date desc);

create table public.gallery (
  id bigint generated always as identity primary key,
  src text not null, caption text, council text,
  sort int not null default 0, extra jsonb not null default '{}'
);

create table public.fests (
  id bigint generated always as identity primary key,
  name text not null, council text, description text, image text, link text,
  sort int not null default 0, extra jsonb not null default '{}'
);

-- ---------- community, help and join ----------
create table public.guide_links (id bigint generated always as identity primary key, title text not null, icon text, description text, url text, sort int not null default 0, extra jsonb not null default '{}');
create table public.guide_docs  (id bigint generated always as identity primary key, title text not null, description text, url text, sort int not null default 0, extra jsonb not null default '{}');

create table public.opportunities (
  id text primary key default gen_random_uuid()::text,
  type text, title text not null, org text, deadline date, description text, link text,
  featured boolean not null default false,
  extra jsonb not null default '{}', updated_at timestamptz not null default now()
);
create table public.projects      (id text primary key default gen_random_uuid()::text, title text not null, team text, branch text, description text, image text, link text, sort int not null default 0, extra jsonb not null default '{}');
create table public.achievements  (id text primary key default gen_random_uuid()::text, title text not null, who text, date date, description text, sort int not null default 0, extra jsonb not null default '{}');
create table public.testimonials  (id text primary key default gen_random_uuid()::text, quote text not null, name text, detail text, sort int not null default 0, extra jsonb not null default '{}');
create table public.faqs          (id text primary key default gen_random_uuid()::text, topic text, question text not null, answer text, sort int not null default 0, extra jsonb not null default '{}');
create table public.volunteer_roles (id text primary key default gen_random_uuid()::text, title text not null, council text, commitment text, description text, sort int not null default 0, extra jsonb not null default '{}');

-- ---------- the inbox: help desk, event registrations, join requests, ideas ----------
create table public.messages (
  id         text primary key default gen_random_uuid()::text,
  created_at timestamptz not null default now(),
  date       date not null default current_date,
  type       text not null,                    -- Feedback, Complaint, Idea, Registration, Join, Volunteer, ...
  kind text, position text, event text, event_slug text, title text,
  name text, email text, phone text, roll text, branch text, year text, interest text,
  message    text,
  done       boolean not null default false,   -- "Mark as handled" in the admin inbox
  extra      jsonb not null default '{}',
  check (type in ('Feedback','Complaint','Question','Suggestion','Event support','Registration','Join','Volunteer','Collaboration','Idea','Contribution')),
  check (char_length(coalesce(message, '')) <= 4000),
  check (char_length(coalesce(name, '')) <= 120 and char_length(coalesce(email, '')) <= 200 and char_length(coalesce(phone, '')) <= 40),
  check (char_length(coalesce(kind, '')) <= 60 and char_length(coalesce(position, '')) <= 120 and char_length(coalesce(event, '')) <= 200 and char_length(coalesce(event_slug, '')) <= 160),
  check (char_length(coalesce(title, '')) <= 200 and char_length(coalesce(roll, '')) <= 40 and char_length(coalesce(branch, '')) <= 120 and char_length(coalesce(year, '')) <= 40 and char_length(coalesce(interest, '')) <= 120),
  check (pg_column_size(extra) <= 1024)
);
create index on public.messages (done, created_at desc);
create index on public.messages (type, event);
create index on public.messages (type, event_slug);

-- internal per-IP rate limiting (locked down; accessed only by submit_message)
create table public.submission_throttle (
  id         bigint generated always as identity primary key,
  ip_hash    text not null,
  created_at timestamptz not null default now()
);
create index on public.submission_throttle (ip_hash, created_at desc);

-- section snapshots before each edit, enabling one-click undo in the admin panel
create table public.section_history (
  id            bigint generated always as identity primary key,
  name          text not null,
  version       bigint not null,
  value         jsonb not null,
  saved_by      uuid references auth.users (id) on delete set null,
  saved_by_name text not null default '',
  created_at    timestamptz not null default now()
);
create index on public.section_history (name, id desc);

-- updated_at triggers
do $$ declare t text; begin
  foreach t in array array['site_documents','councils','leaders','events','notices','popups','posts','opportunities'] loop
    execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()', t || '_updated_at', t);
  end loop;
end $$;

-- =====================================================================================
-- Row level security: everyone can read the public content, only admins can change it,
-- and the inbox is private to admins (students send through submit_message()).
-- =====================================================================================
grant usage on schema public to anon, authenticated;

do $$ declare t text; begin
  foreach t in array array['site_documents','site_meta','councils','leaders','office_bearers','faculty','events','notices','popups',
                           'posts','gallery','fests','guide_links','guide_docs','opportunities','projects','achievements','testimonials',
                           'faqs','volunteer_roles'] loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('revoke insert, update, delete on public.%I from public, anon, authenticated', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to anon, authenticated using (true)', t || ' are public', t);
  end loop;
end $$;

revoke all on public.messages from public, anon;
grant select, update, delete on public.messages to authenticated;
alter table public.messages enable row level security;
create policy "admins read the inbox"   on public.messages for select to authenticated using (public.is_admin());
create policy "admins update the inbox" on public.messages for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admins delete messages"  on public.messages for delete to authenticated using (public.is_admin());

revoke all on public.admins from public, anon;
grant select on public.admins to authenticated;
alter table public.admins enable row level security;
create policy "admins see the admin list" on public.admins for select to authenticated using (public.is_admin());
-- a policy on admins must not read admins directly (that loops), so it asks a security definer function
create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid() and role = 'owner');
$$;

revoke all on public.section_meta from public, anon;
grant select on public.section_meta to authenticated;
alter table public.section_meta enable row level security;
create policy "admins read section_meta" on public.section_meta for select to authenticated using (public.is_admin());

revoke all on public.section_history from public, anon;
grant select on public.section_history to authenticated;
alter table public.section_history enable row level security;
create policy "admins read section_history" on public.section_history for select to authenticated using (public.is_admin());

revoke all on public.submission_throttle from public, anon, authenticated;
alter table public.submission_throttle enable row level security;

-- =====================================================================================
-- Admin identity & team management RPCs (no student login; only admins sign in)
-- =====================================================================================
create or replace function public.get_my_admin() returns jsonb
language sql stable security definer set search_path = public, auth as $$
  select case when auth.uid() is null then null else (
    select jsonb_build_object(
      'user_id', a.user_id,
      'email', u.email,
      'display_name', a.display_name,
      'role', a.role,
      'created_at', a.created_at
    )
    from public.admins a
    join auth.users u on u.id = a.user_id
    where a.user_id = auth.uid()
    limit 1
  ) end;
$$;

create or replace function public.get_admins() returns jsonb
language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not (public.is_owner() or coalesce(current_setting('role', true), 'none') not in ('anon', 'authenticated')) then
    raise exception 'Only a council owner can view the admin team' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'user_id', a.user_id,
      'email', u.email,
      'display_name', a.display_name,
      'role', a.role,
      'created_at', a.created_at
    ) order by (a.role = 'owner') desc, a.created_at asc)
    from public.admins a
    join auth.users u on u.id = a.user_id
  ), '[]'::jsonb);
end $$;

create or replace function public.add_admin_by_email(p_email text, p_display_name text default '', p_role text default 'editor') returns jsonb
language plpgsql security definer set search_path = public, auth as $$
declare
  v_uid uuid;
  v_email text;
  v_role text := coalesce(nullif(btrim(p_role), ''), 'editor');
  v_name text := btrim(coalesce(p_display_name, ''));
begin
  if not (public.is_owner() or coalesce(current_setting('role', true), 'none') not in ('anon', 'authenticated')) then
    raise exception 'Only a council owner can add admins' using errcode = '42501';
  end if;
  if v_role not in ('owner', 'editor') then
    raise exception 'Role must be owner or editor' using errcode = '22023';
  end if;
  select id, email into v_uid, v_email from auth.users where lower(email) = lower(btrim(coalesce(p_email, ''))) limit 1;
  if v_uid is null then
    raise exception 'No account exists for % yet. Invite them in Supabase Authentication -> Users first, then add them here.', coalesce(btrim(p_email), '') using errcode = 'P0002';
  end if;
  if v_name = '' then v_name := split_part(v_email, '@', 1); end if;
  insert into public.admins (user_id, display_name, role)
  values (v_uid, v_name, v_role)
  on conflict (user_id) do update set display_name = excluded.display_name, role = excluded.role;
  return jsonb_build_object('user_id', v_uid, 'email', v_email, 'display_name', v_name, 'role', v_role);
end $$;

create or replace function public.update_admin_role(p_user_id uuid, p_role text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not (public.is_owner() or coalesce(current_setting('role', true), 'none') not in ('anon', 'authenticated')) then
    raise exception 'Only a council owner can change admin roles' using errcode = '42501';
  end if;
  if p_role not in ('owner', 'editor') then
    raise exception 'Role must be owner or editor' using errcode = '22023';
  end if;
  if p_role <> 'owner' and (select count(*) from public.admins where role = 'owner' and user_id <> p_user_id) = 0 then
    raise exception 'Keep at least one owner so the council does not lock itself out' using errcode = '22023';
  end if;
  update public.admins set role = p_role where user_id = p_user_id;
end $$;

create or replace function public.remove_admin(p_user_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not (public.is_owner() or coalesce(current_setting('role', true), 'none') not in ('anon', 'authenticated')) then
    raise exception 'Only a council owner can remove admins' using errcode = '42501';
  end if;
  if (select role from public.admins where user_id = p_user_id) = 'owner'
     and (select count(*) from public.admins where role = 'owner' and user_id <> p_user_id) = 0 then
    raise exception 'Keep at least one owner so the council does not lock itself out' using errcode = '22023';
  end if;
  delete from public.admins where user_id = p_user_id;
end $$;

-- =====================================================================================
-- get_site_bundle(): all public content in the shape of today's SEED object
-- =====================================================================================
create or replace function public.get_site_bundle() returns jsonb
language sql stable security invoker set search_path = public as $$
select jsonb_build_object(
  '_version', (select version from site_meta where id = 1),
  'site',     coalesce((select value from site_documents where name = 'site'), '{}'::jsonb),
  'about',    coalesce((select value from site_documents where name = 'about'), '[]'::jsonb),
  'mission',  coalesce((select value from site_documents where name = 'mission'), '{}'::jsonb),
  'feedbackPositions', coalesce((select value from site_documents where name = 'feedbackPositions'), '[]'::jsonb),
  'councils', coalesce((select jsonb_agg(c.extra || jsonb_strip_nulls(jsonb_build_object('slug', c.slug, 'name', c.name, 'head', c.head,
                'description', c.description, 'secretary', c.secretary)) order by c.sort) from councils c), '[]'),
  'leaders',  coalesce((select jsonb_object_agg(l.council_slug, l.extra || jsonb_strip_nulls(jsonb_build_object('branch', l.branch, 'year', l.year,
                'hours', l.hours, 'room', l.room, 'quote', l.quote, 'backdrop', l.backdrop, 'responsibilities', l.responsibilities,
                'team', l.team, 'asks', l.asks))) from leaders l), '{}'),
  'bearers',  coalesce((select jsonb_object_agg(y.academic_year, y.people) from (
                select b.academic_year, jsonb_agg(b.extra || jsonb_strip_nulls(jsonb_build_object('name', b.name, 'role', b.role,
                  'phone', b.phone, 'email', b.email)) order by b.sort) as people
                from office_bearers b group by b.academic_year) y), '{}'),
  'faculty',  coalesce((select jsonb_agg(f.extra || jsonb_strip_nulls(jsonb_build_object('name', f.name, 'role', f.role, 'email', f.email,
                'phone', f.phone)) order by f.sort) from faculty f), '[]'),
  'events',   coalesce((select jsonb_agg(e.extra || jsonb_strip_nulls(jsonb_build_object('slug', e.slug, 'type', e.type, 'title', e.title,
                'council', e.council, 'start', jtext(e.start_date), 'end', jtext(e.end_date), 'venue', e.venue, 'summary', e.summary,
                'description', e.description, 'image', e.image, 'reg', nullif(e.reg, 'site'), 'regLink', e.reg_link,
                'maxSeats', e.max_seats, 'regClose', jtext(e.reg_close))) order by e.start_date)
                from events e), '[]'),
  'notices',  coalesce((select jsonb_agg(n.extra || jsonb_strip_nulls(jsonb_build_object('id', n.id, 'title', n.title, 'category', n.category,
                'date', jtext(n.date), 'pinned', n.pinned, 'body', n.body, 'link', n.link)) order by n.pinned desc, n.date desc) from notices n), '[]'),
  'popups',   coalesce((select jsonb_agg(p.extra || jsonb_strip_nulls(jsonb_build_object('id', p.id, 'active', p.active, 'kicker', p.kicker,
                'title', p.title, 'message', p.message, 'image', p.image, 'button', p.button, 'link', p.link, 'start', jtext(p.start_date),
                'end', jtext(p.end_date), 'duration', p.duration))) from popups p), '[]'),
  'posts',    coalesce((select jsonb_agg(p.extra || jsonb_strip_nulls(jsonb_build_object('slug', p.slug, 'title', p.title, 'category', p.category,
                'council', p.council, 'date', jtext(p.date), 'author', p.author, 'excerpt', p.excerpt, 'body', p.body, 'photos', p.photos,
                'event', p.event)) order by p.date desc) from posts p), '[]'),
  'gallery',  coalesce((select jsonb_agg(g.extra || jsonb_strip_nulls(jsonb_build_object('src', g.src, 'caption', g.caption, 'council', g.council))
                order by g.sort) from gallery g), '[]'),
  'fests',    coalesce((select jsonb_agg(f.extra || jsonb_strip_nulls(jsonb_build_object('name', f.name, 'council', f.council, 'desc', f.description,
                'image', f.image, 'link', f.link)) order by f.sort) from fests f), '[]'),
  'guide',    jsonb_build_object(
                'links', coalesce((select jsonb_agg(g.extra || jsonb_strip_nulls(jsonb_build_object('title', g.title, 'icon', g.icon,
                           'desc', g.description, 'url', g.url)) order by g.sort) from guide_links g), '[]'),
                'docs',  coalesce((select jsonb_agg(g.extra || jsonb_strip_nulls(jsonb_build_object('title', g.title, 'desc', g.description,
                           'url', g.url)) order by g.sort) from guide_docs g), '[]')),
  'opportunities', coalesce((select jsonb_agg(o.extra || jsonb_strip_nulls(jsonb_build_object('id', o.id, 'type', o.type, 'title', o.title,
                'org', o.org, 'deadline', jtext(o.deadline), 'desc', o.description, 'link', o.link, 'featured', o.featured))
                order by o.deadline nulls last) from opportunities o), '[]'),
  'projects',     coalesce((select jsonb_agg(x.extra || jsonb_strip_nulls(jsonb_build_object('id', x.id, 'title', x.title, 'team', x.team,
                    'branch', x.branch, 'desc', x.description, 'image', x.image, 'link', x.link)) order by x.sort) from projects x), '[]'),
  'achievements', coalesce((select jsonb_agg(x.extra || jsonb_strip_nulls(jsonb_build_object('id', x.id, 'title', x.title, 'who', x.who,
                    'date', jtext(x.date), 'desc', x.description)) order by x.sort) from achievements x), '[]'),
  'testimonials', coalesce((select jsonb_agg(x.extra || jsonb_strip_nulls(jsonb_build_object('id', x.id, 'quote', x.quote, 'name', x.name,
                    'detail', x.detail)) order by x.sort) from testimonials x), '[]'),
  'faqs',         coalesce((select jsonb_agg(x.extra || jsonb_strip_nulls(jsonb_build_object('id', x.id, 'topic', x.topic, 'q', x.question,
                    'a', x.answer)) order by x.sort) from faqs x), '[]'),
  'volunteerRoles', coalesce((select jsonb_agg(x.extra || jsonb_strip_nulls(jsonb_build_object('id', x.id, 'title', x.title, 'council', x.council,
                    'commitment', x.commitment, 'desc', x.description)) order by x.sort) from volunteer_roles x), '[]')
);
$$;

create or replace function public.get_site_version() returns bigint
language sql stable as $$ select version from public.site_meta where id = 1 $$;

create or replace function public.get_event_reg_counts() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(e.slug, c.n), '{}'::jsonb)
  from public.events e
  join (
    select coalesce(event_slug, ev.slug) as slug, count(*)::int as n
    from public.messages m
    left join public.events ev on m.event_slug is null and lower(btrim(m.event)) = lower(btrim(ev.title))
    where m.type = 'Registration' and coalesce(event_slug, ev.slug) is not null
    group by coalesce(event_slug, ev.slug)
  ) c on c.slug = e.slug
  where e.reg = 'site';
$$;

-- The admin inbox, newest first, in the shape the admin panel uses (SEED.feedback)
create or replace function public.get_inbox() returns jsonb
language sql stable security invoker set search_path = public as $$
  select coalesce(jsonb_agg(m.extra || jsonb_strip_nulls(jsonb_build_object('id', m.id, 'date', jtext(m.date), 'type', m.type, 'kind', m.kind,
    'position', m.position, 'event', m.event, 'eventSlug', m.event_slug, 'title', m.title, 'name', m.name, 'email', m.email, 'phone', m.phone, 'roll', m.roll,
    'branch', m.branch, 'year', m.year, 'interest', m.interest, 'message', m.message, 'done', nullif(m.done, false)))
    order by m.date desc, m.created_at desc), '[]')
  from messages m;   -- RLS: only admins get rows
$$;

create or replace function public.replace_section(p_name text, p_value jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  e jsonb; i int; v_cur_ver bigint; v_prev jsonb;
begin
  -- Admins only. Inside a security definer function current_user is always the owner, so the caller is
  -- read from the 'role' setting instead: 'anon' / 'authenticated' for website visitors (PostgREST sets it),
  -- 'service_role' for the server key, and unset ('none') in the SQL editor or when seeding.
  if not (public.is_admin() or coalesce(current_setting('role', true), 'none') not in ('anon', 'authenticated')) then
    raise exception 'Only council admins can change site content' using errcode = '42501';
  end if;

  if p_name <> 'feedback' then
    select version into v_cur_ver from public.section_meta where name = p_name;
    if v_cur_ver is not null then
      v_prev := public.get_site_bundle() -> p_name;
      if v_prev is not null then
        insert into public.section_history (name, version, value, saved_by, saved_by_name)
        values (
          p_name, v_cur_ver, v_prev, auth.uid(),
          coalesce((select nullif(btrim(display_name), '') from public.admins where user_id = auth.uid()), 'System')
        );
        delete from public.section_history
        where name = p_name
          and id not in (select id from public.section_history where name = p_name order by id desc limit 20);
      end if;
    end if;
  end if;

  case p_name
  when 'site', 'about', 'mission', 'feedbackPositions' then
    insert into site_documents (name, value) values (p_name, p_value)
    on conflict (name) do update set value = excluded.value;

  when 'councils' then   -- upsert by slug so events and leader profiles keep their links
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
    insert into events (slug, type, title, council, start_date, end_date, venue, summary, description, image, reg, reg_link, max_seats, reg_close, extra)
    select v->>'slug', coalesce(v->>'type', 'Event'), v->>'title',
           (select slug from councils where slug = v->>'council'), jdate(v->>'start'), jdate(v->>'end'),
           v->>'venue', v->>'summary', v->>'description', v->>'image', coalesce(nullif(v->>'reg', ''), 'site'), v->>'regLink',
           nullif(btrim(coalesce(v->>'maxSeats', '')), '')::int, jdate(v->>'regClose'),
           v - array['slug','type','title','council','start','end','venue','summary','description','image','reg','regLink','maxSeats','regClose']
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
    -- The inbox is never replaced wholesale (a student may have just sent something new).
    -- This only adds or updates the given messages, e.g. when restoring a backup.
    insert into messages (id, date, type, kind, position, event, event_slug, title, name, email, phone, roll, branch, year, interest, message, done, extra)
    select coalesce(v->>'id', gen_random_uuid()::text), coalesce(jdate(v->>'date'), current_date), coalesce(v->>'type', 'Feedback'),
           v->>'kind', v->>'position', v->>'event',
           coalesce(nullif(v->>'eventSlug', ''), (select slug from events e where lower(btrim(e.title)) = lower(btrim(v->>'event')) limit 1)),
           v->>'title', v->>'name', v->>'email', v->>'phone', v->>'roll', v->>'branch', v->>'year',
           v->>'interest', v->>'message', coalesce((v->>'done')::boolean, false),
           '{}'::jsonb
    from jsonb_array_elements(p_value) as t(v)
    on conflict (id) do update set done = excluded.done;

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

-- Optimistic-concurrency wrapper used by admin.html to detect simultaneous edits
create or replace function public.save_section(p_name text, p_value jsonb, p_expected_version bigint default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  cur record;
  site_ver bigint;
begin
  if not (public.is_admin() or coalesce(current_setting('role', true), 'none') not in ('anon', 'authenticated')) then
    raise exception 'Only council admins can change site content' using errcode = '42501';
  end if;
  if p_expected_version is not null then
    select version, updated_at, updated_by_name into cur from public.section_meta where name = p_name;
    if coalesce(cur.version, 0) <> p_expected_version then
      raise exception 'CONFLICT|%|%|%', coalesce(nullif(cur.updated_by_name, ''), 'Another admin'),
        coalesce(cur.version, 0), coalesce(to_char(cur.updated_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), '')
        using errcode = '40001';
    end if;
  end if;
  perform public.replace_section(p_name, p_value);
  select version into site_ver from public.site_meta where id = 1;
  return (
    select jsonb_build_object(
      'section', name, 'version', version, 'site_version', site_ver,
      'updated_at', updated_at, 'updated_by', updated_by, 'updated_by_name', updated_by_name
    )
    from public.section_meta where name = p_name
  );
end $$;

create or replace function public.get_section_meta() returns jsonb
language sql stable security invoker set search_path = public as $$
  select coalesce(jsonb_object_agg(name, jsonb_build_object(
    'version', version, 'updated_at', updated_at, 'updated_by', updated_by, 'updated_by_name', updated_by_name
  )), '{}'::jsonb)
  from public.section_meta;
$$;

-- Atomic multi-section save (e.g. councils + leaders, site + feedbackPositions, about + mission)
create or replace function public.save_sections(p_items jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  item jsonb;
  v_name text;
  v_exp bigint;
  cur record;
  out_meta jsonb := '{}'::jsonb;
  res jsonb;
begin
  if not (public.is_admin() or coalesce(current_setting('role', true), 'none') not in ('anon', 'authenticated')) then
    raise exception 'Only council admins can change site content' using errcode = '42501';
  end if;
  -- Verify all expected versions before changing any section
  for item in select * from jsonb_array_elements(p_items) loop
    v_name := item->>'name';
    if item ? 'expected_version' and item->>'expected_version' is not null then
      v_exp := (item->>'expected_version')::bigint;
      select version, updated_at, updated_by_name into cur from public.section_meta where name = v_name;
      if coalesce(cur.version, 0) <> v_exp then
        raise exception 'CONFLICT|%|%|%|%', v_name, coalesce(nullif(cur.updated_by_name, ''), 'Another admin'),
          coalesce(cur.version, 0), coalesce(to_char(cur.updated_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), '')
          using errcode = '40001';
      end if;
    end if;
  end loop;
  for item in select * from jsonb_array_elements(p_items) loop
    v_name := item->>'name';
    res := public.save_section(v_name, item->'value', null);
    out_meta := out_meta || jsonb_build_object(v_name, res);
  end loop;
  return out_meta;
end $$;

create or replace function public.get_section_history(p_name text default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not (public.is_admin() or coalesce(current_setting('role', true), 'none') not in ('anon', 'authenticated')) then
    raise exception 'Only council admins can view edit history' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', h.id,
      'name', h.name,
      'version', h.version,
      'saved_by_name', h.saved_by_name,
      'created_at', h.created_at,
      'item_count', case when jsonb_typeof(h.value) = 'array' then jsonb_array_length(h.value) else null end
    ) order by h.id desc)
    from (
      select id, name, version, saved_by_name, created_at, value
      from public.section_history
      where p_name is null or name = p_name
      order by id desc
      limit 40
    ) h
  ), '[]'::jsonb);
end $$;

create or replace function public.restore_section_version(p_history_id bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare rec record;
begin
  if not (public.is_admin() or coalesce(current_setting('role', true), 'none') not in ('anon', 'authenticated')) then
    raise exception 'Only council admins can restore content' using errcode = '42501';
  end if;
  select name, value into rec from public.section_history where id = p_history_id;
  if rec.name is null then
    raise exception 'That saved version could not be found' using errcode = 'P0002';
  end if;
  return public.save_section(rec.name, rec.value, null);
end $$;

-- =====================================================================================
-- submit_message(): validated public submission endpoint (no student login required)
-- =====================================================================================
create or replace function public.submit_message(p jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare
  new_id text;
  t text := btrim(coalesce(p->>'type', ''));
  v_name text := btrim(coalesce(p->>'name', ''));
  v_email text := btrim(coalesce(p->>'email', ''));
  v_phone text := btrim(coalesce(p->>'phone', ''));
  v_kind text := nullif(btrim(coalesce(p->>'kind', '')), '');
  v_pos text := nullif(btrim(coalesce(p->>'position', '')), '');
  v_event text := btrim(coalesce(p->>'event', ''));
  v_ev_slug text := btrim(coalesce(p->>'eventSlug', ''));
  v_title text := nullif(btrim(coalesce(p->>'title', '')), '');
  v_roll text := nullif(btrim(coalesce(p->>'roll', '')), '');
  v_branch text := nullif(btrim(coalesce(p->>'branch', '')), '');
  v_year text := nullif(btrim(coalesce(p->>'year', '')), '');
  v_interest text := nullif(btrim(coalesce(p->>'interest', '')), '');
  v_msg text := btrim(coalesce(p->>'message', ''));
  ev record;
  v_headers jsonb := '{}'::jsonb;
  v_ip text;
  v_ip_hash text;
begin
  if p is null or jsonb_typeof(p) <> 'object' then
    raise exception 'Invalid submission' using errcode = '22023';
  end if;
  if pg_column_size(p) > 12288 then
    raise exception 'Submission is too large' using errcode = '22023';
  end if;
  if t = '' then raise exception 'Please choose what this message is about' using errcode = '22023'; end if;
  if t not in ('Feedback','Complaint','Question','Suggestion','Event support','Registration','Join','Volunteer','Collaboration','Idea','Contribution') then
    raise exception 'Unsupported message type' using errcode = '22023';
  end if;
  if char_length(v_name) > 120 then raise exception 'Name is too long (120 characters at most)' using errcode = '22023'; end if;
  if char_length(v_email) > 200 then raise exception 'Email is too long (200 characters at most)' using errcode = '22023'; end if;
  if char_length(v_phone) > 40 then raise exception 'Phone number is too long (40 characters at most)' using errcode = '22023'; end if;
  if char_length(v_msg) > 4000 then raise exception 'The message is too long (4000 characters at most)' using errcode = '22023'; end if;
  if char_length(coalesce(v_kind, '')) > 60 or char_length(coalesce(v_pos, '')) > 120 or char_length(v_event) > 200 or char_length(v_ev_slug) > 160
     or char_length(coalesce(v_title, '')) > 200 or char_length(coalesce(v_roll, '')) > 40 or char_length(coalesce(v_branch, '')) > 120
     or char_length(coalesce(v_year, '')) > 40 or char_length(coalesce(v_interest, '')) > 120 then
    raise exception 'One of the fields is too long' using errcode = '22023';
  end if;
  if v_email <> '' and v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'That email address does not look right' using errcode = '22023';
  end if;
  if t in ('Feedback','Complaint','Question','Suggestion','Event support','Idea','Contribution') and v_msg = '' then
    raise exception 'Please write a short message before sending' using errcode = '22023';
  end if;
  if t in ('Join', 'Volunteer', 'Collaboration') and (v_name = '' or v_email = '') then
    raise exception 'Please include your name and email so we can reply' using errcode = '22023';
  end if;

  if t = 'Registration' then
    if v_name = '' or (v_ev_slug = '' and v_event = '') then
      raise exception 'Registration needs your name and the event' using errcode = '22023';
    end if;
    select slug, title, reg, start_date, end_date, max_seats, reg_close into ev
    from public.events
    where (v_ev_slug <> '' and slug = v_ev_slug) or (v_ev_slug = '' and lower(btrim(title)) = lower(v_event))
    limit 1;
    if ev.slug is null then
      raise exception 'That event could not be found' using errcode = '22023';
    end if;
    if ev.reg <> 'site' then
      raise exception 'Registration on this site is not open for that event' using errcode = '22023';
    end if;
    if coalesce(ev.end_date, ev.start_date) < current_date or (ev.reg_close is not null and ev.reg_close < current_date) then
      raise exception 'Registration has closed for this event' using errcode = '22023';
    end if;
    if exists (
      select 1 from public.messages m
      where m.type = 'Registration'
        and (m.event_slug = ev.slug or (m.event_slug is null and lower(btrim(m.event)) = lower(btrim(ev.title))))
        and ((v_email <> '' and lower(btrim(coalesce(m.email, ''))) = lower(v_email))
          or (v_roll is not null and lower(btrim(coalesce(m.roll, ''))) = lower(v_roll)))
    ) then
      raise exception 'You are already registered for this event' using errcode = '22023';
    end if;
    if ev.max_seats is not null and (
      select count(*) from public.messages m
      where m.type = 'Registration'
        and (m.event_slug = ev.slug or (m.event_slug is null and lower(btrim(m.event)) = lower(btrim(ev.title))))
    ) >= ev.max_seats then
      raise exception 'Sorry, all seats for this event are full' using errcode = '22023';
    end if;
    v_event := ev.title;
    v_ev_slug := ev.slug;
  end if;

  -- Per-IP rate limit (10/min per IP) + site-wide safety cap (120/min) so one script can't block everyone
  begin
    v_headers := coalesce(nullif(current_setting('request.headers', true), '')::jsonb, '{}'::jsonb);
  exception when others then
    v_headers := '{}'::jsonb;
  end;
  v_ip := coalesce(nullif(btrim(split_part(coalesce(v_headers->>'x-forwarded-for', v_headers->>'cf-connecting-ip', v_headers->>'x-real-ip', ''), ',', 1)), ''), 'local');
  v_ip_hash := encode(sha256(convert_to(v_ip, 'UTF8')), 'hex');

  delete from public.submission_throttle where created_at < now() - interval '1 hour';
  if (select count(*) from public.submission_throttle where ip_hash = v_ip_hash and created_at > now() - interval '1 minute') >= 10 then
    raise exception 'Too many messages from your connection right now, please try again in a minute' using errcode = '54000';
  end if;
  if (select count(*) from public.submission_throttle where created_at > now() - interval '1 minute') >= 120 then
    raise exception 'Too many submissions right now, please try again in a minute' using errcode = '54000';
  end if;
  insert into public.submission_throttle (ip_hash) values (v_ip_hash);

  insert into messages (type, kind, position, event, event_slug, title, name, email, phone, roll, branch, year, interest, message, extra)
  values (t, v_kind, v_pos, nullif(v_event, ''), nullif(v_ev_slug, ''), v_title, nullif(v_name, ''), nullif(v_email, ''), nullif(v_phone, ''),
          v_roll, v_branch, v_year, v_interest, v_msg, '{}'::jsonb)
  returning id into new_id;
  return new_id;
end $$;

-- who may call what
revoke all on function public.replace_section(text, jsonb) from public, anon;
grant execute on function public.replace_section(text, jsonb) to authenticated;   -- the function itself checks is_admin()
revoke all on function public.save_section(text, jsonb, bigint) from public, anon;
grant execute on function public.save_section(text, jsonb, bigint) to authenticated;
revoke all on function public.save_sections(jsonb) from public, anon;
grant execute on function public.save_sections(jsonb) to authenticated;
revoke all on function public.get_section_meta() from public, anon;
grant execute on function public.get_section_meta() to authenticated;
revoke all on function public.get_section_history(text) from public, anon;
grant execute on function public.get_section_history(text) to authenticated;
revoke all on function public.restore_section_version(bigint) from public, anon;
grant execute on function public.restore_section_version(bigint) to authenticated;
revoke all on function public.get_my_admin() from public, anon;
grant execute on function public.get_my_admin() to authenticated;
revoke all on function public.get_admins() from public, anon;
grant execute on function public.get_admins() to authenticated;
revoke all on function public.add_admin_by_email(text, text, text) from public, anon;
grant execute on function public.add_admin_by_email(text, text, text) to authenticated;
revoke all on function public.update_admin_role(uuid, text) from public, anon;
grant execute on function public.update_admin_role(uuid, text) to authenticated;
revoke all on function public.remove_admin(uuid) from public, anon;
grant execute on function public.remove_admin(uuid) to authenticated;
grant execute on function public.submit_message(jsonb) to anon, authenticated;
grant execute on function public.get_site_bundle() to anon, authenticated;
grant execute on function public.get_site_version() to anon, authenticated;
grant execute on function public.get_event_reg_counts() to anon, authenticated;
revoke all on function public.get_inbox() from public, anon;
grant execute on function public.get_inbox() to authenticated;   -- and RLS shows rows to admins only

-- live inbox updates in Supabase Realtime (harmlessly skipped in local test harnesses without publications)
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    execute 'alter publication supabase_realtime add table public.messages';
  end if;
exception when others then null;
end $$;

-- =====================================================================================
-- Photo storage: one public bucket; only admins upload, replace or delete
-- folders: events/ posts/ gallery/ hero/ popups/ people/ docs/
-- =====================================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;

create policy "media: admins select"  on storage.objects for select to authenticated using (bucket_id = 'media' and public.is_admin());
create policy "media: admins upload"  on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
create policy "media: admins replace" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
create policy "media: admins delete"  on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());
