import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { applyOverrides, flattenStrings } from "./flatten.ts";

describe("content tree", () => {
  it("flattens nested copy and writes a string back", () => {
    const source = { About: { des: "A", locations: { des: ["one", "two"] } } };
    assert.deepEqual(flattenStrings(source), {
      "About.des": "A",
      "About.locations.des.0": "one",
      "About.locations.des.1": "two",
    });
    const next = applyOverrides(source, { "About.des": "B", "About.locations.des.1": "three" });
    assert.equal(next.About.des, "B");
    assert.equal(next.About.locations.des[1], "three");
    assert.equal(source.About.des, "A");
  });
});
