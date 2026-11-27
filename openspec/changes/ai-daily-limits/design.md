# Design

## Data model
`public.ai_usage (user_id uuid not null references public.profiles (id) on delete cascade, day date not null, kind text not null check (kind in ('chat', 'map')), count integer not null check (count >= 0), primary key (user_id, day, kind))`.
- RLS enabled; policy: select own rows (`user_id = (select auth.uid())`). Grant `select` to authenticated, nothing else; all writes go through the function. Rows are kept until the account is deleted (cascade).
- Limits are constants in the function: chat 30, map 3. Day is `(now() at time zone 'utc')::date`.

## Contracts
- `consume_ai_quota(p_kind text) returns integer` (`security definer`, `set search_path = ''`): returns how many uses remain today after this one.
  - Signed out: errcode `42501`. Unknown kind: errcode `22023`.
  - One statement: `insert ... values (uid, day, kind, 1) on conflict (user_id, day, kind) do update set count = ai_usage.count + 1 where ai_usage.count < <limit> returning count`. No row returned means the limit is reached: raise `ai_quota_exceeded` with errcode `P0001`. The conditional upsert is atomic, so two concurrent calls cannot both take the last use (PGlite has one connection, so tests prove the limit, not the race).
  - `revoke execute ... from public, anon; grant execute ... to authenticated, service_role;`
- `ai_quota_remaining() returns table (kind text, remaining integer)` (`security invoker`): always two rows, `chat` then `map`, limit minus today's count (the full limit when there is no row). Grant to authenticated.

## Failure modes
Any error from `consume_ai_quota` means the caller must not call the model (fail closed).

## Alternatives
Counting in the web server's memory: lost on restart and not shared across instances.

## ADR impact
Implements decision 0003's limits.
