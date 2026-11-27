## 1. Tests
- [ ] 1.1 Tests for every scenario in `supabase/tests/admin-list-users.test.ts` and `apps/web/src/lib/actions/staff.test.ts`

## 2. Code
- [ ] 2.1 New migration (use the `add-migration` skill; timestamp at build time) with `admin_list_users`
- [ ] 2.2 `not_found` for no-row updates and `isUuid` in `staff.ts`; wire the admin list, the partner activity form, error display (`resultRedirect`, `readFlash`) and the uuid check in the staff pages
- [ ] 2.3 Run `npm run check` and `npm run build` and fix all failures
