// Renders scripts/og/og.html to the Open Graph images in /public (1200x630).
// Needs playwright-core and Microsoft Edge:  npm i -D playwright-core && node scripts/og/render.mjs
import { chromium } from "playwright-core";
import { fileURLToPath, pathToFileURL } from "node:url";

// Add a variant in og.html (data-v) and map it to a file here.
const VARIANTS = { home: "og.png" };

const template = pathToFileURL(fileURLToPath(new URL("og.html", import.meta.url))).href;
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const [variant, file] of Object.entries(VARIANTS)) {
  await page.goto(`${template}?v=${variant}`);
  await page.evaluate(() => document.fonts.ready);
  const out = fileURLToPath(new URL(`../../public/${file}`, import.meta.url));
  await page.screenshot({ path: out });
  console.log("wrote", out);
}
await browser.close();
