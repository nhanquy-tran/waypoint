import { describe, expect, it } from "vitest";
import { APP_NAME } from "./index";

describe("shared basics", () => {
  it("names the app", () => {
    expect(APP_NAME).toBe("Waypoint");
  });
});
