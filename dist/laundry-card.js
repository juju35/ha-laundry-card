(()=>{
function calculate(data, now, limit, units = {}) {
  const hour = 3600000,
    num = (v) => (v == null || v === "" ? NaN : Number(v));
  if (!Array.isArray(data) || !(limit > 0 && limit <= 100)) return null;
  const slots = data
    .map((p) => {
      const time = Date.parse(p.datetime),
        rh = num(p.humidity),
        raw = num(p.temperature),
        wind = num(p.wind_speed);
      const temp = units.temperature_unit === "°F" ? ((raw - 32) * 5) / 9 : raw;
      const speed =
        wind *
        ({ "m/s": 3.6, mph: 1.609, kn: 1.852, "ft/s": 1.09728 }[
          units.wind_speed_unit
        ] ?? 1);
      const wet =
        /rain|pouring|snow|hail|lightning|exceptional/.test(p.condition) ||
        num(p.precipitation) > 0 ||
        num(p.precipitation_probability) >= limit;
      const known =
        !!p.condition ||
        Number.isFinite(num(p.precipitation)) ||
        Number.isFinite(num(p.precipitation_probability));
      if (
        !known ||
        ![rh, temp, speed].every(Number.isFinite) ||
        rh < 0 ||
        rh > 100 ||
        speed < 0
      )
        return { time };
      const score = Math.round(
        Math.max(
          0,
          Math.min(
            100,
            (100 - rh) * 0.65 +
              temp * 1.1 +
              Math.min(speed, 25) * 0.7 +
              (p.condition === "sunny" ? 10 : 0),
          ),
        ),
      );
      return { time, wet, score: wet || temp <= 0 || speed >= 50 ? 0 : score };
    })
    .filter((s) => s.time >= now && s.time < now + 48 * hour)
    .sort((a, b) => a.time - b.time);
  if (!slots.some((s) => s.score != null)) return null;
  let best = null;
  for (const s of slots) {
    let total = 0,
      n = 0;
    for (const p of slots) {
      if (p.time < s.time) continue;
      if (p.time !== s.time + n * hour || !p.score) break;
      total += p.score;
      n++;
      if (total >= 200) {
        const score = Math.round(total / n);
        if (!best || score > best.score)
          best = { start: s.time, end: p.time + hour, score };
        break;
      }
    }
  }
  return { best, rain: slots.find((s) => s.wet)?.time };
}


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

    const night =
      h.themes?.darkMode ?? matchMedia("(prefers-color-scheme: dark)").matches;
    const status = x
      ? x.best
        ? t("Favorable", "Favourable")
        : t("Attendre", "Wait")
      : t("Indisponible", "Unavailable");
    const subtitle = x ? headline : headline;
    const html = `<ha-card style="--c:${x ? color : "var(--secondary-text-color,#808890)"}"><style>
    :host{display:block;min-width:0}
    ha-card{display:block;overflow:hidden;container-type:inline-size;color:var(--primary-text-color,#212121);background:var(--card-background-color,#fff);border-radius:var(--ha-card-border-radius,12px);--ink:color-mix(in srgb,var(--c) 70%,var(--primary-text-color,#212121));--wash:color-mix(in srgb,var(--c) 15%,var(--card-background-color,#fff));--muted:var(--secondary-text-color,#727272)}
    .hdr{position:relative;height:90px;overflow:hidden;background:linear-gradient(#e4f4ff,#f4fbdf)}
    .night{background:linear-gradient(#26323c,#18242c)}
    .ground{position:absolute;inset:auto 0 0;height:7px;background:#8eb665}
    .night .ground{filter:brightness(.58)}
    .scene{position:absolute;width:106px;right:10px;bottom:7px}
    .night .scene{filter:brightness(.8)}
    .head{position:absolute;left:14px;right:125px;top:14px;display:flex;align-items:flex-start;gap:12px}
    .badge-icon{width:40px;height:40px;flex:none;border-radius:50%;display:grid;place-items:center;background:var(--wash);color:var(--ink)}
    .titles{min-width:0;flex:1}
    .name,.sub,.pill{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .name{font-size:16px;font-weight:700;line-height:20px}
    .sub{font-size:12px;line-height:19px;color:var(--muted)}
    .pill{box-sizing:border-box;max-width:100%;width:fit-content;padding:3px 9px;border-radius:20px;color:var(--ink);background:var(--wash);border:1px solid color-mix(in srgb,var(--c) 35%,transparent);font-size:12px;font-weight:600;line-height:16px}
    .pill:before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--c);margin-right:6px;vertical-align:1px}
    .body{padding:12px 14px 14px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;overflow-wrap:anywhere}
    .tile{background:var(--secondary-background-color,rgba(127,127,127,.13));padding:10px 12px;border-radius:10px;font-size:11px;line-height:14px;font-weight:600;color:var(--muted)}
    .tile b{display:block;color:var(--primary-text-color,#212121);font-size:18px;line-height:23px;margin-top:1px}
    .tile:last-of-type:nth-of-type(odd),footer,button{grid-column:1/-1}
    footer{font-size:12px;line-height:17px;color:var(--muted);padding-top:2px}
    button{min-height:32px;border:1px solid color-mix(in srgb,var(--c) 75%,transparent);border-radius:18px;background:color-mix(in srgb,var(--c) 9%,transparent);color:var(--ink);font:inherit;font-weight:600;font-size:13px;cursor:pointer}
    button:focus-visible{outline:2px solid var(--primary-color,var(--c));outline-offset:2px}
    @container (min-width:435px){.pill{position:absolute;right:0;top:0;max-width:46%}.name{max-width:54%}}
    @container (max-width:365px){.badge-icon{display:none}.scene{width:86px}.head{right:102px}}
    @container (max-width:280px){.head{right:14px}.scene{opacity:.18}.tile{grid-column:1/-1}}
    @media(prefers-reduced-motion:no-preference){.fabric{transform-origin:50px 31px;animation:sway 4s ease-in-out infinite alternate}@keyframes sway{to{transform:skewX(5deg)}}}
    </style>
    <div class="hdr ${night ? "night" : ""}"><div class="ground"></div>
    <svg aria-hidden="true" class="scene" viewBox="0 0 106 80"><circle cx="78" cy="16" r="13" fill="#ffca55"/><path fill="#fff" d="M9 18a6 6 0 0 1 4-11 10 10 0 0 1 19 3 5 5 0 0 1 2 10H9Z"/>
<path stroke="#986742" stroke-width="4" d="M5 22v58M101 22v58"/><path stroke="#705446" fill="none" stroke-width="1.6" d="M4 26q48 12 98 0"/>
<g class="fabric"><path fill="#5197cf" d="M22 30l8 1q5 9 10 1h7l10 9-6 7-5-3v20l-26-2 2-20-6 4-5-8Z"/><path fill="#e2f4ff" d="M21 49l25 2v4l-25-2zm0 8 25 2v3l-25-2Z"/><path fill="#f3a474" d="M61 32l30-4 3 31-31 4Z"/><path stroke="#fff1d2" stroke-width="3" d="M63 56l30-4"/></g>
<path stroke="#be854d" stroke-width="3" d="M25 27v7m19-6v8m20-8v8m23-11v8"/></svg>
    <div class="head"><div class="badge-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M8 3Q12 10 16 3l6 4-3 5-2-1v10H7V11l-2 1-3-5Z"/></svg></div>
    <div class="titles"><div class="name" title="${esc(title)}">${esc(title)}</div><div class="sub">${esc(subtitle)}</div><div class="pill">${esc(status)}</div></div></div></div>
    <div class="body">${rows.map(([k, v]) => `<div class="tile">${esc(k)}<b>${esc(v)}</b></div>`).join("")}<footer>${esc(note)}</footer>${action}</div></ha-card>`;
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

})();
