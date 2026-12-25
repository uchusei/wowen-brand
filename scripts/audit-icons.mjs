import { access } from "node:fs/promises";
import { chromium } from "@playwright/test";
import * as icons from "@wowen/design-system/icons";
import { siteUrl } from "../lib/site.ts";

const baseUrl = process.argv[2] ?? "http://127.0.0.1:3100/icons/";
const defaultChrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const executablePath = process.env.WOWEN_CHROME_PATH ?? defaultChrome;
const expectedNames = Object.keys(icons).sort((left, right) => left.localeCompare(right));
const expectedInitialNames = expectedNames.slice(0, 48);

await access(executablePath);
const browser = await chromium.launch({ executablePath, headless: true });

try {
  for (const viewport of [
    { name: "desktop", width: 1280, height: 800 },
    { name: "mobile", width: 390, height: 844 },
  ]) {
    const context = await browser.newContext({
      viewport,
      permissions: ["clipboard-read", "clipboard-write"],
    });
    const page = await context.newPage();
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.goto(baseUrl, { waitUntil: "networkidle" });

    const result = await page.evaluate(() => {
      const grid = document.querySelector(".icon-library-grid")?.getBoundingClientRect();
      const codeGrid = document.querySelector(".icon-code-grid")?.getBoundingClientRect();
      const downloadButton = document.querySelector(".download-row .pill")?.getBoundingClientRect();
      const downloadIcon = document.querySelector(".download-row .pill .icon")?.getBoundingClientRect();
      const labelRange = document.createRange();
      labelRange.selectNode(document.querySelector(".download-row .pill").lastChild);
      const downloadLabel = labelRange.getBoundingClientRect();
      const codeStyle = getComputedStyle(document.querySelector(".icon-code-grid .code-snippet code"));
      const codeBlockStyle = getComputedStyle(document.querySelector(".icon-code-grid .code-snippet"));
      const codeControlStyle = getComputedStyle(document.querySelector(".icon-code-grid .code-copy-button"));
      const syntaxStyle = (selector) => getComputedStyle(document.querySelector(selector));
      return {
        title: document.querySelector("h1")?.textContent?.trim() ?? null,
        activeNavigation: document.querySelector(".sidebar-link-active")?.textContent?.trim() ?? null,
        names: [...document.querySelectorAll(".icon-card-name")].map((element) => element.textContent?.trim()),
        previews: document.querySelectorAll(".icon-card-preview img").length,
        previewsHaveSources: [...document.querySelectorAll(".icon-card-preview img")].every(
          (image) => image.getAttribute("src")?.startsWith("/downloads/icons/") === true,
        ),
        downloads: [...document.querySelectorAll(".icon-card-actions a")].map((link) => link.getAttribute("href")),
        countLabel: document.querySelector(".icon-library-count")?.textContent?.trim() ?? null,
        showAllLabel: document.querySelector(".icon-library-more button")?.textContent?.trim() ?? null,
        zipHref: document.querySelector(".download-row .pill")?.getAttribute("href") ?? null,
        installSnippet: document.querySelector(".icon-code-grid .code-snippet code")?.textContent ?? null,
        canonical: document.head.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null,
        grid: grid ? { x: Math.round(grid.x), width: Math.round(grid.width) } : null,
        codeGrid: codeGrid ? { x: Math.round(codeGrid.x), width: Math.round(codeGrid.width) } : null,
        codeStyle: {
          background: codeBlockStyle.backgroundColor,
          color: codeStyle.color,
          fontSize: codeStyle.fontSize,
          lineHeight: codeStyle.lineHeight,
          tag: syntaxStyle(".icon-code-grid .syntax-tag").color,
          attribute: syntaxStyle(".icon-code-grid .syntax-attribute").color,
          attributeBackground: syntaxStyle(".icon-code-grid .syntax-attribute").backgroundColor,
          string: syntaxStyle(".icon-code-grid .syntax-string").color,
          stringBackground: syntaxStyle(".icon-code-grid .syntax-string").backgroundColor,
          punctuation: syntaxStyle(".icon-code-grid .syntax-punctuation").color,
          controlBackground: codeControlStyle.backgroundColor,
          controlForeground: codeControlStyle.color,
        },
        graphicsNavigation: (() => {
          const group = [...document.querySelectorAll(".sidebar-group")]
            .find((candidate) => candidate.querySelector(".sidebar-heading")?.textContent?.trim() === "Graphics");
          return group
            ? [...group.querySelectorAll(".sidebar-list > li")].map((item) => item.querySelector("a, span span")?.textContent?.trim())
            : null;
        })(),
        downloadButtonStructure: Boolean(downloadIcon && downloadLabel),
        downloadButtonAlignment: downloadButton && downloadIcon && downloadLabel ? {
          iconCenter: Math.round(downloadIcon.y + downloadIcon.height / 2),
          labelCenter: Math.round(downloadLabel.y + downloadLabel.height / 2),
          gap: Math.round(downloadLabel.x - (downloadIcon.x + downloadIcon.width)),
        } : null,
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      };
    });

    if (result.title !== "Icons" || result.activeNavigation !== "Icons") {
      throw new Error(`${viewport.name}: Icons page or navigation is missing: ${JSON.stringify(result)}`);
    }
    if (JSON.stringify(result.names) !== JSON.stringify(expectedInitialNames)) {
      throw new Error(`${viewport.name}: expected the first ${expectedInitialNames.length} exact icon export names, received ${result.names.length}`);
    }
    if (!result.previewsHaveSources || result.previews !== expectedInitialNames.length || result.downloads.length !== expectedInitialNames.length) {
      throw new Error(`${viewport.name}: every initially rendered icon needs a preview and SVG download`);
    }
    if (!result.downloads.every((href) => href?.startsWith("/downloads/icons/") && href.endsWith(".svg"))) {
      throw new Error(`${viewport.name}: icon SVG downloads are incomplete`);
    }
    if (
      result.zipHref !== "/downloads/WOWEN-Icon-Library.zip" ||
      !result.installSnippet?.includes("npm install https://") ||
      result.canonical !== `${siteUrl}/icons/`
    ) {
      throw new Error(`${viewport.name}: icon installation, archive, or metadata is incomplete`);
    }
    if (result.countLabel !== `${expectedInitialNames.length} of ${expectedNames.length} icons` || result.showAllLabel !== `Show all ${expectedNames.length} icons`) {
      throw new Error(`${viewport.name}: progressive icon catalog labels are incorrect: ${JSON.stringify(result)}`);
    }
    if (result.clientWidth !== result.scrollWidth) {
      throw new Error(`${viewport.name}: horizontal overflow detected`);
    }
    if (viewport.name === "desktop" && (result.grid?.x !== 338 || result.grid?.width !== 864)) {
      throw new Error(`desktop: icon grid must align to the content grid: ${JSON.stringify(result.grid)}`);
    }
    if (viewport.name === "desktop" && (result.codeGrid?.x !== 338 || result.codeGrid?.width !== 864)) {
      throw new Error(`desktop: code examples must align to the content grid: ${JSON.stringify(result.codeGrid)}`);
    }
    if (
      result.codeStyle.background !== "rgb(255, 255, 255)" ||
      result.codeStyle.color !== "rgb(23, 23, 23)" ||
      result.codeStyle.fontSize !== "12px" ||
      result.codeStyle.lineHeight !== "16px" ||
      result.codeStyle.tag !== "rgb(107, 63, 212)" ||
      result.codeStyle.attribute !== "rgb(0, 94, 168)" ||
      result.codeStyle.attributeBackground !== "rgba(0, 0, 0, 0)" ||
      result.codeStyle.string !== "rgb(162, 47, 93)" ||
      result.codeStyle.stringBackground !== "rgba(0, 0, 0, 0)" ||
      result.codeStyle.punctuation !== "rgb(115, 115, 115)" ||
      result.codeStyle.controlBackground !== "rgb(250, 250, 250)" ||
      result.codeStyle.controlForeground !== "rgb(23, 23, 23)"
    ) {
      throw new Error(`${viewport.name}: code typography and colors must use the verified WOWEN code tokens: ${JSON.stringify(result.codeStyle)}`);
    }
    if (JSON.stringify(result.graphicsNavigation) !== JSON.stringify(["Icons", "Imagery"])) {
      throw new Error(`${viewport.name}: Icons must be grouped under Graphics: ${JSON.stringify(result.graphicsNavigation)}`);
    }
    if (
      !result.downloadButtonStructure ||
      result.downloadButtonAlignment?.iconCenter !== result.downloadButtonAlignment?.labelCenter ||
      result.downloadButtonAlignment?.gap !== 6
    ) {
      throw new Error(`${viewport.name}: icon library download icon and label must share one center line: ${JSON.stringify(result.downloadButtonAlignment)}`);
    }

    await page.locator(".icon-library-more button").click();
    await page.waitForFunction(
      (expectedCount) => document.querySelectorAll(".icon-card").length === expectedCount,
      expectedNames.length,
      { timeout: 3000 },
    );
    const allNames = await page.locator(".icon-card-name").allTextContents();
    const allDownloads = await page.locator(".icon-card-actions a").count();
    if (JSON.stringify(allNames) !== JSON.stringify(expectedNames) || allDownloads !== expectedNames.length) {
      throw new Error(`${viewport.name}: show-all must expose all ${expectedNames.length} documented icons`);
    }

    const filter = page.locator(".icon-library-filter");
    await filter.fill("ArrowRight");
    const visibleNames = await page.locator(".icon-card:not([hidden]) .icon-card-name").allTextContents();
    if (!visibleNames.includes("ArrowRight") || visibleNames.some((name) => !name.toLowerCase().includes("arrowright"))) {
      throw new Error(`${viewport.name}: icon search did not filter by exact component name: ${JSON.stringify(visibleNames)}`);
    }
    await page.locator('[data-icon-name="arrowright"] .icon-card-preview img').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => {
      const image = document.querySelector('[data-icon-name="arrowright"] .icon-card-preview img');
      return image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0;
    });

    const copyButton = page.locator('[data-icon-copy="ArrowRight"]');
    await copyButton.evaluate((button) => {
      window.__wowenIconCopyFeedback = { clickedAt: null, confirmedAt: null };
      button.addEventListener("click", () => {
        window.__wowenIconCopyFeedback.clickedAt = performance.now();
      }, { capture: true, once: true });
      const observer = new MutationObserver(() => {
        if (button.getAttribute("data-copied") === "true") {
          window.__wowenIconCopyFeedback.confirmedAt = performance.now();
          observer.disconnect();
        }
      });
      observer.observe(button, { attributeFilter: ["data-copied"] });
    });
    await copyButton.click();
    await page.waitForFunction(
      () => window.__wowenIconCopyFeedback?.confirmedAt !== null,
      null,
      { timeout: 2000 },
    );
    const copyFeedbackLatency = await page.evaluate(() => {
      const measurement = window.__wowenIconCopyFeedback;
      return measurement?.clickedAt !== null && measurement?.confirmedAt !== null
        ? measurement.confirmedAt - measurement.clickedAt
        : null;
    });
    if (copyFeedbackLatency === null || copyFeedbackLatency > 100) {
      throw new Error(`${viewport.name}: icon copy feedback took ${copyFeedbackLatency}ms`);
    }
    const copiedCode = await page.evaluate(() => navigator.clipboard.readText());
    if (!copiedCode.includes("import { ArrowRight } from \"@wowen/design-system/icons\";") || !copiedCode.includes("<ArrowRight")) {
      throw new Error(`${viewport.name}: icon code copy is incorrect: ${copiedCode}`);
    }

    if (viewport.name === "desktop") {
    }

    await context.close();
    console.log(`${viewport.name}: icons verified`);
  }

  const darkContext = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const darkPage = await darkContext.newPage();
  await darkPage.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await darkPage.goto(baseUrl, { waitUntil: "networkidle" });
  const darkCodeStyle = await darkPage.evaluate(() => {
    const style = (selector) => getComputedStyle(document.querySelector(selector));
    const block = style(".icon-code-grid .code-snippet");
    const code = style(".icon-code-grid .code-snippet code");
    const control = style(".icon-code-grid .code-copy-button");
    return {
      theme: document.documentElement.dataset.theme,
      background: block.backgroundColor,
      color: code.color,
      tag: style(".icon-code-grid .syntax-tag").color,
      attribute: style(".icon-code-grid .syntax-attribute").color,
      attributeBackground: style(".icon-code-grid .syntax-attribute").backgroundColor,
      string: style(".icon-code-grid .syntax-string").color,
      stringBackground: style(".icon-code-grid .syntax-string").backgroundColor,
      punctuation: style(".icon-code-grid .syntax-punctuation").color,
      controlBackground: control.backgroundColor,
      controlForeground: control.color,
    };
  });
  const expectedDarkCodeStyle = {
    theme: "dark",
    background: "rgb(23, 23, 23)",
    color: "rgb(255, 255, 255)",
    tag: "rgb(188, 167, 255)",
    attribute: "rgb(121, 200, 255)",
    attributeBackground: "rgba(0, 0, 0, 0)",
    string: "rgb(255, 158, 184)",
    stringBackground: "rgba(0, 0, 0, 0)",
    punctuation: "rgb(163, 163, 163)",
    controlBackground: "rgb(36, 36, 36)",
    controlForeground: "rgb(245, 245, 245)",
  };
  if (JSON.stringify(darkCodeStyle) !== JSON.stringify(expectedDarkCodeStyle)) {
    throw new Error(`dark: code blocks must retain the dark WOWEN palette: ${JSON.stringify(darkCodeStyle)}`);
  }
  await darkContext.close();
  console.log("dark: icons code theme verified");
} finally {
  await browser.close();
}
