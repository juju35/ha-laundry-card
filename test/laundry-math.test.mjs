import test from "node:test";
import assert from "node:assert/strict";
import { calculate as calc } from "../src/laundry-math.js";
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

import { advance, indoor } from "../src/laundry-math.js";
test("indoor humidity changes drying duration", () =>
  assert.ok(indoor(20, 70) > indoor(20, 40)));
test("weather updates preserve elapsed drying", () => {
  const old = [0, 1, 2, 3].map((i) => ({ time: i * hour, score: 80 }));
  const revised = old.map((p) => ({ ...p, score: 50 }));
  const s = advance({ start: 0, at: 0, slots: old }, revised, hour);
  assert.equal(s.points, 80);
  assert.equal(s.end, 3.4 * hour);
  assert.equal(advance(s, revised, 2 * hour).points, 130);
});
test("rain during drying flags warning", () =>
  assert.equal(
    advance(
      { start: 0, at: 0, slots: [] },
      [{ time: 0, wet: true, score: 0 }],
      0,
    ).rain,
    true,
  ));
test("tomorrow cannot replace today", () =>
  assert.equal(
    calc(
      slots.map((v, i) => ({
        ...v,
        datetime: new Date((24 + i) * hour).toISOString(),
      })),
      0,
      40,
      {},
      "UTC",
    ).best,
    null,
  ));

test("rain without drying metrics overrides the previous sunny forecast", () => {
  const prior = calc(slots, 0, 40);
  for (const wet of [
    { condition: "rainy" },
    { precipitation_probability: 40 },
    { precipitation: 1 },
  ]) {
    const next = calc([{ datetime: slots[0].datetime, ...wet }], 0, 40);
    assert.equal(next.rain, 0);
    const load = advance({ at: 0, slots: prior.slots }, next.slots, 0);
    assert.equal(load.rain, true);
    assert.equal(load.end, null);
    assert.equal(advance(load, next.slots, hour).points, 0);
  }
});
test("an empty forecast invalidates future progress without erasing elapsed points", () => {
  const previous = {
    at: 0,
    slots: [
      { time: 0, score: 80 },
      { time: hour, score: 80 },
      { time: hour * 2, score: 80 },
    ],
  };
  const revised = advance(previous, [], hour);
  assert.equal(revised.points, 80);
  assert.equal(revised.end, null);
  assert.equal(advance(revised, undefined, hour * 2).points, 80);
});
