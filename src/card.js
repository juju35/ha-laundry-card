import { calculate } from "./model.js";
const tag = "laundry-card";
const fields = [
  ["weather", "Météo horaire|Hourly weather", "weather"],
  ["rain", "Seuil de pluie (%)|Rain threshold (%)", "number", 1],
];
const defaults = { rain: 40 };
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const numeric = (v) => (v == null || String(v).trim() === "" ? NaN : Number(v));
class Card extends HTMLElement {
  static getConfigElement() {
    return document.createElement(tag + "-editor");
  }
  static getStubConfig(hass) {
    const c = { ...defaults };
    for (const [key, , domain, device] of fields)
      if (["temperature", "humidity", "weather"].includes(key) && !c[key]) {
        const e = Object.values(hass.states).find(
          (x) =>
            x.entity_id.startsWith(domain + ".") &&
            (!device || x.attributes.device_class === device),
        );
        if (e) c[key] = e.entity_id;
      }
    return c;
  }
  getCardSize() {
    return 4;
  }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }
  setConfig(c) {
    this.c = { ...defaults, ...c };
    this.draw();
  }
  set hass(h) {
    this.h = h;
    this.draw();
  }
  connectedCallback() {
    this.timer = setInterval(() => this.draw(), 60000);
    this.draw();
  }
  disconnectedCallback() {
    clearInterval(this.timer);
    this.stop();
  }
  stop() {
    this.request = null;
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.forecast = null;
    this.error = false;
  }
  watch() {
    const conn = this.h.connection,
      id = this.c.weather;
    if (!id || !conn) {
      this.stop();
      this.error = true;
      return;
    }
    if (this.request?.conn === conn && this.request.id === id) return;
    this.stop();
    const request = (this.request = { conn, id });
    conn
      .subscribeMessage(
        (msg) => {
          if (this.request === request) {
            this.forecast = msg.forecast;
            this.draw();
          }
        },
        {
          type: "weather/subscribe_forecast",
          forecast_type: "hourly",
          entity_id: id,
        },
      )
      .then((off) => {
        if (this.request === request) this.unsubscribe = off;
        else off();
      })
      .catch(() => {
        if (this.request === request) {
          this.error = true;
          this.draw();
        }
      });
  }
  draw() {
    if (!this.isConnected || !this.h || !this.c) return;
    const h = this.h,
      c = this.c,
      fr = h.language?.startsWith("fr"),
      t = (f, e) => (fr ? f : e);
    const state = (k) => h.states[c[k]],
      read = (k) => numeric(state(k)?.state);
    const fmt = (n) =>
      new Intl.NumberFormat(fr ? "fr" : "en", {
        maximumFractionDigits: 1,
      }).format(n);
    let title = c.title || t("Séchage du linge", "Laundry"),
      headline = t("Données indisponibles", "Data unavailable"),
      note = t(
        "Vérifiez les entités dans la configuration.",
        "Check configured entities.",
      ),
      rows = [],
      progress = 0,
      action = "",
      color = "#398cbe";
    this.watch();
    const x = calculate(
      this.forecast,
      Date.now(),
      numeric(c.rain),
      state("weather")?.attributes,
    );
    const stamp = (v) =>
      new Date(v).toLocaleString(fr ? "fr-FR" : "en-GB", {
        timeZone: h.config.time_zone,
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    if (this.error)
      note = t(
        "Prévisions horaires indisponibles.",
        "Hourly forecast unavailable.",
      );
    else if (!this.forecast)
      note = t(
        "En attente des prévisions horaires…",
        "Waiting for hourly forecast…",
      );
    else if (x) {
      const b = x.best;
      if (b) {
        progress = b.score / 100;
        headline = stamp(b.start);
        note = t("Fin estimée · ", "Estimated finish · ") + stamp(b.end);
        rows = [
          [t("Indice de séchage", "Drying score"), b.score + " / 100"],
          [
            t("Durée estimée", "Estimated duration"),
            (b.end - b.start) / 3600000 + " h",
          ],
        ];
      } else {
        headline = t("Aucun créneau", "No window");
        note = t(
          "Pas assez d’heures favorables consécutives.",
          "Insufficient consecutive drying hours.",
        );
      }
      if (x.rain) rows.push([t("Prochaine pluie", "Next rain"), stamp(x.rain)]);
    } else
      note = t(
        "Vérifiez les données horaires et le seuil de pluie.",
        "Check hourly data and rain threshold.",
      );

    const html = `<ha-card><style>
 :host{display:block}article{padding:18px;color:var(--primary-text-color);font:14px/1.45 var(--primary-font-family,sans-serif);--accent:${color}}
 h2{font-size:17px;font-weight:550;margin:0 0 12px}
 section{display:flex;align-items:center;gap:12px;background:color-mix(in srgb,var(--accent) 11%,transparent);border-radius:16px;padding:14px;overflow-wrap:anywhere}
 svg{width:32%;max-width:145px;flex-shrink:0;color:var(--accent)}
 strong{font-size:clamp(19px,4vw,25px);line-height:1.15;display:block;margin-bottom:6px}
 small{font-size:13px}p{display:flex;justify-content:space-between;gap:12px;margin:12px 0 0;overflow-wrap:anywhere}b{text-align:right;font-weight:550}
 meter{width:100%;height:12px;margin-top:8px;accent-color:var(--accent)}
 button{font:inherit;border:0;border-radius:20px;padding:9px 16px;margin-top:14px;color:var(--text-primary-color,white);background:var(--primary-color);cursor:pointer}
 </style><article><h2>${esc(title)}</h2><section>
 <svg aria-hidden="true" viewBox="0 0 120 100" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><circle cx="92" cy="19" r="14" fill="#ffc85c" stroke="none"/><path d="M6 22Q60 50 114 22M7 12v80M113 12v80"/><path fill="currentColor" opacity="${0.5 + 0.5 * progress}" d="M23 31l11 1q8 14 16 3l12 3 6 16-11 4-2 23-33-4 3-24-11-6z"/><path d="M73 36l25-5 5 41-24 4z"/></svg>
 <div><strong>${esc(headline)}</strong><small>${esc(note)}</small></div></section>
 ${rows.map(([k, v]) => `<p><span>${esc(k)}</span><b>${esc(v)}</b></p>`).join("")}
 ${action}</article></ha-card>`;
    if (this.previous !== html) {
      this.shadowRoot.innerHTML = html;
      this.previous = html;
    }
  }
}
class Editor extends HTMLElement {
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
      this.form.schema = [["title", "Titre|Title"], ...fields].map(
        ([name, label, domain, device]) => ({
          name,
          selector: !domain
            ? { text: {} }
            : domain === "number"
              ? {
                  number: { mode: "box", min: device, max: 1000000, step: 0.1 },
                }
              : {
                  entity: {
                    domain,
                    ...(device ? { device_class: device } : {}),
                  },
                },
        }),
      );
      this.form.computeLabel = ({ name }) =>
        (fields.find((f) => f[0] === name)?.[1] || "Titre|Title").split("|")[
          this.h.language?.startsWith("fr") ? 0 : 1
        ];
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
    this.form.hass = this.h;
    this.form.data = { ...defaults, ...this.config };
  }
}
if (!customElements.get(tag)) {
  customElements.define(tag + "-editor", Editor);
  customElements.define(tag, Card);
  (window.customCards ??= []).push({
    type: tag,
    name: "Laundry",
    description:
      "Find a dry outdoor laundry window using hourly weather forecasts.",
    preview: true,
  });
}
