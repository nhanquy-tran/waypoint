import { describe, expect, it, vi } from "vitest";
import { deleteAccount, saveSettings } from "./actions";

describe("saveSettings", () => {
  it("valid, invalid and failing saves", async () => {
    // First call resolves (valid save), second call rejects (save fails).
    const updateProfile = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error("db down"));
    const deps = { updateProfile };

    // " Minh " trims to "Minh" (validateProfile normalises the display name).
    const first = await saveSettings(deps, {
      displayName: " Minh ",
      campus: "Times City",
      grade: 10,
      language: "vi",
    });
    expect(first).toEqual({ ok: true });
    expect(updateProfile).toHaveBeenCalledTimes(1);
    expect(updateProfile).toHaveBeenCalledWith({
      displayName: "Minh",
      campus: "Times City",
      grade: 10,
      language: "vi",
    });

    // grade 13 is invalid: saveSettings reports grade: invalid and does not save.
    const second = await saveSettings(deps, {
      displayName: "Minh",
      campus: "Times City",
      grade: 13,
      language: "vi",
    });
    expect(second).toEqual({ ok: false, errors: { grade: "invalid" } });
    expect(updateProfile).toHaveBeenCalledTimes(1);

    // A valid profile while updateProfile throws reports save_failed.
    const third = await saveSettings(deps, {
      displayName: "Minh",
      campus: "Times City",
      grade: 10,
      language: "vi",
    });
    expect(third).toEqual({ ok: false, error: "save_failed" });
  });
});

describe("deleteAccount", () => {
  it("confirmations", async () => {
    // First call resolves (deletion succeeds), second call rejects (deletion fails).
    const deleteMyAccount = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error("db down"));
    const deps = { deleteMyAccount };

    // Anything but exactly "DELETE" is refused without a call.
    expect(await deleteAccount(deps, "delete")).toEqual({ ok: false, error: "confirm" });
    expect(deleteMyAccount).not.toHaveBeenCalled();

    // Exactly "DELETE" deletes.
    expect(await deleteAccount(deps, "DELETE")).toEqual({ ok: true });
    expect(deleteMyAccount).toHaveBeenCalledWith("DELETE");
    expect(deleteMyAccount).toHaveBeenCalledTimes(1);

    // "DELETE" while the delete call throws reports delete_failed.
    expect(await deleteAccount(deps, "DELETE")).toEqual({ ok: false, error: "delete_failed" });
  });
});
