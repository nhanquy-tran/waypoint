import { describe, expect, it } from "vitest";
import { asStudentRepoClient } from "./repo-client";

describe("asStudentRepoClient", () => {
  it("casts the client to the flat repository client shape", () => {
    const client = { from: () => ({}) };

    expect(asStudentRepoClient(client)).toBe(client);
  });
});
