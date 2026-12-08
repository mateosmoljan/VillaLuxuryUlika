import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isPrivateStoreError, resolveMediaToken } from "./publicStore.ts";

describe("public media store", () => {
  it("uses the dedicated public token and ignores the private calendar store", () => {
    assert.equal(resolveMediaToken("media-public", "calendar-private", false), "media-public");
  });

  it("uses the shared token only when that store is public", () => {
    assert.equal(resolveMediaToken("", "shared-public", true), "shared-public");
    assert.equal(resolveMediaToken(undefined, "calendar-private", false), null);
  });

  it("recognises a private-store refusal", () => {
    assert.equal(isPrivateStoreError(new Error("Vercel Blob: Cannot use public access on a private store.")), true);
    assert.equal(isPrivateStoreError(new Error("network down")), false);
  });
});
