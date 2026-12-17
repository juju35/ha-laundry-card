export function mockStates({ type, dark }) {
  const el = document.createElement(type),
    s = (state, attributes = {}) => ({ state, attributes });

  const h = {
    config: { time_zone: "Europe/Paris", latitude: 48.1, longitude: -1.6 },
    language: "en",
    themes: { darkMode: dark },
    states: {
      "sensor.t": s(25),
      "sensor.rh": s(66),
      "sensor.out": s(6),
      "sensor.oh": s(75),
      "sensor.washer": s("done"),
      "sensor.cool": s(19),
      "sun.sun": s("above_horizon", { azimuth: 205, elevation: 59 }),
      "input_number.base": s(125),
      "input_datetime.filter": s("2026-03-16", { has_date: true }),
      "sensor.hours": s(195, { unit_of_measurement: "h" }),
      "weather.home": s("sunny"),
    },
    callApi: async () =>
      ["sensor.rh", "sensor.oh"].map((id, i) => [
        {
          entity_id: id,
          state: "75",
          last_changed: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          state: "50",
          last_changed: new Date(
            Date.now() - (i ? 15 : 21) * 3600000,
          ).toISOString(),
        },
      ]),
    connection: {
      subscribeMessage: async (cb) => {
        queueMicrotask(() =>
          cb({
            forecast: Array.from({ length: 10 }, (_, i) => ({
              datetime: new Date(
                (Math.floor(Date.now() / 3600000) + i) * 3600000,
              ).toISOString(),
              temperature: 24,
              humidity: 43,
              wind_speed: 13,
              condition: i === 8 ? "rainy" : "sunny",
            })),
          }),
        );
        return () => {};
      },
    },
  };
  const config = {
    weather: "weather.home",
    washer: "sensor.washer",
    finished: "done",
    indoor_temperature: "sensor.t",
    indoor_humidity: "sensor.rh",
    price: 0.25,
  };
  el.setConfig(config);
  el.hass = h;
  document.body.append(el);
}
