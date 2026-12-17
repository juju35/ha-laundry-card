import test from "node:test";
import assert from "node:assert/strict";
globalThis.HTMLElement = class {
  attachShadow() {}
};
const { Card } = await import("../src/cards.js");

test("retry once after a transient weather error, then unsubscribe on removal", async () => {
  const card = new Card();
  let calls = 0,
    stopped = 0;
  card.c = { weather: "weather.home" };
  card.h = {
    connection: {
      subscribeMessage: async (callback) => {
        if (++calls === 1) throw Error("offline");
        callback({ forecast: [] });
        return () => {
          stopped++;
        };
      },
    },
  };
  const tick = () => new Promise((resolve) => setImmediate(resolve));
  card.watch();
  await tick();
  assert.ok(card.error);
  card.watch();
  assert.equal(calls, 1);
  card.request.retryAt = Date.now() - 1;
  card.watch();
  await tick();
  assert.equal(calls, 2);
  assert.equal(card.error, false);
  card.stop();
  assert.equal(stopped, 1);
});
