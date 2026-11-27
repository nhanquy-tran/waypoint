# Design

## Data model
`public.error_log (id bigint generated always as identity primary key, source text not null check (source in ('server', 'ai', 'database')), message text not null check (char_length(message) between 1 and 300), count integer not null default 1, first_seen timestamptz not null default now(), last_seen timestamptz not null default now(), unique (source, message))`.
- RLS: select for admins only (`public.current_app_role() = 'admin'`). No direct writes for authenticated.
- Retention: rows older than 30 days by `last_seen` are deleted by `log_error` itself before inserting (no cron needed).

## Contracts
- `log_error(p_source text, p_message text) returns void` (`security definer`, `set search_path = ''`; revoke from public, anon, authenticated; grant to service_role): trims the message, replaces email addresses and runs of 9 or more digits with `[removed]`, cuts it to 300 characters, then upserts on `(source, message)` adding 1 to `count` and setting `last_seen`. Unknown source: errcode `22023`.
- `ai_usage_daily() returns table (day date, chats bigint, maps bigint, students bigint)` (`security definer`; admins only, else `42501`): the last 14 UTC days including today, one row per day even when empty, newest first, from `ai_usage`.
- `MonitoringView`: a table of the 14 days (day as `dd/mm`, chats, maps, students) with totals, and the errors (source, message, count, last seen) newest first, or `monitoring.noErrors`.

## Failure modes
Logging must never fail the caller's request: callers catch errors from `log_error`.

## Alternatives
A third-party error service: another processor of data; not needed for a pilot.

## ADR impact
Follows decisions 0002 (no personal data in logs) and 0003.
