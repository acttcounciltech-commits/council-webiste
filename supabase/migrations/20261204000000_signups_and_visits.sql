-- =====================================================================================
-- Sign-ups on campus Wi-Fi, the last seat, India time, and a private visitor counter
-- Run it once in Supabase > SQL Editor. If it asks about RLS, choose the button that runs WITHOUT changing RLS (it is already on). It is safe to run again, and it deletes nothing.
-- To undo: run "create or replace function public.submit_message ... end $$;" from 20261202000003_security_and_history.sql again,
--          then:  drop function public.count_view(text); drop function public.get_view_stats(int); drop table public.page_views;
-- =====================================================================================
begin;

-- 1) The spam counter now knows sign-ups from other messages
alter table public.submission_throttle add column if not exists signup boolean not null default false;
create index if not exists submission_throttle_kind_idx on public.submission_throttle (signup, created_at desc);

-- 2) Sending a form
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
  ev public.events%rowtype;
  v_today date := (now() at time zone 'Asia/Kolkata')::date;   -- the day in India, not in UTC
  v_signup boolean := false;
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
  if coalesce(p->>'website', '') <> '' then   -- a hidden box that people never see: only spam robots fill it
    return 'ok';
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
    v_signup := true;
    if v_name = '' or (v_ev_slug = '' and v_event = '') then
      raise exception 'Registration needs your name and the event' using errcode = '22023';
    end if;
    if v_email = '' or v_roll is null then
      raise exception 'Registration needs your roll number and email' using errcode = '22023';
    end if;
    -- one sign-up at a time for each event, so the last seat cannot be given twice
    for ev in
      select * from public.events
      where (v_ev_slug <> '' and slug = v_ev_slug) or (v_ev_slug = '' and lower(btrim(title)) = lower(v_event))
      limit 1
      for update
    loop exit; end loop;
    if ev.slug is null then
      raise exception 'That event could not be found' using errcode = '22023';
    end if;
    if ev.reg <> 'site' then
      raise exception 'Registration on this site is not open for that event' using errcode = '22023';
    end if;
    if coalesce(ev.end_date, ev.start_date) < v_today or (ev.reg_close is not null and ev.reg_close < v_today) then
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

  begin
    v_headers := coalesce(nullif(current_setting('request.headers', true), '')::jsonb, '{}'::jsonb);
  exception when others then
    v_headers := '{}'::jsonb;
  end;
  v_ip := coalesce(nullif(btrim(split_part(coalesce(v_headers->>'cf-connecting-ip', v_headers->>'x-forwarded-for', v_headers->>'x-real-ip', ''), ',', 1)), ''), 'local');
  v_ip_hash := encode(sha256(convert_to(v_ip, 'UTF8')), 'hex');

  delete from public.submission_throttle where created_at < now() - interval '1 hour';
  -- Sign-ups: a whole class on the campus Wi-Fi shares one address, so many are allowed. Everything else stays strict.
  if (select count(*) from public.submission_throttle where ip_hash = v_ip_hash and signup = v_signup and created_at > now() - interval '1 minute')
     >= (case when v_signup then 120 else 10 end) then
    raise exception 'Too many messages from your connection right now, please try again in a minute' using errcode = '54000';
  end if;
  -- counted apart, so a flood of messages can never stop event sign-ups
  if (select count(*) from public.submission_throttle where signup = v_signup and created_at > now() - interval '1 minute')
     >= (case when v_signup then 400 else 120 end) then
    raise exception 'Too many submissions right now, please try again in a minute' using errcode = '54000';
  end if;
  insert into public.submission_throttle (ip_hash, signup) values (v_ip_hash, v_signup);

  insert into messages (type, kind, position, event, event_slug, title, name, email, phone, roll, branch, year, interest, message, extra)
  values (t, v_kind, v_pos, nullif(v_event, ''), nullif(v_ev_slug, ''), v_title, nullif(v_name, ''), nullif(v_email, ''), nullif(v_phone, ''),
          v_roll, v_branch, v_year, v_interest, v_msg, '{}'::jsonb)
  returning id into new_id;
  return new_id;
end $$;

-- 3) Visitor counter: how often each page is opened each day. No names, no addresses, no cookies.
create table if not exists public.page_views (
  day   date not null,
  path  text not null check (char_length(path) <= 200),
  views int  not null default 0,
  primary key (day, path)
);
alter table public.page_views enable row level security;
revoke all on public.page_views from public, anon, authenticated;

create or replace function public.count_view(p_path text) returns void
language plpgsql security definer set search_path = public as $$
declare
  v text := lower(btrim(coalesce(p_path, '')));
  s text;
begin
  -- only pages this site really has, so nobody can fill the table with rubbish
  if v like '/event?slug=%' then
    s := substr(v, 13);
    if not exists (select 1 from events where slug = s) then return; end if;
  elsif v like '/post?slug=%' then
    s := substr(v, 12);
    if not exists (select 1 from posts where slug = s) then return; end if;
  elsif v not in ('/', '/about', '/office-bearers', '/faculty', '/events', '/calendar', '/gallery', '/notices', '/blog', '/opportunities', '/community', '/help', '/join') then
    return;
  end if;
  insert into page_views as pv (day, path, views) values ((now() at time zone 'Asia/Kolkata')::date, v, 1)
  on conflict (day, path) do update set views = pv.views + 1;
end $$;
revoke all on function public.count_view(text) from public;
grant execute on function public.count_view(text) to anon, authenticated;

create or replace function public.get_view_stats(p_days int default 30) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  d0 date := (now() at time zone 'Asia/Kolkata')::date - (least(greatest(coalesce(p_days, 30), 1), 365) - 1);
begin
  if not is_admin() then raise exception 'Not allowed' using errcode = '42501'; end if;
  return jsonb_build_object(
    'days',  coalesce((select jsonb_agg(jsonb_build_object('day', x.day, 'views', x.n) order by x.day) from (select day, sum(views)::int n from page_views where day >= d0 group by day) x), '[]'::jsonb),
    'pages', coalesce((select jsonb_agg(jsonb_build_object('path', x.path, 'views', x.n) order by x.n desc) from (select path, sum(views)::int n from page_views where day >= d0 group by path order by 2 desc limit 8) x), '[]'::jsonb));
end $$;
revoke all on function public.get_view_stats(int) from public, anon;
grant execute on function public.get_view_stats(int) to authenticated;

commit;
notify pgrst, 'reload schema';
