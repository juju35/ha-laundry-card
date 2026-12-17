import test from "node:test";
import assert from "node:assert/strict";
import { calculate as calc } from "../src/model.js";
const hour = 3600000,
  slots = Array.from({ length: 6 }, (_, i) => ({
    datetime: new Date(i * hour).toISOString(),
    humidity: 30,
    temperature: 25,
    wind_speed: 15,
    condition: "sunny",
  }));
test("dry", () => assert.equal(calc(slots, 0, 40).best.end, 3 * hour));
test("rain interrupts", () =>
  assert.equal(
    calc(
      slots.map((s, i) =>
        i === 2 ? { ...s, precipitation_probability: 40 } : s,
      ),
      0,
      40,
    ).best.start,
    3 * hour,
  ));
test("gap", () =>
  assert.equal(calc([slots[0], slots[1], slots[3]], 0, 40).best, null));
test("missing", () => assert.equal(calc([{}], 0, 40), null));
test("units", () =>
  assert.equal(
    calc(
      slots.map((s) => ({ ...s, temperature: 77 })),
      0,
      40,
      { temperature_unit: "°F" },
    ).best.score,
    calc(slots, 0, 40).best.score,
  ));
