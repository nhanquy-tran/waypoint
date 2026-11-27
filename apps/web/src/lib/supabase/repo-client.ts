import type { StudentRepoClient } from "../data/student-repo";

// The real Supabase server client uses a two-stage PostgREST builder: from()
// returns a query builder, and select()/update()/delete() return a filter
// builder. StudentRepoClient flattens those into one chainable type. At runtime
// the chained calls and the awaited { data, error, count } shape line up, so the
// repository can drive the real client through this single cast.
export function asStudentRepoClient(client: unknown): StudentRepoClient {
  return client as StudentRepoClient;
}
