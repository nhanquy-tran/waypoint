# Design

## Data model
`public.audit_log (id bigint generated always as identity primary key, actor_id uuid references public.profiles (id) on delete set null, action text not null check (char_length(action) between 1 and 40), target_id uuid references public.profiles (id) on delete set null, detail jsonb not null default '{}'::jsonb, created_at timestamptz not null default now())`.
- Entries outlive the accounts they mention (`set null`).
- RLS enabled; select for authenticated where `public.current_app_role() = 'admin'`. No insert, update or delete grants to authenticated: only definer functions write.

## Contracts
`admin_set_role(p_target uuid, p_role public.app_role) returns void` (`security definer`, `set search_path = ''`, revoke from public and anon, grant to authenticated):
- caller not an admin (or signed out): errcode `42501`;
- unknown target: errcode `22023`;
- an admin setting their own role to anything but `admin`: errcode `22023` (there is always at least the caller left as admin);
- otherwise update `profiles.role` and insert one `audit_log` row: `action = 'set_role'`, actor, target, `detail = {"from": <old>, "to": <new>}`. Setting the same role still logs.

## Failure modes
Every refusal raises before any write.

## Alternatives
Changing roles with the service role from an admin page: works, but the log and the self-demotion rule would live in app code.

## ADR impact
Implements decision 0004.
