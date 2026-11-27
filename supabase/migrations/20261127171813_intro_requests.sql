-- Intro requests (issue #39): a student asks another for an introduction. Emails are
-- revealed only when the other accepts (decision 0002), so there is no open chat. One open
-- or accepted request per pair, either direction, is enforced in the database by a partial
-- unique index; declined requests free the pair for a later request. Writes go through the
-- three security-definer functions below; students can read only their own requests.

create table public.intro_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles (id) on delete cascade,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  topic text not null check (char_length(btrim(topic)) between 1 and 80),
  message text not null default '' check (char_length(message) <= 300),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  answered_at timestamptz,
  check (sender_id <> recipient_id)
);

create unique index intro_requests_one_open_per_pair
  on public.intro_requests (least(sender_id, recipient_id), greatest(sender_id, recipient_id))
  where status in ('pending', 'accepted');

alter table public.intro_requests enable row level security;

create policy intro_requests_select_own on public.intro_requests
  for select to authenticated
  using (sender_id = (select auth.uid()) or recipient_id = (select auth.uid()));

revoke all on public.intro_requests from anon, authenticated;
grant select on public.intro_requests to authenticated;
grant all on public.intro_requests to service_role;

-- Creates a pending request. Caller must be a student; the recipient must be another student
-- with a visible LinkUp profile; self, hidden and non-student recipients raise 22023. The
-- partial unique index raises 23505 for a duplicate open pair; a signed-out caller has no
-- execute grant (42501).
create function public.send_intro_request(p_recipient uuid, p_topic text, p_message text)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_sender uuid;
  v_recipient uuid;
  v_id uuid;
begin
  v_sender := (select auth.uid());
  if v_sender is null then
    raise exception 'signed out' using errcode = '42501';
  end if;

  if (select public.current_app_role()) <> 'student'::public.app_role then
    raise exception 'caller must be a student' using errcode = '22023';
  end if;

  if p_recipient = v_sender then
    raise exception 'cannot send an intro request to yourself' using errcode = '22023';
  end if;

  select lp.user_id into v_recipient
  from public.linkup_profiles lp
  join public.profiles p on p.id = lp.user_id
  where lp.user_id = p_recipient
    and lp.visible
    and p.role = 'student'::public.app_role;

  if v_recipient is null then
    raise exception 'recipient is not a visible student' using errcode = '22023';
  end if;

  insert into public.intro_requests (sender_id, recipient_id, topic, message)
  values (v_sender, v_recipient, p_topic, coalesce(p_message, ''))
  returning id into v_id;

  return v_id;
end;
$$;

-- Accepts or declines a pending request. Only the recipient of a still-pending request may
-- answer; every other case raises 42501. Declining frees the pair for a new request.
create function public.answer_intro_request(p_id uuid, p_accept boolean)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_recipient uuid;
  v_status text;
begin
  select recipient_id, status into v_recipient, v_status
  from public.intro_requests
  where id = p_id;

  if v_recipient is null or v_recipient <> (select auth.uid()) or v_status <> 'pending' then
    raise exception 'only the recipient of a pending request may answer' using errcode = '42501';
  end if;

  update public.intro_requests
  set status = case when p_accept then 'accepted' else 'declined' end,
      answered_at = now()
  where id = p_id;
end;
$$;

-- Returns the other person's email, but only to the sender or recipient of an accepted
-- request; pending, declined, missing or third-party access raises 42501.
create function public.intro_contact(p_id uuid)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_sender uuid;
  v_recipient uuid;
  v_status text;
  v_uid uuid;
  v_email text;
begin
  v_uid := (select auth.uid());

  select sender_id, recipient_id, status into v_sender, v_recipient, v_status
  from public.intro_requests
  where id = p_id;

  if v_sender is null or v_status <> 'accepted' then
    raise exception 'emails are shared only after acceptance' using errcode = '42501';
  end if;

  if v_uid = v_sender then
    select email into v_email from public.profiles where id = v_recipient;
  elsif v_uid = v_recipient then
    select email into v_email from public.profiles where id = v_sender;
  else
    raise exception 'only the pair may see the contact' using errcode = '42501';
  end if;

  return v_email;
end;
$$;

revoke execute on function public.send_intro_request(uuid, text, text) from public, anon;
revoke execute on function public.answer_intro_request(uuid, boolean) from public, anon;
revoke execute on function public.intro_contact(uuid) from public, anon;
grant execute on function public.send_intro_request(uuid, text, text) to authenticated;
grant execute on function public.answer_intro_request(uuid, boolean) to authenticated;
grant execute on function public.intro_contact(uuid) to authenticated;
