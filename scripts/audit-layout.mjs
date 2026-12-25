import { access, readFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { siteUrl } from "../lib/site.ts";

const baseUrl = process.argv[2] ?? "http://127.0.0.1:3100/logotypes/";
const defaultChrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const executablePath = process.env.WOWEN_CHROME_PATH ?? defaultChrome;

const paginationSource = await readFile(new URL("../components/page-pagination.tsx", import.meta.url), "utf8");
const componentCss = (await Promise.all(["shell", "content", "foundations", "dialogs"].map((file) => readFile(new URL(`../app/styles/${file}.css`, import.meta.url), "utf8")))).join("\n");
const colorFooterSource = await readFile(new URL("../components/color-page-footer.tsx", import.meta.url), "utf8");
const docsShellSource = await readFile(new URL("../components/docs-shell.tsx", import.meta.url), "utf8");
const searchDialogSource = await readFile(new URL("../components/search-dialog.tsx", import.meta.url), "utf8");
const copyFeedbackSource = await readFile(new URL("../components/use-copy-feedback.ts", import.meta.url), "utf8");
const codeSnippetSource = await readFile(new URL("../components/code-snippet.tsx", import.meta.url), "utf8");
const paginationConsumerSources = await Promise.all([
  "avatar-page.tsx",
  "badge-page.tsx",
  "banner-page.tsx",
  "breadcrumbs-page.tsx",
  "button-page.tsx",
  "calendar-page.tsx",
  "email-signature-page.tsx",
  "icons-page.tsx",
  "imagery-page.tsx",
  "inputs-page.tsx",
  "loading-dots-page.tsx",
  "repository-graphics-page.tsx",
  "radius-and-materials-page.tsx",
  "slogans-page.tsx",
  "social-media-page.tsx",
  "spacing-and-grid-page.tsx",
  "typography-page.tsx",
].map((file) => readFile(new URL(`../components/${file}`, import.meta.url), "utf8")));

if (
  !paginationSource.includes("action?: ReactNode") ||
  !paginationSource.includes('className="pagination-action"') ||
  !componentCss.includes(".pagination-action") ||
  !colorFooterSource.includes("action={<CopyColorTokens />}")
) {
  throw new Error("Page pagination must support the explicit Copy color tokens action");
}
if (paginationConsumerSources.some((source) => source.includes("pagination-library-count"))) {
  throw new Error("Page pagination must not contain unsolicited metadata labels");
}

const codeCopyRule = componentCss.match(/\.code-copy-button\s*\{([\s\S]*?)\}/)?.[1] ?? "";
if (codeCopyRule.includes("transition:")) {
  throw new Error("Copy controls must confirm immediately without a CSS transition");
}
if (
  !docsShellSource.includes('from "next/link"') ||
  docsShellSource.includes("window.location.assign") ||
  !paginationSource.includes('from "next/link"') ||
  !docsShellSource.includes("prefetch={false}") ||
  !searchDialogSource.includes("prefetch={false}")
) {
  throw new Error("Internal navigation must use Next Link without prefetching the full sidebar or search index");
}
if (
  !codeSnippetSource.includes("useCopyFeedback()") ||
  copyFeedbackSource.indexOf("setCopied(true)") > copyFeedbackSource.indexOf("await writeToClipboard(value)")
) {
  throw new Error("Code copy feedback must render before the clipboard promise resolves");
}

await access(executablePath);

const browser = await chromium.launch({ executablePath, headless: true });

try {
  for (const viewport of [
    { name: "desktop", width: 1280, height: 720 },
    { name: "compact-desktop", width: 1200, height: 800 },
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
      const rect = (selector) => {
        const element = document.querySelector(selector);
        if (!element) return null;
        const bounds = element.getBoundingClientRect();
        return {
          x: Math.round(bounds.x * 100) / 100,
          y: Math.round(bounds.y * 100) / 100,
          width: Math.round(bounds.width * 100) / 100,
          height: Math.round(bounds.height * 100) / 100,
        };
      };

      const style = (selector) => {
        const element = document.querySelector(selector);
        if (!element) return null;
        const computed = getComputedStyle(element);
        return {
          background: computed.backgroundColor,
          color: computed.color,
          fontFamily: computed.fontFamily,
          fontSize: computed.fontSize,
          fontWeight: computed.fontWeight,
          lineHeight: computed.lineHeight,
          letterSpacing: computed.letterSpacing,
          borderRadius: computed.borderRadius,
          filter: computed.filter,
        };
      };

      const textRect = (selector) => {
        const element = document.querySelector(selector);
        const textNode = [...(element?.childNodes ?? [])].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
        if (!textNode) return null;
        const range = document.createRange();
        range.selectNodeContents(textNode);
        const bounds = range.getBoundingClientRect();
        return {
          x: Math.round(bounds.x * 100) / 100,
          y: Math.round(bounds.y * 100) / 100,
          width: Math.round(bounds.width * 100) / 100,
          height: Math.round(bounds.height * 100) / 100,
        };
      };

      const overflow = [...document.querySelectorAll("body *")]
        .filter((element) => !element.closest(".code-snippet pre"))
        .map((element) => {
          const bounds = element.getBoundingClientRect();
          return {
            element: element.tagName.toLowerCase(),
            className: typeof element.className === "string" ? element.className : "",
            left: Math.round(bounds.left * 100) / 100,
            right: Math.round(bounds.right * 100) / 100,
          };
        })
        .filter(({ left, right }) => left < -0.5 || right > window.innerWidth + 0.5)
        .slice(0, 20);

      return {
        viewport: { width: innerWidth, height: innerHeight },
        document: {
          clientWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
        },
        html: style("html"),
        body: style("body"),
        canvas: style(".page-canvas"),
        header: rect("header"),
        headerSurface: style(".topbar-inner"),
        brandIcon: rect(".brand-link img"),
        brandIconSource: document.querySelector(".brand-link img")?.getAttribute("src") ?? null,
        brandIconStyle: style(".brand-link img"),
        brandTitle: document.querySelector(".brand-name")?.textContent?.trim() ?? null,
        brandName: { rect: rect(".brand-name"), style: style(".brand-name") },
        sidebar: rect("aside"),
        activeNavigation: { rect: rect(".sidebar-link-active"), style: style(".sidebar-link-active") },
        content: rect("main"),
        contentStyle: style("main"),
        introCellStyle: style(".doc-intro"),
        h1: { rect: rect("h1"), style: style("h1") },
        h2: { rect: rect("h2"), style: style("h2") },
        intro: { rect: rect(".page-intro-copy"), style: style(".page-intro-copy") },
        introText: document.querySelector(".page-intro-copy")?.textContent?.trim() ?? null,
        firstPanel: rect(".logo-panel"),
        secondaryPanel: rect(".asset-section-split .logo-panel"),
        logoHeadings: [...document.querySelectorAll(".section-heading-title")].map((heading) => heading.textContent?.trim()),
        sidebarLabels: [...document.querySelectorAll(".sidebar-list > li")].map((item) => item.querySelector("a, span span")?.textContent?.trim()),
        sidebarGroups: [...document.querySelectorAll(".sidebar-group")].map((group) => ({
          heading: group.querySelector(".sidebar-heading")?.textContent?.trim() ?? null,
          labels: [...group.querySelectorAll(".sidebar-list > li")].map((item) => item.querySelector("a, span span")?.textContent?.trim()),
        })),
        logoArtwork: [...document.querySelectorAll(".logo-artwork")].map((artwork) => ({
          width: Math.round(artwork.getBoundingClientRect().width * 100) / 100,
          source: artwork.getAttribute("src"),
          filter: getComputedStyle(artwork).filter,
        })),
        darkPanel: style(".logo-panel-dark"),
        darkPanelSources: [...document.querySelectorAll(".logo-panel-dark .logo-artwork")].map((artwork) => artwork.getAttribute("src")),
        additionalLogoSources: ["wowen-tech-logo", "legacy-logo"].flatMap((id) => [...document.getElementById(id).closest("section").querySelectorAll(".logo-artwork")]).map((artwork) => artwork.getAttribute("src")),
        additionalLogoDownloads: ["wowen-tech-logo", "legacy-logo"].flatMap((id) => [...document.getElementById(id).closest("section").querySelectorAll(".panel-download")]).map((link) => link.getAttribute("href")),
        panelDownloadCount: document.querySelectorAll(".panel-download").length,
        panelDownloadHrefs: [...document.querySelectorAll(".panel-download")].map((link) => link.getAttribute("href")),
        panelDownloadsHaveFilename: [...document.querySelectorAll(".panel-download")].every((link) => link.hasAttribute("download")),
        downloadButtonCount: document.querySelectorAll(".download-row .pill").length,
        downloadButtonText: document.querySelector(".download-row .pill")?.textContent?.trim() ?? null,
        downloadButtonHref: document.querySelector(".download-row .pill")?.getAttribute("href") ?? null,
        codeSnippetCount: document.querySelectorAll(".code-snippet").length,
        codeCopyButtonCount: document.querySelectorAll(".code-copy-button").length,
        codeBlockStyle: style(".code-snippet"),
        codeTextStyle: style(".code-snippet code"),
        codeTagStyle: style(".code-snippet .syntax-tag"),
        codeAttributeStyle: style(".code-snippet .syntax-attribute"),
        codeStringStyle: style(".code-snippet .syntax-string"),
        codePunctuationStyle: style(".code-snippet .syntax-punctuation"),
        codeControlStyle: style(".code-copy-button"),
        visualGridRects: [...document.querySelectorAll(".logo-panel, .code-snippet, .favicon-grid, .favicon-platform-files")].map((element) => {
          const bounds = element.getBoundingClientRect();
          return {
            className: element.className,
            x: Math.round(bounds.x * 100) / 100,
            right: Math.round(bounds.right * 100) / 100,
            width: Math.round(bounds.width * 100) / 100,
          };
        }),
        faviconPreviewSources: [...document.querySelectorAll(".favicon-asset img")].map((image) => image.getAttribute("src")),
        faviconDownloadHrefs: [...document.querySelectorAll(".favicon-asset")].map((link) => link.getAttribute("href")),
        faviconPlatformFileHrefs: [...document.querySelectorAll(".favicon-file-row")].map((link) => link.getAttribute("href")),
        faviconPlatformHeading: textRect(".favicon-platform-files h3"),
        firstFaviconFileName: rect(".favicon-platform-files .favicon-file-name"),
        faviconDownloadsHaveFilename: [...document.querySelectorAll(".favicon-asset, .favicon-file-row")].every((link) => link.hasAttribute("download")),
        faviconHeadLinks: [...document.head.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]')].map((link) => ({
          rel: link.getAttribute("rel"),
          href: link.getAttribute("href"),
          sizes: link.getAttribute("sizes"),
          type: link.getAttribute("type"),
        })),
        canonicalHref: document.head.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null,
        structuredDataCount: document.querySelectorAll('script[type="application/ld+json"]').length,
        skipLinkTarget: document.querySelector(".skip-link")?.getAttribute("href") ?? null,
        wowenBlack: getComputedStyle(document.documentElement).getPropertyValue("--wowen-black").trim(),
        wowenNeutral900: getComputedStyle(document.documentElement).getPropertyValue("--wowen-neutral-900").trim(),
        downloadButton: { rect: rect(".download-row .pill"), style: style(".download-row .pill") },
        downloadButtonAlignment: (() => {
          const button = document.querySelector(".download-row .pill")?.getBoundingClientRect();
          const icon = document.querySelector(".download-row .pill .icon")?.getBoundingClientRect();
          const label = textRect(".download-row .pill");
          return button && icon && label ? {
            buttonCenter: Math.round((button.y + button.height / 2) * 100) / 100,
            iconCenter: Math.round((icon.y + icon.height / 2) * 100) / 100,
            labelCenter: Math.round((label.y + label.height / 2) * 100) / 100,
            gap: Math.round((label.x - (icon.x + icon.width)) * 100) / 100,
          } : null;
        })(),
        paginationPrevious: {
          label: document.querySelector(".pagination-previous .pagination-title > span:not(.icon)")?.textContent?.trim() ?? null,
          href: document.querySelector(".pagination-previous")?.getAttribute("href") ?? null,
        },
        paginationEyebrowStyle: style(".pagination-link > .text-label-12"),
        paginationNext: {
          label: document.querySelector(".pagination-next .pagination-title > span:not(.icon)")?.textContent?.trim() ?? null,
          href: document.querySelector(".pagination-next")?.getAttribute("href") ?? null,
        },
        eagerImagesLoaded: [...document.images]
          .filter((image) => image.loading !== "lazy")
          .every((image) => image.complete && image.naturalWidth > 0),
        lazyImagesHaveSources: [...document.images]
          .filter((image) => image.loading === "lazy")
          .every((image) => Boolean(image.getAttribute("src"))),
        overflow,
      };
    });

    if (result.document.scrollWidth !== result.document.clientWidth || result.overflow.length > 0) {
      throw new Error(`${viewport.name}: horizontal overflow detected: ${JSON.stringify(result.overflow)}`);
    }
    if (!result.eagerImagesLoaded || !result.lazyImagesHaveSources) {
      throw new Error(`${viewport.name}: eager images must load and deferred images must retain valid sources`);
    }

    if (viewport.name === "desktop") {

      await page.evaluate(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
        const sidebarNav = document.querySelector(".sidebar-nav");
        if (sidebarNav) sidebarNav.scrollTop = 0;
      });
      await page.mouse.move(
        result.content.x + result.content.width / 2,
        Math.min(viewport.height - 1, result.content.y + viewport.height / 2),
      );
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(100);

      const contentScroll = await page.evaluate(() => {
        const sidebar = document.querySelector(".sidebar")?.getBoundingClientRect();
        const sidebarNav = document.querySelector(".sidebar-nav");
        return {
          windowScrollY: Math.round(window.scrollY),
          sidebarTop: sidebar ? Math.round(sidebar.top) : null,
          sidebarScrollTop: sidebarNav ? Math.round(sidebarNav.scrollTop) : null,
        };
      });
      if (
        contentScroll.windowScrollY === 0 ||
        contentScroll.sidebarTop !== 65 ||
        contentScroll.sidebarScrollTop !== 0
      ) {
        throw new Error(`desktop: content must scroll while the sidebar remains fixed: ${JSON.stringify(contentScroll)}`);
      }

      await page.evaluate(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
        const sidebarNav = document.querySelector(".sidebar-nav");
        if (sidebarNav) sidebarNav.scrollTop = 0;
      });
      await page.mouse.move(
        result.sidebar.x + result.sidebar.width / 2,
        Math.min(viewport.height - 1, result.sidebar.y + result.sidebar.height / 2),
      );
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(100);

      const sidebarScroll = await page.evaluate(() => ({
        windowScrollY: Math.round(window.scrollY),
        sidebarScrollTop: Math.round(document.querySelector(".sidebar-nav")?.scrollTop ?? 0),
      }));
      if (sidebarScroll.windowScrollY !== 0 || sidebarScroll.sidebarScrollTop === 0) {
        throw new Error(`desktop: sidebar must scroll without moving the content: ${JSON.stringify(sidebarScroll)}`);
      }

      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    }

    if (viewport.name === "desktop") {
      const exact = [
        ["header width", result.header?.width, 1220],
        ["header height", result.header?.height, 65],
        ["sidebar width", result.sidebar?.width, 260],
        ["content width", result.content?.width, 960],
        ["brand icon x", result.brandIcon?.x, 54],
        ["brand icon width", result.brandIcon?.width, 41.81],
        ["brand icon height", result.brandIcon?.height, 27],
        ["brand name x", result.brandName.rect?.x, 111.81],
        ["h1 x", result.h1.rect?.x, 338],
        ["h1 y", result.h1.rect?.y, 112],
        ["active nav height", result.activeNavigation.rect?.height, 40],
        ["first panel height", result.firstPanel?.height, 280],
        ["secondary panel height", result.secondaryPanel?.height, 200],
        ["download button height", result.downloadButton.rect?.height, 32],
      ];
      for (const [label, actual, expected] of exact) {
        if (actual !== expected) {
          throw new Error(`desktop: ${label} expected ${expected}, received ${actual}`);
        }
      }

      const typography = {
        brandName: result.brandName.style,
        h1: result.h1.style,
        h2: result.h2.style,
        intro: result.intro.style,
      };
      const expectedTypography = {
        brandName: { fontSize: "16px", fontWeight: "600", lineHeight: "24px", letterSpacing: "normal" },
        h1: { fontSize: "40px", fontWeight: "600", lineHeight: "48px", letterSpacing: "normal" },
        h2: { fontSize: "24px", fontWeight: "600", lineHeight: "32px", letterSpacing: "normal" },
        intro: { fontSize: "20px", fontWeight: "400", lineHeight: "36px" },
      };
      for (const [name, expected] of Object.entries(expectedTypography)) {
        for (const [property, value] of Object.entries(expected)) {
          if (typography[name]?.[property] !== value) {
            throw new Error(`desktop: ${name}.${property} expected ${value}, received ${typography[name]?.[property]}`);
          }
        }
      }

      if (result.html?.background !== "rgb(250, 250, 250)") {
        throw new Error(`desktop: canvas expected rgb(250, 250, 250), received ${result.html?.background}`);
      }
      for (const [surface, background] of [
        ["body", result.body?.background],
        ["page canvas", result.canvas?.background],
        ["header", result.headerSurface?.background],
      ]) {
        if (background !== "rgb(250, 250, 250)") {
          throw new Error(`desktop: ${surface} must match the Geist canvas with no white top seam, received ${background}`);
        }
      }
      if (result.wowenBlack !== "#171717") {
        throw new Error(`desktop: --wowen-black expected #171717, received ${result.wowenBlack}`);
      }
      if (result.wowenNeutral900 !== "#171717") {
        throw new Error(`desktop: --wowen-neutral-900 expected #171717, received ${result.wowenNeutral900}`);
      }
      if (result.contentStyle?.background !== "rgba(0, 0, 0, 0)") {
        throw new Error(
          `desktop: content must remain transparent over the Geist #fafafa canvas, received ${result.contentStyle?.background}`,
        );
      }
      if (result.introCellStyle?.background !== "rgba(0, 0, 0, 0)") {
        throw new Error(
          `desktop: intro cell must remain transparent, received ${result.introCellStyle?.background}`,
        );
      }
      if (result.activeNavigation.style?.borderRadius !== "6px") {
        throw new Error(`desktop: active navigation radius expected 6px, received ${result.activeNavigation.style?.borderRadius}`);
      }
      if (result.brandTitle !== "WOWEN Brand") {
        throw new Error(`desktop: header title expected WOWEN Brand, received ${result.brandTitle}`);
      }
      if (result.brandIconSource !== "/downloads/wowen-w-icon.svg") {
        throw new Error(`desktop: header must use wowen-w-icon.svg, received ${result.brandIconSource}`);
      }
      if (result.brandIconStyle?.background !== "rgba(0, 0, 0, 0)") {
        throw new Error(`desktop: header mark must have no circular background, received ${result.brandIconStyle?.background}`);
      }
      if (
        result.paginationPrevious.label !== "Introduction" ||
        result.paginationPrevious.href !== "/introduction/"
      ) {
        throw new Error(`desktop: Logotypes previous pagination target is incorrect: ${JSON.stringify(result.paginationPrevious)}`);
      }
      if (
        result.paginationNext.label !== "Colors" ||
        result.paginationNext.href !== "/colors/"
      ) {
        throw new Error(`desktop: Logotypes next pagination target is incorrect: ${JSON.stringify(result.paginationNext)}`);
      }
      if (!result.paginationEyebrowStyle?.fontFamily.startsWith("Geist,")) {
        throw new Error(`desktop: pagination labels must use Geist Sans: ${JSON.stringify(result.paginationEyebrowStyle)}`);
      }
      const expectedBaseSidebarGroups = [
        {
          heading: "Foundations",
          labels: ["Introduction", "Logotypes", "Colors", "Typography", "Slogans", "Spacing and grid", "Radius and materials"],
        },
        { heading: "Graphics", labels: ["Icons", "Imagery"] },
        { heading: "Applications", labels: ["Email signature", "Avatar", "Social media", "Repository graphics"] },
      ];
      if (JSON.stringify(result.sidebarGroups.slice(0, 3)) !== JSON.stringify(expectedBaseSidebarGroups)) {
        throw new Error(`desktop: sidebar information architecture is incorrect: ${JSON.stringify(result.sidebarGroups)}`);
      }
      const componentsGroup = result.sidebarGroups[3];
      if (
        componentsGroup?.heading !== "Components" ||
        JSON.stringify(componentsGroup.labels) !== JSON.stringify(["Inputs", "Badge and pill", "Banner", "Breadcrumbs", "Button", "Calendar", "Loading dots"])
      ) {
        throw new Error(`desktop: only the reviewed components may be published: ${JSON.stringify(componentsGroup)}`);
      }
      const expectedLogoHeadings = [
        "Primary logo",
        "Wordmark + icon",
        "WOWEN icon",
        "WOWEN W icon",
        "Favicons",
        "WOWEN Tech logo",
        "Legacy logo",
        "Usage and misuse",
      ];
      if (JSON.stringify(result.logoHeadings) !== JSON.stringify(expectedLogoHeadings)) {
        throw new Error(`desktop: incorrect logo naming or order: ${JSON.stringify(result.logoHeadings)}`);
      }
      const expectedWhiteAssets = [
        "/downloads/wowen-logo-white.svg",
        "/downloads/wowen-icon-and-logo-white.svg",
        "/downloads/wowen-icon-white.svg",
        "/downloads/wowen-w-icon-white.svg",
      ];
      if (JSON.stringify(result.darkPanelSources) !== JSON.stringify(expectedWhiteAssets)) {
        throw new Error(`desktop: dark panels must render downloadable white SVG files: ${JSON.stringify(result.darkPanelSources)}`);
      }
      if (result.logoArtwork.some((artwork) => artwork.filter !== "none")) {
        throw new Error("desktop: logo panels must render real SVG colorways instead of CSS inversion");
      }
      if (result.darkPanel?.background !== "rgb(23, 23, 23)") {
        throw new Error(`desktop: dark logo panel expected #171717, received ${result.darkPanel?.background}`);
      }
      const expectedPanelDownloads = [
        "/downloads/wowen-logo.svg",
        "/downloads/wowen-logo-white.svg",
        "/downloads/wowen-icon-and-logo.svg",
        "/downloads/wowen-icon-and-logo-white.svg",
        "/downloads/wowen-icon.svg",
        "/downloads/wowen-icon-white.svg",
        "/downloads/wowen-w-icon.svg",
        "/downloads/wowen-w-icon-white.svg",
        "/downloads/wowen-logo-tech.svg",
        "/downloads/wowen-logo-legacy.svg",
      ];
      if (
        result.panelDownloadCount !== expectedPanelDownloads.length ||
        JSON.stringify(result.panelDownloadHrefs) !== JSON.stringify(expectedPanelDownloads) ||
        !result.panelDownloadsHaveFilename
      ) {
        throw new Error(
          `desktop: each logo colorway must have its own file download: ${JSON.stringify({
            count: result.panelDownloadCount,
            hrefs: result.panelDownloadHrefs,
            downloadAttributes: result.panelDownloadsHaveFilename,
          })}`,
        );
      }
      if (
        JSON.stringify(result.additionalLogoSources) !== JSON.stringify([
          "/downloads/wowen-logo-tech.svg",
          "/downloads/wowen-logo-legacy.svg",
        ]) ||
        JSON.stringify(result.additionalLogoDownloads) !== JSON.stringify([
          "/downloads/wowen-logo-tech.svg",
          "/downloads/wowen-logo-legacy.svg",
        ])
      ) {
        throw new Error(`desktop: additional WOWEN logo assets are incomplete: ${JSON.stringify({
          sources: result.additionalLogoSources,
          downloads: result.additionalLogoDownloads,
        })}`);
      }
      if (
        result.downloadButtonCount !== 1 ||
        result.downloadButtonText !== "Download WOWEN Assets" ||
        result.downloadButtonHref !== "/downloads/WOWEN-Brand-Assets.zip"
      ) {
        throw new Error(
          `desktop: expected one WOWEN asset bundle link, received ${JSON.stringify({
            count: result.downloadButtonCount,
            text: result.downloadButtonText,
            href: result.downloadButtonHref,
          })}`,
        );
      }
      if (
        result.downloadButtonAlignment?.iconCenter !== result.downloadButtonAlignment?.buttonCenter ||
        result.downloadButtonAlignment?.labelCenter !== result.downloadButtonAlignment?.buttonCenter ||
        result.downloadButtonAlignment?.gap !== 6
      ) {
        throw new Error(
          `desktop: shared download button icon and text must be centered with a 6px gap: ${JSON.stringify(result.downloadButtonAlignment)}`,
        );
      }
      if (
        !result.introText?.includes("supplied WOWEN logo files") ||
        !result.introText.includes("clearest contrast") ||
        !result.introText.includes("Never redraw, alter, typeset, crop, or recreate") ||
        !result.introText.includes("partnership or endorsement") ||
        !result.introText.includes("public /brand directory")
      ) {
        throw new Error(`desktop: concise intro copy must retain the complete logo guidance: ${JSON.stringify(result.introText)}`);
      }
      if (result.codeSnippetCount !== 7 || result.codeCopyButtonCount !== 7) {
        throw new Error(
          `desktop: expected seven copyable implementation snippets, received ${result.codeSnippetCount} snippets and ${result.codeCopyButtonCount} controls`,
        );
      }
      const expectedCodeStyles = [
        ["background", result.codeBlockStyle?.background, "rgb(255, 255, 255)"],
        ["foreground", result.codeTextStyle?.color, "rgb(23, 23, 23)"],
        ["font size", result.codeTextStyle?.fontSize, "12px"],
        ["line height", result.codeTextStyle?.lineHeight, "16px"],
        ["tag", result.codeTagStyle?.color, "rgb(107, 63, 212)"],
        ["attribute", result.codeAttributeStyle?.color, "rgb(0, 94, 168)"],
        ["attribute background", result.codeAttributeStyle?.background, "rgba(0, 0, 0, 0)"],
        ["string", result.codeStringStyle?.color, "rgb(162, 47, 93)"],
        ["string background", result.codeStringStyle?.background, "rgba(0, 0, 0, 0)"],
        ["punctuation", result.codePunctuationStyle?.color, "rgb(115, 115, 115)"],
        ["control background", result.codeControlStyle?.background, "rgb(250, 250, 250)"],
        ["control foreground", result.codeControlStyle?.color, "rgb(23, 23, 23)"],
      ];
      for (const [label, actual, expected] of expectedCodeStyles) {
        if (actual !== expected) {
          throw new Error(`desktop: WOWEN code ${label} expected ${expected}, received ${actual}`);
        }
      }
      const misalignedVisuals = result.visualGridRects.filter(({ x, right }) => x < 338 || right > 1202);
      if (misalignedVisuals.length > 0) {
        throw new Error(`desktop: Logotypes visual assets must remain inside the text grid: ${JSON.stringify(misalignedVisuals)}`);
      }
      const misalignedCodeBlocks = result.visualGridRects.filter(({ className, x, width }) => (
        String(className).includes("code-snippet") && (x !== 338 || width !== 864)
      ));
      if (misalignedCodeBlocks.length > 0) {
        throw new Error(`desktop: Logotypes code blocks must align exactly to the text grid: ${JSON.stringify(misalignedCodeBlocks)}`);
      }
      const expectedFaviconPreviews = [16, 32, 48, 64, 96, 128, 150, 180, 192, 256, 384, 512].map(
        (size) => `/downloads/favicons/favicon-${size}x${size}.png`,
      );
      const expectedFaviconPreviewSources = expectedFaviconPreviews.map(() => "/downloads/favicons/favicon.svg");
      if (JSON.stringify(result.faviconPreviewSources) !== JSON.stringify(expectedFaviconPreviewSources)) {
        throw new Error(`desktop: incorrect favicon preview sources: ${JSON.stringify(result.faviconPreviewSources)}`);
      }
      if (
        JSON.stringify(result.faviconDownloadHrefs) !== JSON.stringify(expectedFaviconPreviews) ||
        !result.faviconDownloadsHaveFilename
      ) {
        throw new Error(`desktop: every favicon preview must download its represented source file`);
      }
      const expectedPlatformFiles = [
        "favicon.svg",
        "favicon.ico",
        "apple-touch-icon.png",
        "android-chrome-192x192.png",
        "android-chrome-512x512.png",
        "mstile-150x150.png",
        "safari-pinned-tab.svg",
        "site.webmanifest",
        "browserconfig.xml",
      ].map((file) => `/downloads/favicons/${file}`);
      if (JSON.stringify(result.faviconPlatformFileHrefs) !== JSON.stringify(expectedPlatformFiles)) {
        throw new Error(`desktop: platform favicon file set is incomplete: ${JSON.stringify(result.faviconPlatformFileHrefs)}`);
      }
      if (result.faviconPlatformHeading?.x !== result.firstFaviconFileName?.x) {
        throw new Error(`desktop: Platform files heading must align with the file names: ${JSON.stringify({ heading: result.faviconPlatformHeading, firstFile: result.firstFaviconFileName })}`);
      }
      const faviconRelValues = result.faviconHeadLinks.map(({ rel }) => rel);
      if (!faviconRelValues.includes("icon") || !faviconRelValues.includes("apple-touch-icon") || !faviconRelValues.includes("manifest")) {
        throw new Error(`desktop: generated favicon metadata is incomplete: ${JSON.stringify(result.faviconHeadLinks)}`);
      }
      if (result.canonicalHref !== `${siteUrl}/logotypes/`) {
        throw new Error(`desktop: canonical URL is incorrect: ${result.canonicalHref}`);
      }
      if (result.structuredDataCount !== 1) {
        throw new Error(`desktop: expected one JSON-LD graph, received ${result.structuredDataCount}`);
      }
      if (result.skipLinkTarget !== "#main-content") {
        throw new Error(`desktop: skip link is missing or points to the wrong target: ${result.skipLinkTarget}`);
      }
      const expectedArtworkWidths = [480, 480, 480, 480, 128, 128, 192, 192, 480, 480];
      const actualArtworkWidths = result.logoArtwork.map((artwork) => artwork.width);
      if (JSON.stringify(actualArtworkWidths) !== JSON.stringify(expectedArtworkWidths)) {
        throw new Error(`desktop: logo artwork is not using the approved larger scale: ${JSON.stringify(actualArtworkWidths)}`);
      }

      const copyControl = page.locator(".code-copy-button").first();
      await copyControl.evaluate((button) => {
        window.__wowenCopyFeedback = { clickedAt: null, confirmedAt: null };
        button.addEventListener("click", () => {
          window.__wowenCopyFeedback.clickedAt = performance.now();
        }, { capture: true, once: true });
        const observer = new MutationObserver(() => {
          if (button.getAttribute("data-copied") === "true") {
            window.__wowenCopyFeedback.confirmedAt = performance.now();
            observer.disconnect();
          }
        });
        observer.observe(button, { attributeFilter: ["data-copied"] });
      });
      await copyControl.click();
      await page.waitForFunction(
        () => window.__wowenCopyFeedback?.confirmedAt !== null,
        null,
        { timeout: 2000 },
      );
      const copyFeedbackLatency = await page.evaluate(() => {
        const measurement = window.__wowenCopyFeedback;
        return measurement?.clickedAt !== null && measurement?.confirmedAt !== null
          ? measurement.confirmedAt - measurement.clickedAt
          : null;
      });
      if (copyFeedbackLatency === null || copyFeedbackLatency > 100) {
        throw new Error(`desktop: code copy feedback took ${copyFeedbackLatency}ms`);
      }
      const copiedCode = await page.evaluate(() => navigator.clipboard.readText());
      if (!copiedCode.includes("<img") || !copiedCode.includes('src="/brand/wowen-logo.svg"')) {
        throw new Error(`desktop: code copy wrote unexpected content: ${copiedCode}`);
      }
    }

    const themeIconSet = await page.evaluate(() =>
      [...document.querySelectorAll(".theme-label .icon")].map((icon) => ({
        name: icon.getAttribute("data-icon"),
      })),
    );
    if (
      viewport.name === "desktop" &&
      (themeIconSet.length !== 3 || themeIconSet.map(({ name }) => name).join() !== "Display,Sun,Moon")
    ) {
      throw new Error(`desktop: the unified Geist icon set is missing from theme controls: ${JSON.stringify(themeIconSet)}`);
    }

    await page.getByRole("button", { name: "Search WOWEN" }).click();
    await page.waitForFunction(
      () => document.activeElement?.classList.contains("search-field"),
      null,
      { timeout: 2000 },
    );
    const searchIsFocused = await page
      .locator(".search-field")
      .evaluate((element) => document.activeElement === element);
    if (!searchIsFocused) {
      throw new Error(`${viewport.name}: search input did not receive focus`);
    }
    await page.waitForFunction(
      () => getComputedStyle(document.querySelector(".search-overlay")).opacity === "0.8",
      null,
      { timeout: 2000 },
    );

    if (viewport.name === "desktop") {
      const commandMenu = await page.evaluate(() => {
        const read = (selector) => {
          const element = document.querySelector(selector);
          if (!element) return null;
          const computed = getComputedStyle(element);
          const bounds = element.getBoundingClientRect();
          return {
            x: Math.round(bounds.x * 100) / 100,
            y: Math.round(bounds.y * 100) / 100,
            width: Math.round(bounds.width * 100) / 100,
            height: Math.round(bounds.height * 100) / 100,
            background: computed.backgroundColor,
            opacity: computed.opacity,
            borderRadius: computed.borderRadius,
            fontSize: computed.fontSize,
            lineHeight: computed.lineHeight,
          };
        };
        const icon = document.querySelector(".search-result-icon")?.getBoundingClientRect();
        const label = document.querySelector(".search-result .text-label-14")?.getBoundingClientRect();
        return {
          overlay: read(".search-overlay"),
          dialog: read(".search-dialog"),
          fieldRow: read(".search-field-row"),
          field: read(".search-field"),
          escape: read(".search-field-row button"),
          escapeText: document.querySelector(".search-field-row button")?.textContent?.trim() ?? null,
          firstResult: read(".search-result"),
          iconPrecedesLabel: Boolean(icon && label && icon.x < label.x),
          selectedBackground: getComputedStyle(document.querySelector('.search-result[aria-selected="true"]')).backgroundColor,
          groupLabels: [...document.querySelectorAll(".search-group-label")].map((element) => element.textContent.trim()),
          resultLabels: [...document.querySelectorAll(".search-result .text-label-14")].map((element) => element.textContent.trim()),
          backgroundsHref: [...document.querySelectorAll(".search-result")]
            .find((element) => element.querySelector(".text-label-14")?.textContent.trim() === "Backgrounds")
            ?.getAttribute("href") ?? null,
          iconsHref: [...document.querySelectorAll(".search-result")]
            .find((element) => element.querySelector(".text-label-14")?.textContent.trim() === "Icons")
            ?.getAttribute("href") ?? null,
          emailSignatureHref: [...document.querySelectorAll(".search-result")]
            .find((element) => element.querySelector(".text-label-14")?.textContent.trim() === "Email signature")
            ?.getAttribute("href") ?? null,
          disabledLabels: [...document.querySelectorAll('.search-result[aria-disabled="true"] .text-label-14')]
            .map((element) => element.textContent.trim()),
        };
      });

      const checks = [
        ["overlay background", commandMenu.overlay?.background, "rgb(255, 255, 255)"],
        ["overlay opacity", commandMenu.overlay?.opacity, "0.8"],
        ["dialog width", commandMenu.dialog?.width, 640],
        ["dialog top", commandMenu.dialog?.y, 108],
        ["dialog radius", commandMenu.dialog?.borderRadius, "12px"],
        ["field row height", commandMenu.fieldRow?.height, 57],
        ["field font size", commandMenu.field?.fontSize, "18px"],
        ["field line height", commandMenu.field?.lineHeight, "20px"],
        ["escape height", commandMenu.escape?.height, 32],
        ["escape text", commandMenu.escapeText, "Esc"],
        ["result height", commandMenu.firstResult?.height, 36],
        ["selected result background", commandMenu.selectedBackground, "rgb(235, 235, 235)"],
        ["result icon precedes label", commandMenu.iconPrecedesLabel, true],
      ];
      for (const [label, actual, expected] of checks) {
        if (actual !== expected) {
          throw new Error(`desktop: Geist command menu ${label} expected ${expected}, received ${actual}`);
        }
      }
      for (const requiredGroup of ["Foundations", "Graphics", "Applications", "Components", "Logotypes", "Colors", "Slogans", "Loading dots"]) {
        if (!commandMenu.groupLabels.includes(requiredGroup)) {
          throw new Error(`desktop: global search is missing ${requiredGroup}: ${JSON.stringify(commandMenu.groupLabels)}`);
        }
      }
      for (const requiredLabel of ["Logotypes", "Colors", "Typography", "Slogans", "Icons", "Email signature", "Inputs", "Badge and pill", "Banner", "Breadcrumbs", "Button", "Calendar", "Loading dots", "Primary logo", "Backgrounds", "Semantic examples"]) {
        if (!commandMenu.resultLabels.includes(requiredLabel)) {
          throw new Error(`desktop: global search is missing ${requiredLabel}: ${JSON.stringify(commandMenu.resultLabels)}`);
        }
      }
      if (commandMenu.backgroundsHref !== "/colors/#backgrounds") {
        throw new Error(`desktop: global search Backgrounds target is incorrect: ${commandMenu.backgroundsHref}`);
      }
      if (commandMenu.iconsHref !== "/icons/") {
        throw new Error(`desktop: global search Icons target is incorrect: ${commandMenu.iconsHref}`);
      }
      if (commandMenu.emailSignatureHref !== "/email-signature/") {
        throw new Error(`desktop: global search Email signature target is incorrect: ${commandMenu.emailSignatureHref}`);
      }
      if (
        commandMenu.disabledLabels.includes("Typography") ||
        commandMenu.disabledLabels.includes("Icons") ||
        commandMenu.disabledLabels.includes("Email signature")
      ) {
        throw new Error(`desktop: unreleased search destinations must be visibly disabled: ${JSON.stringify(commandMenu.disabledLabels)}`);
      }

      await page.keyboard.press("ArrowDown");
      const selectedResult = await page.locator('.search-result[aria-selected="true"] .text-label-14').textContent();
      if (selectedResult !== "Logotypes") {
        throw new Error(`desktop: ArrowDown expected Logotypes, received ${selectedResult}`);
      }

      await page.locator(".search-field-row button").click();
      if (await page.locator(".search-root").count()) {
        throw new Error("desktop: the Esc control did not close the command menu");
      }
      await page.getByRole("button", { name: "Search WOWEN" }).click();
    }
    await page.keyboard.press("Escape");

    if (viewport.name === "desktop") {
      await page.locator('.theme-label[for$="-dark"]').click();
      await page.waitForTimeout(50);
      const theme = await page.evaluate(() => ({
        value: document.documentElement.dataset.theme,
        canvas: getComputedStyle(document.querySelector(".page-canvas")).backgroundColor,
        content: getComputedStyle(document.querySelector(".doc-content")).backgroundColor,
      }));
      if (theme.value !== "dark" || theme.canvas !== "rgb(36, 36, 36)" || theme.content !== "rgba(0, 0, 0, 0)") {
        throw new Error(`desktop: dark theme did not preserve Geist surfaces: ${JSON.stringify(theme)}`);
      }
    }

    console.log(`${viewport.name}: layout verified`);
    await context.close();
  }

  const navigationContext = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const navigationPage = await navigationContext.newPage();
  await navigationPage.goto(baseUrl, { waitUntil: "networkidle" });
  await navigationPage.evaluate(() => {
    window.__wowenNavigationSentinel = true;
  });
  await navigationPage.locator('.sidebar-link[href="/typography/"]').click();
  await navigationPage.waitForURL("**/typography/");
  const preservedClientState = await navigationPage.evaluate(() => window.__wowenNavigationSentinel === true);
  if (!preservedClientState) {
    throw new Error("Sidebar navigation caused a full document reload instead of a client transition");
  }
  await navigationContext.close();
} finally {
  await browser.close();
}
