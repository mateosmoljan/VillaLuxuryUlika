import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { footerCredit } from "./footerCredit.ts";

describe("footer credit", () => {
  it("drops the stray dot and keeps the current year for the built-in line", () => {
    assert.equal(footerCredit("©2024 . Villa Luxury Ulika - Istra", 2026), "© 2026 Villa Luxury Ulika - Istra");
  });

  it("shows a saved edit as it was written", () => {
    assert.equal(footerCredit("© 2026 Vila Ulika", 2026), "© 2026 Vila Ulika");
    assert.equal(footerCredit("Domaćin Ulika", 2026), "Domaćin Ulika");
  });
});
