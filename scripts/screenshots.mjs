import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { mockStates } from "./mock-states.mjs";
import { shots } from "./screenshot-list.mjs";
import { tag } from "../src/core.js";

mkdirSync("screenshots", { recursive: true });
const browser = await chromium.launch(
  process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : {},
);
try {
  for (const { file, type, width, dark } of shots) {
    const page = await browser.newPage({
      viewport: { width: width + 32, height: 1400 },
      deviceScaleFactor: 2,
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error));
    await page.route("https://dashboard.test/**", (route) =>
      route.fulfill({
        contentType: "text/html",
        body: `<style>body{margin:16px;font-family:Arial,sans-serif;${dark ? "background:#111;--card-background-color:#202124;--primary-text-color:#eee;--secondary-text-color:#aaa;--secondary-background-color:#333" : "background:#e7eaed;--secondary-background-color:#ececec"}}</style>`,
      }),
    );
    await page.goto("https://dashboard.test/");
    await page.clock.setFixedTime(new Date("2026-06-17T12:15:00Z"));
    await page.addScriptTag({ path: `dist/${tag}.js` });
    await page.evaluate(mockStates, { type, dark });
    if (type === "clothesline-card") {
      await page.locator("[data-line]").click();
      await page.clock.setFixedTime(new Date("2026-06-17T13:15:00Z"));
      await page.evaluate(() => window.dispatchEvent(new CustomEvent("laundry-session-change")));
    }
    const card = page.locator("ha-card");
    await card.waitFor({ timeout: 3000 });
    if (errors.length) throw errors[0];
    if (!(await card.evaluate((e) => e.scrollWidth <= e.clientWidth)))
      throw Error(`Overflow in ${file}`);
    const box = await card.boundingBox();
    await page.screenshot({
      path: `screenshots/${file}.png`,
      animations: "disabled",
      clip: { x: 0, y: 0, width: width + 32, height: box.height + 32 },
    });
    await page.close();
  }
} finally {
  await browser.close();
}
