export const VERSION = "__VERSION__";
export const tag = "laundry-card";
export const fields = [
  ["language", "language", "language"],
  ["animations", "animations", "boolean"],
  [
    "indoor_temperature",
    "indoor_temperature",
    "sensor",
    "temperature",
  ],
  [
    "indoor_humidity",
    "indoor_humidity",
    "sensor",
    "humidity",
  ],
  ["washer", "washer_state", "any"],
  ["finished", "finished_state"],
  ["dryer_kwh", "kwh_per_load", "number", 0],
  ["price", "price_per_kwh", "number", 0],
  ["dryer_minutes", "dryer_duration_min", "number", 1],
  ["line", "line_id"],

  ["weather", "hourly_weather", "weather"],
  ["rain", "rain_threshold", "number", 1],
];
export const defaults = {
  dryer_minutes: 90,
  dryer_kwh: 2,
  finished: "finished",
  rain: 40,
};
