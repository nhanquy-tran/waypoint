-- supabase-js upserts as INSERT ... ON CONFLICT ... DO UPDATE SET <every column in the payload>, including the
-- conflict key, so the key column needs an update grant. RLS (with check) still pins each row to its owner,
-- so this does not let anyone move a row to another user.
grant update (user_id) on public.quiz_responses to authenticated;
grant update (user_id) on public.linkup_profiles to authenticated;
grant update (student_id) on public.map_reviews to authenticated;
