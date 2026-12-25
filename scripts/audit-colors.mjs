import { access } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { siteUrl } from "../lib/site.ts";

const baseUrl = process.argv[2] ?? "http://127.0.0.1:3100/colors/";
const defaultChrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const executablePath = process.env.WOWEN_CHROME_PATH ?? defaultChrome;

const expectedPrimary = [
  "rgb(23, 23, 23)",
  "rgb(255, 255, 255)",
  "rgb(235, 235, 235)",
  "rgb(250, 250, 250)",
  "rgb(145, 255, 106)",
];
const expectedNeutral = [
  "rgb(255, 255, 255)",
  "rgb(250, 250, 250)",
  "rgb(245, 245, 245)",
  "rgb(235, 235, 235)",
  "rgb(214, 214, 214)",
  "rgb(163, 163, 163)",
  "rgb(115, 115, 115)",
  "rgb(82, 82, 82)",
  "rgb(51, 51, 51)",
  "rgb(36, 36, 36)",
  "rgb(23, 23, 23)",
];
const expectedGreen = [
  "rgb(145, 255, 106)",
  "rgb(162, 255, 132)",
  "rgb(179, 255, 154)",
  "rgb(194, 255, 175)",
  "rgb(209, 254, 195)",
  "rgb(223, 253, 214)",
  "rgb(237, 252, 232)",
  "rgb(250, 250, 250)",
];
const expectedBackgrounds = [
  "rgb(250, 250, 250)",
  "rgb(255, 255, 255)",
];
const expectedSyntax = [
  "rgb(107, 63, 212)",
  "rgb(0, 94, 168)",
  "rgb(162, 47, 93)",
  "rgb(188, 167, 255)",
  "rgb(121, 200, 255)",
  "rgb(255, 158, 184)",
];

await access(executablePath);
const browser = await chromium.launch({ executablePath, headless: true });

