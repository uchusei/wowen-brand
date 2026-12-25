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

    await page.goto(`${origin}/banner/`, { waitUntil: "networkidle" });
    const banner = await page.evaluate(() => ({
      title: document.querySelector("h1")?.textContent?.trim(),
      active: document.querySelector(".sidebar-link-active")?.textContent?.trim(),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
      banners: document.querySelectorAll(".banner").length,
      labels: [...document.querySelectorAll(".banner")].map((element) => element.getAttribute("aria-label")),
      action: document.querySelector(".banner a")?.getAttribute("href"),
      previous: document.querySelector(".pagination-previous")?.getAttribute("href"),
      next: document.querySelector(".pagination-next")?.getAttribute("href"),
      code: document.querySelectorAll(".code-snippet").length,
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    if (
      banner.title !== "Banner" || banner.active !== "Banner" || banner.canonical !== `${siteUrl}/banner/` ||
      banner.banners !== 4 || banner.labels.some((label) => !label) || banner.action !== "/repository-graphics/" ||
      banner.previous !== "/badge-and-pill/" || banner.next !== "/breadcrumbs/" || banner.code !== 1 || banner.clientWidth !== banner.scrollWidth
    ) throw new Error(`${viewport.name}: Banner page is incomplete: ${JSON.stringify(banner)}`);

    await page.goto(`${origin}/breadcrumbs/`, { waitUntil: "networkidle" });
    const breadcrumbs = await page.evaluate(() => ({
      title: document.querySelector("h1")?.textContent?.trim(),
      active: document.querySelector(".sidebar-link-active")?.textContent?.trim(),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
      navigation: document.querySelectorAll("nav.breadcrumbs").length,
      current: [...document.querySelectorAll(".breadcrumb-current")].map((element) => element.getAttribute("aria-current")),
      links: [...document.querySelectorAll(".breadcrumbs a")].map((element) => element.getAttribute("href")),
      collapsed: document.querySelector(".breadcrumb-more")?.getAttribute("aria-label"),
      previous: document.querySelector(".pagination-previous")?.getAttribute("href"),
      next: document.querySelector(".pagination-next")?.getAttribute("href"),
      code: document.querySelectorAll(".code-snippet").length,
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    if (
      breadcrumbs.title !== "Breadcrumbs" || breadcrumbs.active !== "Breadcrumbs" || breadcrumbs.canonical !== `${siteUrl}/breadcrumbs/` ||
      breadcrumbs.navigation !== 2 || breadcrumbs.current.some((value) => value !== "page") || breadcrumbs.links.length !== 4 ||
      breadcrumbs.collapsed !== "2 hidden levels" || breadcrumbs.previous !== "/banner/" || breadcrumbs.next !== "/button/" ||
      breadcrumbs.code !== 1 || breadcrumbs.clientWidth !== breadcrumbs.scrollWidth
    ) throw new Error(`${viewport.name}: Breadcrumbs page is incomplete: ${JSON.stringify(breadcrumbs)}`);

    await page.goto(`${origin}/button/`, { waitUntil: "networkidle" });
    const button = await page.evaluate(() => {
      const sizeButtons = [...document.querySelectorAll("#sizes")][0]?.closest("section")?.querySelectorAll("button") ?? [];
      return {
        title: document.querySelector("h1")?.textContent?.trim(),
        active: document.querySelector(".sidebar-link-active")?.textContent?.trim(),
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
        heights: [...sizeButtons].map((element) => getComputedStyle(element).height),
        primary: document.querySelectorAll(".button-primary").length,
        secondary: document.querySelectorAll(".button-secondary").length,
        tertiary: document.querySelectorAll(".button-tertiary").length,
        disabled: document.querySelectorAll("button:disabled").length,
        icons: document.querySelectorAll("#icons").length ? document.querySelector("#icons")?.closest("section")?.querySelectorAll(".component-preview .icon").length : 0,
        previous: document.querySelector(".pagination-previous")?.getAttribute("href"),
        next: document.querySelector(".pagination-next")?.getAttribute("href"),
        code: document.querySelectorAll(".code-snippet").length,
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      };
    });
    if (
      button.title !== "Button" || button.active !== "Button" || button.canonical !== `${siteUrl}/button/` ||
      JSON.stringify(button.heights) !== JSON.stringify(["32px", "36px", "40px"]) || button.primary < 5 ||
      button.secondary < 4 || button.tertiary !== 1 || button.disabled !== 2 || button.icons !== 3 ||
      button.previous !== "/breadcrumbs/" || button.next !== "/calendar/" || button.code !== 1 || button.clientWidth !== button.scrollWidth
    ) throw new Error(`${viewport.name}: Button page is incomplete: ${JSON.stringify(button)}`);

    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.reload({ waitUntil: "networkidle" });
    const dark = await page.evaluate(() => ({
      background: getComputedStyle(document.body).backgroundColor,
      primaryBackground: getComputedStyle(document.querySelector(".button-primary")).backgroundColor,
      primaryColor: getComputedStyle(document.querySelector(".button-primary")).color,
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    if (
      dark.background !== "rgb(36, 36, 36)" || dark.primaryBackground !== "rgb(255, 255, 255)" ||
      dark.primaryColor !== "rgb(23, 23, 23)" || dark.clientWidth !== dark.scrollWidth
    ) throw new Error(`${viewport.name}: Button dark mode is inconsistent: ${JSON.stringify(dark)}`);

    await context.close();
    console.log(`${viewport.name}: Banner, Breadcrumbs, and Button verified`);
  }
} finally {
  await browser.close();
}
