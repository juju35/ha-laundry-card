import { pickerDefine } from "./card-picker.js";
import { Card } from "./cards.js";
import { tag, VERSION } from "./core.js";
import { Editor } from "./visual-editors.js";
if (!customElements.get(tag)) {
  pickerDefine(`${tag}-editor`, Editor);
  pickerDefine(tag, Card);
  (window.customCards ??= []).push({
    type: tag,
    name: "Laundry",
    description:
      "Find a dry outdoor laundry window using hourly weather forecasts.",
    preview: true, documentationURL: "https://github.com/juju35/ha-laundry-card",
  });
}
if (!customElements.get("clothesline-card")) {
  pickerDefine("clothesline-card", class Clothesline extends Card {});
  window.customCards.push({
    type: "clothesline-card",
    name: "Clothesline",
    description: "Track a load from hanging to estimated finish.",
    preview: true, documentationURL: "https://github.com/juju35/ha-laundry-card",
  });
}

console.info(`%c ${tag.toUpperCase()} %c v${VERSION} `, "background:#0284c7;color:white;font-weight:700","color:#0284c7;background:white");
