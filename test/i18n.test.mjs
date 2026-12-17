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

import {languageFor} from "../src/helpers.js";
test("family locales, regional variants and explicit overrides",()=>{
 const codes=["en", "fr", "de", "es", "sr", "sr-Latn", "it", "nl", "pt", "pl", "ro", "da", "sv", "bg", "ru", "uk", "hu", "sk", "cs", "sl", "lv", "el"];
 assert.deepEqual(Object.keys(STRINGS).sort(),codes.sort());
 for(const code of codes){
 assert.equal(languageFor({language:code},{language:"en"}),code);
 for(const label of Object.values(STRINGS[code]))assert.ok(label.trim());
 }
 assert.equal(languageFor({},{locale:{language:"pt-BR"}}),"pt");
 assert.equal(languageFor({language:"auto"},{language:"fr_FR"}),"fr");
 assert.equal(languageFor({language:"sr-Latn-RS"},{}),"sr-Latn");
 assert.equal(languageFor({language:"xx"},{}),"en");
});
