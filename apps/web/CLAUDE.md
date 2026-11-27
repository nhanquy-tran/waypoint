# apps/web

Next.js App Router. No styling framework yet; plain CSS modules if needed.

- This Next.js version may differ from your training data: check `node_modules/next/dist/docs/` before using an API you are unsure of. `proxy.ts` replaces middleware.
- Pages (`page.tsx`) and route handlers (`route.ts`) stay thin and are excluded from coverage; logic lives in `src/lib/**` modules that take their dependencies (Supabase client, clock) as parameters, so unit tests pass fakes.
- Components are tested by rendering with `react-dom/server` (`renderToStaticMarkup`) and asserting on text; do not assert on markup React generates itself.
- Route handlers fail closed: missing env or store errors give `500 { error: "server_error" }` with no detail.
- Times shown to users use Asia/Ho_Chi_Minh unless the spec says otherwise; never assume UTC for display.
- Copy comes from the shared EN/VI dictionary (decision 0005); components take the locale as a prop.
