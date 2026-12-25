import { access } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { siteUrl } from "../lib/site.ts";

const origin = process.argv[2] ?? "http://127.0.0.1:3100";
const executablePath = process.env.WOWEN_CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

await access(executablePath);
const browser = await chromium.launch({ executablePath, headless: true });

try {
  for (const viewport of [
    { name: "desktop", width: 1280, height: 800 },
    { name: "mobile", width: 390, height: 844 },
  ]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });

    await page.goto(`${origin}/slogans/`, { waitUntil: "networkidle" });
    const slogans = await page.evaluate(() => {
      const grid = document.querySelector(".slogan-showcase")?.getBoundingClientRect();
      return {
        title: document.querySelector("h1")?.textContent?.trim(),
        active: document.querySelector(".sidebar-link-active")?.textContent?.trim(),
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
        text: [...document.querySelectorAll(".slogan-card h3")].map((element) => element.textContent?.trim()),
        downloads: [...document.querySelectorAll(".slogan-card .pill")].map((element) => element.getAttribute("href")),
        images: [...document.querySelectorAll(".slogan-artwork img")].map((image) => ({
          complete: image instanceof HTMLImageElement && image.complete,
          width: image instanceof HTMLImageElement ? image.naturalWidth : 0,
          height: image instanceof HTMLImageElement ? image.naturalHeight : 0,
        })),
        cards: [...document.querySelectorAll(".slogan-card")].map((card) => {
          const rect = card.getBoundingClientRect();
          return { x: Math.round(rect.x), width: Math.round(rect.width) };
        }),
        grid: grid ? { x: Math.round(grid.x), width: Math.round(grid.width) } : null,
        voiceAndContext: Boolean(document.querySelector("#voice-and-context")),
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      };
    });
    if (
      slogans.title !== "Slogans" ||
      slogans.active !== "Slogans" ||
      slogans.canonical !== `${siteUrl}/slogans/` ||
      JSON.stringify(slogans.text) !== JSON.stringify(["Weaving the web.", "Stitch and bitch.", "At WOWEN, we stitch together."]) ||
      slogans.downloads.length !== 3 ||
      JSON.stringify(slogans.downloads) !== JSON.stringify([
        "/downloads/slogans/WOWEN-weaving-the-web.svg",
        "/downloads/slogans/WOWEN-stitch-and-bitch.svg",
        "/downloads/slogans/WOWEN-stitch.svg",
      ]) ||
      slogans.images.some((image) => !image.complete || image.width !== 1200 || image.height !== 1200) ||
      slogans.voiceAndContext
    ) {
      throw new Error(`${viewport.name}: slogans page is incomplete: ${JSON.stringify(slogans)}`);
    }
    if (slogans.clientWidth !== slogans.scrollWidth) throw new Error(`${viewport.name}: slogans page overflows horizontally`);
    if (viewport.name === "desktop" && (slogans.grid?.x !== 338 || slogans.grid.width !== 864)) {
      throw new Error(`desktop: slogan grid must align to the content grid: ${JSON.stringify(slogans.grid)}`);
    }
    if (viewport.name === "desktop" && slogans.cards.some((card) => card.x !== 338 || card.width !== 864)) {
      throw new Error(`desktop: each slogan card must use the complete content grid: ${JSON.stringify(slogans.cards)}`);
    }

    await page.goto(`${origin}/loading-dots/`, { waitUntil: "networkidle" });
    const loading = await page.evaluate(() => {
      const codeGrid = document.querySelector(".stacked-code")?.getBoundingClientRect();
      const dot = document.querySelector(".loading-dots > span");
      return {
        title: document.querySelector("h1")?.textContent?.trim(),
        active: document.querySelector(".sidebar-link-active")?.textContent?.trim(),
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
        sections: [...document.querySelectorAll(".heading-link")].map((element) => element.id),
        groups: document.querySelectorAll(".loading-dots").length,
        dots: document.querySelectorAll(".loading-dots > span").length,
        decorative: [...document.querySelectorAll(".loading-dots")].every((element) => element.getAttribute("aria-hidden") === "true"),
        liveText: document.querySelector('.component-preview [aria-live="polite"]')?.textContent?.trim(),
        reducedDuration: dot ? getComputedStyle(dot).animationDuration : null,
        codeGrid: codeGrid ? { x: Math.round(codeGrid.x), width: Math.round(codeGrid.width) } : null,
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      };
    });
    if (
      loading.title !== "Loading dots" ||
      loading.active !== "Loading dots" ||
      loading.canonical !== `${siteUrl}/loading-dots/` ||
      JSON.stringify(loading.sections) !== JSON.stringify(["default", "with-text", "implementation", "best-practices"]) ||
      loading.groups !== 2 ||
      loading.dots !== 6 ||
      !loading.decorative ||
      loading.liveText !== "Saving" ||
      loading.reducedDuration !== "1e-05s"
    ) {
      throw new Error(`${viewport.name}: Loading dots page is incomplete or inaccessible: ${JSON.stringify(loading)}`);
    }
    if (loading.clientWidth !== loading.scrollWidth) throw new Error(`${viewport.name}: Loading dots page overflows horizontally`);
    if (viewport.name === "desktop" && (loading.codeGrid?.x !== 338 || loading.codeGrid.width !== 864)) {
      throw new Error(`desktop: Loading dots code grid must align to the content grid: ${JSON.stringify(loading.codeGrid)}`);
    }
    await context.close();
    console.log(`${viewport.name}: slogans and Loading dots verified`);
  }
} finally {
  await browser.close();
}
