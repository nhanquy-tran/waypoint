# Design

## Data model
`public.intro_requests (id uuid primary key default gen_random_uuid(), sender_id uuid not null references public.profiles (id) on delete cascade, recipient_id uuid not null references public.profiles (id) on delete cascade, topic text not null check (char_length(btrim(topic)) between 1 and 80), message text not null default '' check (char_length(message) <= 300), status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')), created_at timestamptz not null default now(), answered_at timestamptz, check (sender_id <> recipient_id))`.
- One open or accepted request per pair, either direction: unique index on `(least(sender_id, recipient_id), greatest(sender_id, recipient_id)) where status in ('pending', 'accepted')`. Enforced in the database, so two quick sends cannot both succeed (platform notes).
- RLS enabled; select where the caller is sender or recipient. No direct insert, update or delete grants: writes go through the functions.

## Contracts (all `security definer`, `set search_path = ''`, revoke from public and anon, grant to authenticated)
- `send_intro_request(p_recipient uuid, p_topic text, p_message text) returns uuid`: caller must be a student; recipient must be a student with a visible LinkUp profile, else errcode `22023`; duplicate open pair gives `23505`; signed out `42501`.
- `answer_intro_request(p_id uuid, p_accept boolean) returns void`: only the recipient of a `pending` request; sets `accepted` or `declined` and `answered_at`. Anything else: errcode `42501`.
- `intro_contact(p_id uuid) returns text`: the other person's email, only to the sender or recipient of an `accepted` request; otherwise errcode `42501`.

## Failure modes
Every refusal raises; nothing is half-written. Declined requests free the pair for a new request later.

## Alternatives
Direct table writes with policies: the visibility and role checks on the recipient need definer access anyway.

## ADR impact
Implements decision 0002 (email only after acceptance, no open chat).