try {
  for (const viewport of [
    { name: "desktop", width: 1280, height: 800 },
    { name: "tablet", width: 960, height: 800 },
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
      const style = (selector) => {
        const element = document.querySelector(selector);
        if (!element) return null;
        const computed = getComputedStyle(element);
        return {
          background: computed.backgroundColor,
          fontFamily: computed.fontFamily,
          fontSize: computed.fontSize,
          fontWeight: computed.fontWeight,
          letterSpacing: computed.letterSpacing,
          lineHeight: computed.lineHeight,
        };
      };
      const backgrounds = (selector) => [...document.querySelectorAll(selector)].map(
        (element) => getComputedStyle(element).backgroundColor,
      );
      const rect = (selector) => {
        const element = document.querySelector(selector);
        if (!element) return null;
        const bounds = element.getBoundingClientRect();
        return {
          x: Math.round(bounds.x * 100) / 100,
          width: Math.round(bounds.width * 100) / 100,
        };
      };
      const overflowing = [...document.querySelectorAll("body *")]
        .map((element) => {
          const bounds = element.getBoundingClientRect();
          return {
            className: typeof element.className === "string" ? element.className : "",
            left: bounds.left,
            right: bounds.right,
          };
        })
        .filter(({ left, right }) => left < -0.5 || right > innerWidth + 0.5)
        .slice(0, 10);

      return {
        activeNavigation: document.querySelector(".sidebar-link-active")?.textContent?.trim() ?? null,
        bodyBackground: style("body")?.background,
        canonical: document.head.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null,
        h1: style("h1"),
        primary: backgrounds(".primary-color-grid .color-swatch"),
        primaryValueFonts: [...document.querySelectorAll(".primary-color-value")].map(
          (element) => getComputedStyle(element).fontFamily,
        ),
        neutral: backgrounds(".color-scale-row:nth-child(1) .color-swatch-scale"),
        green: backgrounds(".color-scale-row:nth-child(2) .color-swatch-scale"),
        ratioColors: backgrounds(".color-ratio-neutral-scale > span, .color-ratio-green"),
        ratioGeometry: (() => {
          const scale = document.querySelector(".color-ratio-scale")?.getBoundingClientRect();
          const neutral = document.querySelector(".color-ratio-neutral-scale")?.getBoundingClientRect();
          const green = document.querySelector(".color-ratio-green")?.getBoundingClientRect();
          return scale && neutral && green
            ? { scaleWidth: scale.width, neutralWidth: neutral.width, greenWidth: green.width }
            : null;
        })(),
        backgrounds: backgrounds(".background-color-grid .color-swatch"),
        syntax: backgrounds(".syntax-color-grid .color-swatch"),
        primaryGrid: rect(".primary-color-grid"),
        backgroundGrid: rect(".background-color-grid"),
        syntaxGrid: rect(".syntax-color-grid"),
        scaleUsageGrid: rect(".scale-usage-grid"),
        semanticGrid: rect(".semantic-color-grid"),
        scaleGuideCards: document.querySelectorAll(".scale-guide-card").length,
        scaleGuideRoles: document.querySelectorAll(".scale-guide-roles > div").length,
        neutralGuideRamp: backgrounds(".scale-guide-card-neutral .scale-guide-ramp > span"),
        greenGuideRamp: backgrounds(".scale-guide-card-green .scale-guide-ramp > span"),
        scaleGuideFonts: {
          eyebrow: style(".scale-guide-header .text-label-14")?.fontFamily,
          role: style(".scale-guide-roles dt")?.fontFamily,
          range: style(".scale-guide-roles dd")?.fontFamily,
        },
        scaleGuideTitlesText: [...document.querySelectorAll(".scale-guide-card h3")].map((element) => element.textContent?.trim()),
        scaleGuideRoleText: [...document.querySelectorAll(".scale-guide-roles dt")].map((element) => element.textContent?.trim()),
        usingScalesCopy: document.querySelector("#using-the-scales")?.closest(".guideline-copy")?.querySelector(".section-copy")?.textContent?.trim() ?? null,
        semanticIconCount: document.querySelectorAll(".semantic-color-label .icon").length,
        semanticLabelFonts: [...document.querySelectorAll(".semantic-color-label p")].map(
          (label) => getComputedStyle(label).fontFamily,
        ),
        semanticLabelAlignment: [...document.querySelectorAll(".semantic-color-label")].map((label) => {
          const text = label.querySelector("p")?.getBoundingClientRect();
          const icon = label.querySelector(".icon")?.getBoundingClientRect();
          return text && icon ? Math.abs(text.top - icon.top) : null;
        }),
        headingAnchorIconCount: document.querySelectorAll(".heading-link .heading-link-icon .icon").length,
        previousHref: document.querySelector(".pagination-previous")?.getAttribute("href") ?? null,
        nextLabel: document.querySelector(".pagination-next .pagination-title")?.textContent?.trim() ?? null,
        nextDisabled: document.querySelector(".pagination-next")?.getAttribute("aria-disabled") ?? null,
        tokenButtonText: document.querySelector(".pagination-action button")?.textContent?.trim() ?? null,
        structuredDataCount: document.querySelectorAll('script[type="application/ld+json"]').length,
        tokens: {
          black: getComputedStyle(document.documentElement).getPropertyValue("--wowen-black").trim(),
          neutral900: getComputedStyle(document.documentElement).getPropertyValue("--wowen-neutral-900").trim(),
          green300: getComputedStyle(document.documentElement).getPropertyValue("--wowen-green-300").trim(),
          green200: getComputedStyle(document.documentElement).getPropertyValue("--wowen-green-200").trim(),
        },
        documentWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        overflowing,
      };
    });

    if (result.documentWidth !== result.scrollWidth || result.overflowing.length > 0) {
      throw new Error(`${viewport.name}: horizontal overflow: ${JSON.stringify(result.overflowing)}`);
    }
    if (JSON.stringify(result.primary) !== JSON.stringify(expectedPrimary)) {
      throw new Error(`${viewport.name}: primary colors differ: ${JSON.stringify(result.primary)}`);
    }
    if (JSON.stringify(result.neutral) !== JSON.stringify(expectedNeutral)) {
      throw new Error(`${viewport.name}: neutral scale differs: ${JSON.stringify(result.neutral)}`);
    }
    if (JSON.stringify(result.green) !== JSON.stringify(expectedGreen)) {
      throw new Error(`${viewport.name}: green scale differs: ${JSON.stringify(result.green)}`);
    }
    if (JSON.stringify(result.ratioColors) !== JSON.stringify([...expectedNeutral, expectedGreen[0]])) {
      throw new Error(`${viewport.name}: neutral-to-green ratio scale differs: ${JSON.stringify(result.ratioColors)}`);
    }
    if (
      !result.ratioGeometry ||
      Math.abs(result.ratioGeometry.neutralWidth / result.ratioGeometry.scaleWidth - 0.95) > 0.002 ||
      Math.abs(result.ratioGeometry.greenWidth / result.ratioGeometry.scaleWidth - 0.05) > 0.002
    ) {
      throw new Error(`${viewport.name}: neutral-to-green ratio must remain 95/5: ${JSON.stringify(result.ratioGeometry)}`);
    }
    if (JSON.stringify(result.backgrounds) !== JSON.stringify(expectedBackgrounds)) {
      throw new Error(`${viewport.name}: approved backgrounds differ: ${JSON.stringify(result.backgrounds)}`);
    }
    if (JSON.stringify(result.syntax) !== JSON.stringify(expectedSyntax)) {
      throw new Error(`${viewport.name}: syntax colors differ: ${JSON.stringify(result.syntax)}`);
    }
    if (viewport.name === "desktop") {
    }
    if (viewport.name === "mobile") {
    }

    for (const theme of ["light", "dark"]) {
      await page.evaluate((activeTheme) => localStorage.setItem("wowen-theme", activeTheme), theme);
      await page.reload({ waitUntil: "networkidle" });
      await page.waitForFunction((activeTheme) => document.documentElement.dataset.theme === activeTheme, theme);

      const contrast = await page.evaluate(() => {
        const colors = (selector) => [...document.querySelectorAll(selector)].map(
          (element) => getComputedStyle(element).color,
        );

        return {
          primaryNames: colors(".primary-color-grid .primary-color-name"),
          syntaxNames: colors(".syntax-color-grid .primary-color-name"),
          semanticTitles: colors(".semantic-color-grid > .semantic-color > strong"),
          semanticCopy: colors(".semantic-color-grid > .semantic-color > span"),
          scaleGuideTitles: colors(".scale-guide-card h3"),
          scaleGuideCopy: colors(".scale-guide-card p"),
          scaleGuideRoleLabels: colors(".scale-guide-roles dt"),
          scaleGuideRanges: colors(".scale-guide-roles dd"),
          themeActiveShadow: getComputedStyle(document.querySelector(".theme-input:checked + .theme-label")).boxShadow,
        };
      });

      const expectedPrimaryNames = [
        "rgb(255, 255, 255)",
        "rgb(23, 23, 23)",
        "rgb(23, 23, 23)",
        "rgb(23, 23, 23)",
        "rgb(23, 23, 23)",
      ];
      const expectedSyntaxNames = [
        "rgb(255, 255, 255)",
        "rgb(255, 255, 255)",
        "rgb(255, 255, 255)",
        "rgb(23, 23, 23)",
        "rgb(23, 23, 23)",
        "rgb(23, 23, 23)",
      ];
      const expectedSemanticTitles = [
        "rgb(23, 23, 23)",
        "rgb(23, 23, 23)",
        "rgb(255, 255, 255)",
        "rgb(23, 23, 23)",
      ];
      const expectedSemanticCopy = [
        "rgb(82, 82, 82)",
        "rgb(82, 82, 82)",
        "rgb(214, 214, 214)",
        "rgb(82, 82, 82)",
      ];

      if (JSON.stringify(contrast.primaryNames) !== JSON.stringify(expectedPrimaryNames)) {
        throw new Error(`${viewport.name}/${theme}: primary swatch contrast failed: ${JSON.stringify(contrast.primaryNames)}`);
      }
      if (JSON.stringify(contrast.syntaxNames) !== JSON.stringify(expectedSyntaxNames)) {
        throw new Error(`${viewport.name}/${theme}: syntax swatch contrast failed: ${JSON.stringify(contrast.syntaxNames)}`);
      }
      if (JSON.stringify(contrast.semanticTitles) !== JSON.stringify(expectedSemanticTitles)) {
        throw new Error(`${viewport.name}/${theme}: semantic title contrast failed: ${JSON.stringify(contrast.semanticTitles)}`);
      }
      if (JSON.stringify(contrast.semanticCopy) !== JSON.stringify(expectedSemanticCopy)) {
        throw new Error(`${viewport.name}/${theme}: semantic copy contrast failed: ${JSON.stringify(contrast.semanticCopy)}`);
      }
      const hasMultipleThemeShadows = /\)\s*,\s*(?:rgb|rgba|hsl|hsla)\(/.test(contrast.themeActiveShadow);
      if (!contrast.themeActiveShadow.includes("inset") || hasMultipleThemeShadows) {
        throw new Error(`${viewport.name}/${theme}: active theme control shadow must stay inside its 32px control: ${contrast.themeActiveShadow}`);
      }
      const primaryText = theme === "light" ? "rgb(23, 23, 23)" : "rgb(255, 255, 255)";
      const secondaryText = theme === "light" ? "rgb(82, 82, 82)" : "rgb(214, 214, 214)";
      if (
        contrast.scaleGuideTitles.some((color) => color !== primaryText) ||
        contrast.scaleGuideCopy.some((color) => color !== secondaryText) ||
        contrast.scaleGuideRoleLabels.some((color) => color !== primaryText) ||
        contrast.scaleGuideRanges.some((color) => color !== secondaryText)
      ) {
        throw new Error(`${viewport.name}/${theme}: scale guide typography contrast failed: ${JSON.stringify(contrast)}`);
      }
      if (viewport.name === "desktop" && theme === "dark") {
      }
    }

    if (result.bodyBackground !== "rgb(250, 250, 250)") {
      throw new Error(`${viewport.name}: canvas differs from Geist: ${result.bodyBackground}`);
    }
    if (result.tokens.black !== "#171717" || result.tokens.neutral900 !== "#171717") {
      throw new Error(`${viewport.name}: WOWEN black tokens differ from the approved palette: ${JSON.stringify(result.tokens)}`);
    }
    if (result.tokens.green300 !== "#d1fec3" || result.tokens.green200 !== "#dffdd6") {
      throw new Error(`${viewport.name}: supplied green tokens differ: ${JSON.stringify(result.tokens)}`);
    }
    if (result.primaryValueFonts.some((font) => !font.startsWith('"Geist Mono"'))) {
      throw new Error(`${viewport.name}: primary hex values must use Geist Mono: ${JSON.stringify(result.primaryValueFonts)}`);
    }
    if (result.canonical !== `${siteUrl}/colors/` || result.structuredDataCount !== 1) {
      throw new Error(`${viewport.name}: color-page metadata is incomplete`);
    }

    if (viewport.name === "desktop") {
      if (result.activeNavigation !== "Colors") {
        throw new Error(`desktop: Colors must be the active navigation item, received ${result.activeNavigation}`);
      }
      if (
        result.h1?.fontSize !== "40px" ||
        result.h1?.fontWeight !== "600" ||
        result.h1?.lineHeight !== "48px" ||
        result.h1?.letterSpacing !== "normal"
      ) {
        throw new Error(`desktop: heading typography differs from Geist: ${JSON.stringify(result.h1)}`);
      }

      for (const [label, measured] of [
        ["primary colors", result.primaryGrid],
        ["backgrounds", result.backgroundGrid],
        ["syntax colors", result.syntaxGrid],
        ["scale usage", result.scaleUsageGrid],
        ["semantic examples", result.semanticGrid],
      ]) {
        if (measured?.x !== 338 || measured?.width !== 864) {
          throw new Error(`desktop: ${label} must align to the 48px content grid, received ${JSON.stringify(measured)}`);
        }
      }
      if (
        result.scaleGuideCards !== 2 ||
        result.scaleGuideRoles !== 8 ||
        JSON.stringify(result.neutralGuideRamp) !== JSON.stringify(expectedNeutral) ||
        JSON.stringify(result.greenGuideRamp) !== JSON.stringify([...expectedGreen].reverse())
      ) {
        throw new Error(`desktop: Using the scales must contain two concise, complete scale guides: ${JSON.stringify(result)}`);
      }
      if (
        !result.scaleGuideFonts.eyebrow?.startsWith("Geist,") ||
        !result.scaleGuideFonts.role?.startsWith("Geist,") ||
        !result.scaleGuideFonts.range?.startsWith('"Geist Mono"') ||
        JSON.stringify(result.scaleGuideTitlesText) !== JSON.stringify(["Structure", "Emphasis"]) ||
        JSON.stringify(result.scaleGuideRoleText) !== JSON.stringify([
          "Surfaces", "Borders", "Secondary text", "Primary text", "Subtle", "Highlight", "Active", "Signature",
        ]) ||
        result.usingScalesCopy !== "Neutral builds the interface. Green marks the moment that matters."
      ) {
        throw new Error(`desktop: scale guide typography or copy is inconsistent: ${JSON.stringify(result)}`);
      }
      if (result.semanticIconCount !== 4) {
        throw new Error(`desktop: every semantic example must use a Geist icon, received ${result.semanticIconCount}`);
      }
      if (result.semanticLabelFonts.some((font) => !font.startsWith("Geist,"))) {
        throw new Error(`desktop: semantic labels must use Geist Sans: ${JSON.stringify(result.semanticLabelFonts)}`);
      }
      if (result.semanticLabelAlignment.some((offset) => offset === null || offset > 1)) {
        throw new Error(`desktop: semantic icons are not aligned with their labels: ${JSON.stringify(result.semanticLabelAlignment)}`);
      }
      if (result.headingAnchorIconCount !== 7) {
        throw new Error(`desktop: every Colors section heading must expose a Geist anchor icon, received ${result.headingAnchorIconCount}`);
      }

      const firstHeadingLink = page.locator(".heading-link").first();
      await firstHeadingLink.focus();
      await page.waitForFunction(
        () => {
          const icon = document.querySelector(".heading-link:focus .heading-link-icon");
          return icon ? getComputedStyle(icon).opacity === "1" : false;
        },
      );
      const headingLinkState = await firstHeadingLink.evaluate((element) => ({
        boxShadow: getComputedStyle(element).boxShadow,
        textDecoration: getComputedStyle(element).textDecorationLine,
        iconOpacity: getComputedStyle(element.querySelector(".heading-link-icon")).opacity,
      }));
      if (
        headingLinkState.boxShadow !== "none" ||
        headingLinkState.textDecoration !== "none" ||
        headingLinkState.iconOpacity !== "1"
      ) {
        throw new Error(`desktop: heading anchor styling differs from Geist: ${JSON.stringify(headingLinkState)}`);
      }

      const semanticHeadingLink = page.locator("#semantic-examples");
      await semanticHeadingLink.click();
      await page.waitForFunction(() => document.querySelector("#semantic-examples")?.getAttribute("data-copied") === "true");
      const copiedHeadingLink = await page.evaluate(() => navigator.clipboard.readText());
      if (
        copiedHeadingLink !== `${new URL(baseUrl).origin}/colors/#semantic-examples` ||
        new URL(page.url()).hash !== "#semantic-examples"
      ) {
        throw new Error(`desktop: section heading did not copy its canonical anchor: ${copiedHeadingLink}`);
      }
      if (
        result.previousHref !== "/logotypes/" ||
        result.nextLabel !== "Typography" ||
        result.nextDisabled !== null ||
        result.tokenButtonText !== "Copy color tokens"
      ) {
        throw new Error(`desktop: pagination is incomplete: ${JSON.stringify(result)}`);
      }

      const neutralTooltipSwatch = page.locator(".color-scale-row:nth-child(1) .color-swatch-scale").nth(2);
      await neutralTooltipSwatch.hover();
      await page.waitForFunction(() => (
        getComputedStyle(document.querySelector(".color-scale-row:nth-child(1) .color-swatch-scale:nth-child(3) [role=tooltip]")).opacity === "1"
      ));
      const hoverTooltip = await neutralTooltipSwatch.evaluate((element) => {
        const tooltip = element.querySelector("[role=tooltip]");
        const style = tooltip ? getComputedStyle(tooltip) : null;
        return {
          title: element.getAttribute("title"),
          description: element.getAttribute("aria-describedby"),
          tooltipId: tooltip?.id,
          text: tooltip?.textContent?.trim(),
          opacity: style?.opacity,
          color: style?.color,
          fill: style?.webkitTextFillColor,
        };
      });
      if (
        hoverTooltip.title !== null || hoverTooltip.description !== hoverTooltip.tooltipId ||
        hoverTooltip.text !== "N100 — #F5F5F5" || hoverTooltip.opacity !== "1" ||
        hoverTooltip.color !== "rgb(255, 255, 255)" || hoverTooltip.fill !== "rgb(255, 255, 255)"
      ) {
        throw new Error(`desktop: custom color tooltip is not visible or accessible: ${JSON.stringify(hoverTooltip)}`);
      }
      await page.mouse.move(0, 0);
      await neutralTooltipSwatch.focus();
      if (await neutralTooltipSwatch.locator("[role=tooltip]").evaluate((element) => getComputedStyle(element).opacity) !== "1") {
        throw new Error("desktop: custom color tooltip is not visible on keyboard focus");
      }

      const firstNeutral = page.locator(".color-scale-row:nth-child(1) .color-swatch-scale").first();
      await firstNeutral.click();
      await page.waitForFunction(() => (
        document.querySelector(".color-scale-row:nth-child(1) .color-swatch-scale")?.getAttribute("data-copied") === "true"
      ));
      if (await firstNeutral.getAttribute("data-copied") !== "true") {
        throw new Error("desktop: click-to-copy state was not set");
      }
      if (await page.evaluate(() => navigator.clipboard.readText()) !== "#FFFFFF") {
        throw new Error("desktop: click did not copy the exact N000 value");
      }

      const firstGreen = page.locator(".color-scale-row:nth-child(2) .color-swatch-scale").first();
      await firstGreen.dispatchEvent("contextmenu");
      await page.waitForFunction(() => (
        document.querySelector(".color-scale-row:nth-child(2) .color-swatch-scale")?.getAttribute("data-copied") === "true"
      ));
      if (await page.evaluate(() => navigator.clipboard.readText()) !== "#91FF6A") {
        throw new Error("desktop: right click did not copy the exact G700 value");
      }

      const tokenButton = page.locator(".pagination-action button");
      await tokenButton.click();
      await page.waitForFunction(() => (
        document.querySelector(".pagination-action button")?.getAttribute("data-copied") === "true"
      ));
      const copiedTokens = await page.evaluate(() => navigator.clipboard.readText());
      if (!copiedTokens.includes("--wowen-black: #171717;") || !copiedTokens.includes("--wowen-green-700: #91ff6a;")) {
        throw new Error("desktop: Copy color tokens did not return the live CSS token set");
      }

    }

    await context.close();
    console.log(`${viewport.name}: colors verified`);
  }
} finally {
  await browser.close();
}
