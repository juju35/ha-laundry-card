import assert from "node:assert/strict";
import test from "node:test";
import { STRINGS } from "../src/i18n/strings.js";
import { fields } from "../src/core.js";
test("all languages cover every label and editor field", () => {
  for (const strings of Object.values(STRINGS)) {
    assert.deepEqual(
      Object.keys(strings).sort(),
      Object.keys(STRINGS.en).sort(),
    );
    for (const [, key] of fields) assert.ok(strings[key], key);
  }
});
