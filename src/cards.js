import { artwork, backdrop } from "./artwork.js";
import { tag, fields, defaults } from "./core.js";
import { esc, numeric, languageFor } from "./helpers.js";
import { STRINGS } from "./i18n/strings.js";
import { rcMorph } from "./in-place-redraw.js";
import { calculate, indoor, advance } from "./laundry-math.js";
import { styles } from "./styles.js";
export class Card extends HTMLElement {
  static getConfigElement() {
    return document.createElement(`${tag}-editor`);
  }
  static getStubConfig(hass) {
    const c = { ...defaults };
    for (const [key, , domain, device] of fields)
      if (["temperature", "humidity", "weather"].includes(key) && !c[key]) {
        const e = Object.values(hass.states).find(
          (x) =>
            x.entity_id.startsWith(`${domain}.`) &&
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
    this.refresh = () => this.draw();
    window.addEventListener("laundry-session-change", this.refresh);
    window.addEventListener("storage", this.refresh);
    this.timer = setInterval(() => this.draw(), 60000);
    this.draw();
  }
  disconnectedCallback() {
    window.removeEventListener("laundry-session-change", this.refresh);
    window.removeEventListener("storage", this.refresh);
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
    // The minute timer drives retries. Do not retry on every HA state update.
    if (this.request?.conn === conn && this.request.id === id &&
        (!this.request.retryAt || Date.now() < this.request.retryAt)) return;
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
          request.retryAt = Date.now() + 60000;
          this.error = true;
          this.draw();
        }
      });
  }
  save(key, session) {
    try {
      if (session) localStorage.setItem(key, JSON.stringify(session));
      else localStorage.removeItem(key);
    } catch {
      this.localOnly = true;
      (this.memory ??= {})[key] = session;
    }
  }

  draw() {
    if (!this.isConnected || !this.h || !this.c) return;
    const h = this.h,
      c = this.c,
      lang = languageFor(c,h),
      t = (key) => STRINGS[lang][key] ?? STRINGS.en[key];
    const state = (k) => h.states[c[k]],
      read = (k) => numeric(state(k)?.state);
    const fmt = (n) =>
      new Intl.NumberFormat(lang, {
        maximumFractionDigits: 1,
      }).format(n);
    let title = c.title || t("laundry"),
      headline = t("data_unavailable"),
      note = t("check_configured_entities"),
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
      h.config.time_zone,
    );
    const stamp = (v) =>
      new Date(v).toLocaleString(lang === "en" ? "en-GB" : lang, {
        timeZone: h.config.time_zone,
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    if (this.error)
      note = t("hourly_forecast_unavailable");
    else if (!this.forecast)
      note = t("waiting_for_hourly_forecast");
    else if (x) {
      const b = x.best;
      if (b) {
        progress = b.score / 100;
        headline = stamp(b.start);
        note = t("estimated_finish") + stamp(b.end);
        rows = [
          [t("drying_score"), `${b.score} / 100`],
          [
            t("estimated_duration"),
            `${(b.end - b.start) / 3600000} h`,
          ],
        ];
      } else {
        headline = t("no_window");
        note = t("insufficient_consecutive_drying_hours");
      }
      if (x.rain != null) rows.push([t("next_rain"), stamp(x.rain)]);
    } else
      note = t("check_hourly_data_and_rain_threshold");

    const speed = x?.slots.find((s) => Number.isFinite(s.speed))?.speed || 0;
    // Gusty wind swings the laundry faster; periods stay divisors of the 4 s header loop.
    const sway = speed >= 15 ? 1 : 2,
      angle = Math.min(13, speed * 0.45);
    const money = (n) =>
      n.toLocaleString(lang === "en" ? "en-GB" : lang, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }) +
      " " +
      (c.currency || h.config.currency || "EUR");
    const duration = (mins) =>
      Math.floor(mins / 60) +
      " h " +
      String(Math.round(mins % 60)).padStart(2, "0");
    const indoorT = read("indoor_temperature");
    const mins = indoor(
      state("indoor_temperature")?.attributes.unit_of_measurement === "°F"
        ? ((indoorT - 32) * 5) / 9
        : indoorT,
      read("indoor_humidity"),
    );
    const cost = numeric(c.price) * numeric(c.dryer_kwh);
    const key =
      `clothesline:v1:${JSON.stringify([h.user?.id, c.line || c.weather])}`;
    let session = null,
      runningStatus = "",
      sessionRain = false;
    try {
      session = this.localOnly
        ? this.memory?.[key]
        : JSON.parse(localStorage.getItem(key));
    } catch {
      session = this.memory?.[key];
    }
    const tracking = this.localName === "clothesline-card";
    if (tracking && !c.title) title = t("clothesline");
    if (session && Array.isArray(session.slots)) {
      const refreshed = Array.isArray(this.forecast);
      const updated = advance(session, refreshed ? (x?.slots ?? []) : undefined, Date.now());
      if (refreshed && this.lastForecast !== this.forecast) {
        this.save(key, updated);
        this.lastForecast = this.forecast;
      }
      progress = updated.points / 200;
      headline =
        progress >= 1
          ? t("check_laundry")
          : updated.end
            ? stamp(updated.end)
            : t("unknown_finish");
      runningStatus =
        progress >= 1
          ? t("estimated_dry")
          : updated.rain
            ? t("rain_expected")
            : t("drying");
      sessionRain = Boolean(updated.rain);
      color = updated.rain ? "#d97706" : "#369974";
      note = updated.rain
        ? t("bring_laundry_in_before_rain")
        : t("estimated_from_available_forecasts");
      rows = [
        [t("hung_at"), stamp(updated.start)],
        [
          t("estimated_progress"),
          `${Math.floor(progress * 100)} %`,
        ],
      ];
      if (!updated.rain && !x && progress < 1) note = t("hourly_forecast_unavailable");
      if (x?.rain != null)
        rows.push([t("next_rain"), stamp(x.rain)]);
      action = `<div class="panel"><div class="track"><i style="width:${progress * 100}%"></i></div></div><button data-line>${t("bring_in")}</button>`;
    } else if (x) {
      action =
        `<button data-line>${t("hang_laundry")}</button>`;
      if (x.best && x.rain != null)
        note +=
          x.rain >= x.best.end
            ? t("before_rain")
            : t("after_the_first_rain");
    }
    if (c.washer) {
      const val = state("washer")?.state;
      const finished = val === c.finished;
      action += `<section class="panel"><div class="line"><b>${t("washer")}</b><span>${finished ? t("cycle_finished") : esc(val || "—")}</span></div></section>`;
    }
    if (!tracking) {
      action += `<section class="panel">
 <div class="line"><b>${t("outdoors")}</b><span>${x?.best ? duration((x.best.end - x.best.start) / 60000) : "—"}</span></div>
 <div class="line"><b>${t("indoors")}</b><span>${mins ? duration(mins) : t("sensors_needed")}</span></div>
 <div class="line"><b>${t("tumble_dryer")}</b><span>${esc(duration(numeric(c.dryer_minutes)))}</span></div>
 <div class="line minor"><span>${t("electricity_saved_per_air_dried_load")}</span><b>${Number.isFinite(cost) ? esc(money(cost)) : `${fmt(c.dryer_kwh)} kWh`}</b></div></section>`;
    }
    if (this.localOnly)
      action +=
        "<footer>" +
        t("storage_unavailable_temporary_tracking") +
        "</footer>";

    const night =
      h.themes?.darkMode ?? matchMedia("(prefers-color-scheme: dark)").matches;
    const status =
      runningStatus ||
      (x
        ? x.best
          ? t("favourable")
          : t("wait")
        : t("unavailable"));
    const subtitle = headline;
    const mode = runningStatus
      ? progress >= 1
        ? "dry"
        : sessionRain
          ? "rain"
          : "sun"
      : x && !x.best
        ? "rain"
        : x
          ? "sun"
          : "idle";
    const html = `<ha-card style="--c:${x ? color : "var(--secondary-text-color,#808890)"}"><style>${styles(sway,angle)}</style>
    <div class="hdr ${night ? "night" : ""}">${backdrop(mode)}<div class="ground"></div>
    ${artwork(mode)}
    <div class="head"><div class="badge-icon"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16,21H8A1,1 0 0,1 7,20V12.07L5.7,13.12C5.31,13.5 4.68,13.5 4.29,13.12L1.46,10.29C1.07,9.9 1.07,9.27 1.46,8.88L7.34,3H9C9,4.1 10.34,5 12,5C13.66,5 15,4.1 15,3H16.66L22.54,8.88C22.93,9.27 22.93,9.9 22.54,10.29L19.71,13.12C19.32,13.5 18.69,13.5 18.3,13.12L17,12.07V20A1,1 0 0,1 16,21M20.42,9.58L16.11,5.28C15.8,5.63 15.43,5.94 15,6.2C14.16,6.7 13.13,7 12,7C10.3,7 8.79,6.32 7.89,5.28L3.58,9.58L5,11L8,9H9V19H15V9H16L19,11L20.42,9.58Z"/></svg></div>
    <div class="titles"><div class="name" title="${esc(title)}">${esc(title)}</div><div class="sub">${esc(subtitle)}</div><div class="pill">${esc(status)}</div></div></div></div>
    <div class="body">${rows.map(([k, v]) => `<div class="tile">${esc(k)}<b>${esc(v)}</b></div>`).join("")}<footer>${esc(note)}</footer>${action}</div></ha-card>`;
    if (this.previous !== html) {
      rcMorph(this.shadowRoot, html);
      this.previous = html;
    }
    const button = this.shadowRoot.querySelector("[data-line]");
    if (button)
      button.onclick = () => {
        const now = Date.now();
        this.save(
          key,
          session ? null : { start: now, at: now, points: 0, slots: x.slots },
        );
        this.draw();
        window.dispatchEvent(new CustomEvent("laundry-session-change"));
      };
  }
}
