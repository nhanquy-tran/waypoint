Depends on: #4, #41, #105
Touches: monitoring, supabase/migrations, packages/shared/src/i18n.ts

# AI usage and error monitoring

Implements #139.

## Why
Admins need to see AI use (cost control, decision 0003) and server errors, without personal data.

## What changes
- Migration: table `public.error_log`, functions `public.log_error(p_source, p_message)` and `public.ai_usage_daily()`.
- `apps/web/src/components/monitoring-view.tsx`: `MonitoringView({ locale, usage, errors })`.
- PGlite tests in `supabase/tests/monitoring.test.ts`; component tests in `apps/web/src/components/monitoring-view.test.tsx`.

## Out of scope
- Browser error capture, alerts, cost in currency (tokens are not stored).
