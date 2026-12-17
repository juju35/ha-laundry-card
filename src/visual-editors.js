import { languageFor } from "./helpers.js";
import { fields, defaults } from "./core.js";
import { STRINGS } from "./i18n/strings.js";
export class Editor extends HTMLElement {
  setConfig(c) {
    this.config = c;
    this.update();
  }
  set hass(h) {
    this.h = h;
    this.update();
  }
  update() {
    if (!this.h || !this.config) return;
    if (!this.form) {
      this.form = document.createElement("ha-form");
      this.append(this.form);
      this.form.schema = [["title", "title"], ...fields].map(
        ([name, _label, domain, device]) => ({
          name,
          selector:
            domain === "language" ? {select:{options:["auto",...Object.keys(STRINGS)]}}:domain === "object"
              ? { object: {} }
              : domain === "any"
                ? { entity: {} }
                : !domain
                  ? { text: {} }
                  : domain === "number"
                    ? {
                        number: {
                          mode: "box",
                          min: device,
                          max: 1000000,
                          step: 0.1,
                        },
                      }
                    : {
                        entity: {
                          domain,
                          ...(device ? { device_class: device } : {}),
                        },
                      },
        }),
      );
      this.form.addEventListener("value-changed", (e) => {
        this.config = { ...this.config, ...e.detail.value };
        this.dispatchEvent(
          new CustomEvent("config-changed", {
            detail: { config: this.config },
            bubbles: true,
            composed: true,
          }),
        );
      });
    }
    const labels=STRINGS[languageFor(this.config,this.h)];
    this.form.computeLabel=({name})=>labels[fields.find(f=>f[0]===name)?.[1]||"title"];
    this.form.hass = this.h;
    this.form.data = { ...defaults, ...this.config };
  }
}
