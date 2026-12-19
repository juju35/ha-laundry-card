import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";
import { mockStates } from "./mock-states.mjs";
import { gifs, shots } from "./screenshot-list.mjs";
import { tag } from "../src/core.js";

mkdirSync("screenshots", { recursive: true });
const hasFfmpeg = spawnSync("ffmpeg", ["-version"]).status === 0;
const browser = await chromium.launch(
  process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : {},
);

const openCard = async ({ file, type, width, dark }) => {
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
  if (!(await card.evaluate((e) => e.scrollWidth <= e.clientWidth))) {
    throw Error(`Overflow in ${file}`);
  }
  return { page, card };
};

try {
  for (const shot of shots) {
    const { page, card } = await openCard(shot);
    const box = await card.boundingBox();
    await page.screenshot({
      path: `screenshots/${shot.file}.png`,
      animations: "disabled",
      clip: { x: 0, y: 0, width: shot.width + 32, height: box.height + 32 },
    });
    await page.close();
  }

  if (gifs.length && !hasFfmpeg) {
    if (process.env.CI) throw new Error("ffmpeg is required in CI to render animated GIFs");
    console.warn("Skipping animated GIFs locally (ffmpeg not found); CI workflow will render them.");
  } else {
    for (const gif of gifs) {
      const { page, card } = await openCard(gif);
      const box = await card.boundingBox();
      const hdrH = gif.scene
        ? await card.evaluate((el) => {
            const hdr = el.querySelector(".hdr") || el.shadowRoot?.querySelector(".hdr") || el;
            return Math.ceil(hdr.getBoundingClientRect().bottom) + 16;
          })
        : Math.ceil(box.height) + 32;
      const clip = { x: 0, y: 0, width: gif.width + 32, height: hdrH };
      const dir = mkdtempSync(join(tmpdir(), "card-frames-"));
      const fps = 20;
      const frames = 80; // 4 s loop: every header animation period divides 4 s
      for (let i = 0; i < frames; i++) {
        const n = await page.evaluate((t) => {
          const found = new Set();
          const walk = (root) => {
            for (const a of root.getAnimations()) found.add(a);
            for (const el of root.querySelectorAll("*")) if (el.shadowRoot) walk(el.shadowRoot);
          };
          walk(document);
          for (const a of found) {
            a.pause();
            a.currentTime = t;
          }
          return found.size;
        }, (i * 1000) / fps);
        if (!n) throw new Error(`${gif.file}: no CSS animation found to capture`);
        await page.screenshot({ path: join(dir, `f${String(i).padStart(3, "0")}.png`), clip });
      }
      await page.close();
      execFileSync("ffmpeg", [
        "-y",
        "-loglevel",
        "error",
        "-framerate",
        String(fps),
        "-i",
        join(dir, "f%03d.png"),
        "-vf",
        `scale=${clip.width}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4`,
        "-loop",
        "0",
        `screenshots/${gif.file}.gif`,
      ]);
      rmSync(dir, { recursive: true });
    }
  }
} finally {
  await browser.close();
}
