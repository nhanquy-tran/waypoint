// Fake Supabase client for the student repository tests. It records every
// chained call and resolves it to a configured result, so the repository can be
// tested without a database. This file is a stub; the developer implements it.

export type FakeError = { code: string; message: string } | null;

export type FakeTableResult = {
  // Rows returned by a plain select; maybeSingle/single return rows[0] (or null
  // when there are no rows).
  rows?: unknown[];
  // Count returned by select("*", { count: "exact", head: true }).
  count?: number;
  // Error returned by any operation on this table (data becomes null).
  error?: { code: string; message: string } | null;
  // When true, operations on this table throw (a thrown error maps to "unavailable").
  throws?: boolean;
  // Ordered overrides matched against the query's accumulated eq filters. The
  // first entry whose `eq` values all match wins; otherwise the table-level
  // result above applies.
  when?: Array<{
    eq: Record<string, unknown>;
    rows?: unknown[];
    count?: number;
    error?: { code: string; message: string } | null;
    throws?: boolean;
  }>;
};

export type FakeScript = {
  tables?: Record<string, FakeTableResult>;
  rpcs?: Record<
    string,
    {
      data?: unknown;
      error?: { code: string; message: string } | null;
      throws?: boolean;
    }
  >;
};

export type FakeCall =
  | { type: "from"; table: string; method: string; args: unknown[] }
  | { type: "rpc"; name: string; args: unknown[] };

export type FakeResult = {
  data: unknown;
  error: FakeError;
  count: number | null;
};

export type FakeQueryBuilder = FakeQueryMethods & PromiseLike<FakeResult>;

export type FakeQueryMethods = {
  select(columns?: string, options?: { count?: string; head?: boolean }): FakeQueryBuilder;
  eq(column: string, value: unknown): FakeQueryBuilder;
  order(column: string, options?: { ascending?: boolean }): FakeQueryBuilder;
  upsert(values: unknown, options?: { onConflict?: string }): Promise<FakeResult>;
  insert(values: unknown): Promise<FakeResult>;
  update(values: unknown): Promise<FakeResult>;
  delete(): Promise<FakeResult>;
  maybeSingle(): Promise<FakeResult>;
  single(): Promise<FakeResult>;
};

export type FakeSupabaseClient = {
  from(table: string): FakeQueryBuilder;
  rpc(name: string, args?: unknown): Promise<FakeResult>;
  calls: FakeCall[];
};

export function fakeSupabase(_script: FakeScript): FakeSupabaseClient {
  throw new Error("not implemented");
}
