import assert from "node:assert/strict";
import { describe, it } from "node:test";
import hr from "../../messages/hr.json" with { type: "json" };
import { extraMessages } from "./extra.ts";
import { describeField, fieldLabel } from "./fieldLabels.ts";
import { planTextKeyMigration } from "./keyMigration.ts";
import { flattenStrings } from "./flatten.ts";

const forbidden = /panorama|lucia|bergi/i;

describe("admin field labels", () => {
  it("names every text by page and purpose, without another house", () => {
    const keys = Object.keys(flattenStrings({ ...hr, ...extraMessages("hr") }));
    const unnamed = keys.filter((key) => fieldLabel(describeField(key)) === "Ostalo · Tekst na stranici");
    assert.deepEqual(unnamed, []);
    keys.forEach((key) => {
      const place = describeField(key);
      const label = fieldLabel(place);
      assert.match(label, / · /);
      assert.equal(forbidden.test(label), false, label);
      assert.equal(forbidden.test(key), false, key);
    });
    assert.equal(fieldLabel(describeField("Titles.homepage_title")), "Početna · Glavni naslov");
    assert.equal(fieldLabel(describeField("Contact.Contact_Form.des")), "Kontakt · Tekst ispod obrasca");
  });

  it("keeps a saved edit when the old Panorama key is renamed", () => {
    const plan = planTextKeyMigration(
      [
        {
          key: "Titles.Villa_Panorama",
          page: "Vila",
          section: "Naslov",
          label: "staro",
          hr: "Uređeni naslov",
          en: "Holiday Home Villa Luxury Ulika",
          de: "Ferienhaus Villa Luxury Ulika",
          it: "Casa Vacanze Villa Luxury Ulika",
        },
      ],
      [
        {
          key: "Titles.property_name",
          page: "Vila",
          section: "Naslov",
          label: "Vila · Naslov stranice vile",
          order: 1,
          hr: "Kuća za odmor Villa Luxury Ulika",
          en: "Holiday Home Villa Luxury Ulika",
          de: "Ferienhaus Villa Luxury Ulika",
          it: "Casa Vacanze Villa Luxury Ulika",
        },
      ]
    );
    assert.deepEqual(plan.remove, ["Titles.Villa_Panorama"]);
    assert.equal(plan.upserts[0].key, "Titles.property_name");
    assert.equal(plan.upserts[0].hr, "Uređeni naslov");
  });
});
