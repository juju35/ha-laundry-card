export function calculate(data, now, limit, units = {}, zone) {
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
        return { time, wet };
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
      return {
        time,
        wet,
        speed,
        score: wet || temp <= 0 || speed >= 50 ? 0 : score,
      };
    })
    .filter((s) => s.time > now - hour && s.time < now + 48 * hour)
    .sort((a, b) => a.time - b.time);
  // Precipitation remains actionable even if the provider omits wind or humidity.
  if (!slots.some((s) => s.score != null || s.wet)) return null;
  const day = zone
    ? new Intl.DateTimeFormat("sv-SE", { timeZone: zone })
    : null;
  let best = null;
  for (const s of slots) {
    if (s.time < now || (day && day.format(s.time) !== day.format(now)))
      continue;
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
  return { best, slots, rain: slots.find((s) => s.wet)?.time };
}

export function indoor(temp, rh) {
  if (![temp, rh].every(Number.isFinite) || rh < 0 || rh >= 100 || temp <= 0)
    return null;
  const score = Math.min(80, Math.max(1, (100 - rh) * 0.55 + temp * 0.65));
  return Math.ceil((200 / score) * 60);
}
// Keep past estimates fixed. Only replace unelapsed portions with new predictions.
export function advance(session, slots, now) {
  const hour = 3600000;
  const history = session.slots || [];
  let points = session.points || 0;
  for (const s of history) {
    const dt = Math.max(
      0,
      Math.min(now, s.time + hour) - Math.max(session.at, s.time),
    );
    points += (dt / hour) * (s.score || 0);
  }
  // An explicit empty update invalidates an old forecast. Only an absent
  // update (for example while reconnecting) may reuse the saved forecast.
  const future = slots ?? history;
  let total = points,
    end = points >= 200 ? now : null,
    rain = false;
  for (const s of future) {
    if (end !== null) break;
    const start = Math.max(s.time, now),
      dt = s.time + hour - start;
    if (dt <= 0) continue;
    if (s.wet) rain = true;
    if (!s.score) continue;
    if (total + (s.score * dt) / hour >= 200)
      end = start + ((200 - total) * hour) / s.score;
    total += (s.score * dt) / hour;
  }
  return {
    start: session.start,
    at: now,
    points: Math.min(200, points),
    slots: future,
    end,
    rain,
  };
}
