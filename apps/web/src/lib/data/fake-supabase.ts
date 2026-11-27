import type {
  RepoQueryBuilder,
  RepoQueryResult,
  StudentRepoClient,
} from "./student-repo";

// Fake Supabase client for the student repository tests. It records every
// chained call and resolves it to a configured result, so the repository can be
// tested without a database.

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

export type FakeSupabaseClient = StudentRepoClient & {
  calls: FakeCall[];
};

function matches(eq: Record<string, unknown>, filters: Record<string, unknown>): boolean {
  return Object.entries(eq).every(([key, value]) => filters[key] === value);
}

export function fakeSupabase(script: FakeScript): FakeSupabaseClient {
  const calls: FakeCall[] = [];
  const tables = script.tables ?? {};
  const rpcs = script.rpcs ?? {};

  function tableConfig(table: string, filters: Record<string, unknown>): FakeTableResult {
    const base = tables[table] ?? {};
    const matched = (base.when ?? []).find((entry) => matches(entry.eq ?? {}, filters));
    return matched ? { ...base, ...matched } : base;
  }

  function resolveTable(
    table: string,
    filters: Record<string, unknown>,
    mode: "select" | "single" | "write",
  ): RepoQueryResult {
    const config = tableConfig(table, filters);
    if (config.throws) {
      throw new Error(`fake ${table} threw`);
    }
    const rows = config.rows ?? [];
    let data: unknown;
    if (mode === "single") {
      data = rows.length > 0 ? rows[0] : null;
    } else if (mode === "write") {
      data = null;
    } else {
      data = rows;
    }
    return { data, error: config.error ?? null, count: config.count ?? null };
  }

  function builderFor(table: string): RepoQueryBuilder {
    const filters: Record<string, unknown> = {};
    let mode: "select" | "single" | "write" = "select";

    function record(method: string, args: unknown[]): void {
      calls.push({ type: "from", table, method, args });
    }

    function settle(): Promise<RepoQueryResult> {
      return Promise.resolve().then(() => resolveTable(table, filters, mode));
    }

    const builder: RepoQueryBuilder = {
      then<TResult1 = RepoQueryResult, TResult2 = never>(
        onfulfilled?: ((value: RepoQueryResult) => TResult1 | PromiseLike<TResult1>) | null,
        onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
      ): PromiseLike<TResult1 | TResult2> {
        return settle().then(onfulfilled, onrejected);
      },
      select(columns?: string, options?: { count?: string; head?: boolean }): RepoQueryBuilder {
        if (columns === undefined) {
          record("select", []);
        } else if (options === undefined) {
          record("select", [columns]);
        } else {
          record("select", [columns, options]);
        }
        mode = "select";
        return builder;
      },
      eq(column: string, value: unknown): RepoQueryBuilder {
        record("eq", [column, value]);
        filters[column] = value;
        return builder;
      },
      order(column: string, options?: { ascending?: boolean }): RepoQueryBuilder {
        if (options === undefined) {
          record("order", [column]);
        } else {
          record("order", [column, options]);
        }
        return builder;
      },
      upsert(values: unknown, options?: { onConflict?: string }): PromiseLike<RepoQueryResult> {
        if (options === undefined) {
          record("upsert", [values]);
        } else {
          record("upsert", [values, options]);
        }
        mode = "write";
        return settle();
      },
      insert(values: unknown): PromiseLike<RepoQueryResult> {
        record("insert", [values]);
        mode = "write";
        return settle();
      },
      update(values: unknown): RepoQueryBuilder {
        record("update", [values]);
        mode = "write";
        return builder;
      },
      delete(): RepoQueryBuilder {
        record("delete", []);
        mode = "write";
        return builder;
      },
      maybeSingle(): PromiseLike<RepoQueryResult> {
        record("maybeSingle", []);
        mode = "single";
        return settle();
      },
      single(): PromiseLike<RepoQueryResult> {
        record("single", []);
        mode = "single";
        return settle();
      },
    };
    return builder;
  }

  return {
    from(table: string): RepoQueryBuilder {
      return builderFor(table);
    },
    rpc(name: string, args?: unknown): PromiseLike<RepoQueryResult> {
      calls.push({ type: "rpc", name, args: args === undefined ? [] : [args] });
      const config = rpcs[name] ?? {};
      return Promise.resolve().then(() => {
        if (config.throws) {
          throw new Error(`fake ${name} threw`);
        }
        return { data: config.data ?? null, error: config.error ?? null, count: null };
      });
    },
    calls,
  };
}
