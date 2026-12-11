import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
await mkdir("docs/screenshots", { recursive: true });
await mkdir(".impeccable/review", { recursive: true });
const browser = await chromium.launch({
  ...(process.env.PLAYWRIGHT_CHANNEL && {
    channel: process.env.PLAYWRIGHT_CHANNEL,
  }),
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 1050 },
  reducedMotion: "reduce",
});
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
await page.goto("http://localhost:5173");
await page
  .getByRole("button", { name: "Explore the demo workspace" })
  .waitFor();
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "docs/screenshots/welcome.png", fullPage: true });
await page.getByRole("button", { name: "Explore the demo workspace" }).click();
await page
  .getByRole("heading", { name: "A good day for good work." })
  .waitFor();
await page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all(
    [...document.images].map((i) => i.decode().catch(() => {})),
  );
});
await page.screenshot({
  path: "docs/screenshots/overview.png",
  fullPage: true,
});
await page.screenshot({
  path: ".impeccable/review/desktop.png",
  fullPage: true,
});
await page.getByRole("link", { name: /A quieter kind of luxury/ }).click();
await page.getByRole("heading", { name: "The brief" }).waitFor();
await page.screenshot({ path: "docs/screenshots/project.png", fullPage: true });
await page.goto("http://localhost:5173/clients");
await page.getByRole("heading", { name: "Maison Laurent" }).waitFor();
await page.screenshot({ path: "docs/screenshots/clients.png", fullPage: true });
await page.setViewportSize({ width: 390, height: 844 });
await page.goto("http://localhost:5173/");
await page
  .getByRole("heading", { name: "A good day for good work." })
  .waitFor();
await page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all(
    [...document.images].map((i) => i.decode().catch(() => {})),
  );
});
await page.screenshot({ path: "docs/screenshots/mobile.png", fullPage: true });
await page.screenshot({
  path: ".impeccable/review/mobile.png",
  fullPage: true,
});
console.log(
  JSON.stringify({
    pageErrors: errors,
    mobileOverflow: await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
  }),
);
await browser.close();
