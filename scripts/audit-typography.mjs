import { access } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { siteUrl } from "../lib/site.ts";

const baseUrl = process.argv[2] ?? "http://127.0.0.1:3100/typography/";
const siteOrigin = new URL(baseUrl).origin;
const executablePath = process.env.WOWEN_CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const expectedStyles = {
  ".text-heading-72": ["72px", "72px", "600", "normal"],
  ".text-heading-64": ["64px", "64px", "600", "normal"],
  ".text-heading-56": ["56px", "56px", "600", "normal"],
  ".text-heading-48": ["48px", "56px", "600", "normal"],
  ".text-heading-40": ["40px", "48px", "600", "normal"],
  ".text-heading-32": ["32px", "40px", "600", "normal"],
  ".text-heading-24": ["24px", "32px", "600", "normal"],
  ".text-heading-20": ["20px", "26px", "600", "normal"],
  ".text-heading-16": ["16px", "24px", "600", "normal"],
  ".text-heading-14": ["14px", "20px", "500", "normal"],
  ".text-button-16": ["16px", "20px", "500", "normal"],
  ".text-button-14": ["14px", "20px", "500", "normal"],
  ".text-button-12": ["12px", "16px", "500", "normal"],
  ".text-label-20": ["20px", "32px", "400", "normal"],
  ".text-label-18": ["18px", "20px", "400", "normal"],
  ".text-label-16": ["16px", "20px", "400", "normal"],
  ".text-label-14": ["14px", "20px", "400", "normal"],
  ".text-label-14-mono": ["14px", "20px", "400", "normal"],
  ".text-label-13": ["13px", "16px", "400", "normal"],
  ".text-label-13-mono": ["13px", "20px", "400", "normal"],
  ".text-label-12": ["12px", "16px", "400", "normal"],
  ".text-label-12-mono": ["12px", "16px", "400", "normal"],
  ".text-copy-24": ["24px", "36px", "400", "normal"],
  ".text-copy-20": ["20px", "36px", "400", "normal"],
  ".text-copy-18": ["18px", "28px", "400", "normal"],
  ".text-copy-16": ["16px", "24px", "400", "normal"],
  ".text-copy-14": ["14px", "20px", "400", "normal"],
  ".text-copy-13": ["13px", "18px", "400", "normal"],
  ".text-copy-13-mono": ["13px", "18px", "400", "normal"],
};
const allowedTypographyClasses = {
  scale: Object.keys(expectedStyles).map((selector) => selector.slice(1)),
  color: ["text-color-primary", "text-color-secondary", "text-color-tertiary"],
  font: ["text-font-sans", "text-font-mono"],
  weight: ["text-weight-regular", "text-weight-medium", "text-weight-strong", "text-weight-semibold"],
};

await access(executablePath);
const browser = await chromium.launch({ executablePath, headless: true });

try {
  for (const viewport of [
    { name: "desktop", width: 1280, height: 800 },
    { name: "tablet", width: 820, height: 900 },
    { name: "mobile", width: 390, height: 844 },
  ]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.goto(baseUrl, { waitUntil: "networkidle" });

    const result = await page.evaluate((styleSelectors) => {
      const rect = (selector) => {
        const bounds = document.querySelector(selector)?.getBoundingClientRect();
        return bounds ? { x: Math.round(bounds.x), width: Math.round(bounds.width) } : null;
      };
      const styles = Object.fromEntries(styleSelectors.map((selector) => {
        const style = getComputedStyle(document.querySelector(selector));
        return [selector, [style.fontSize, style.lineHeight, style.fontWeight, style.letterSpacing]];
      }));
      const codeStyle = (selector) => getComputedStyle(document.querySelector(selector));
      return {
        title: document.querySelector("h1")?.textContent?.trim() ?? null,
        titleClasses: document.querySelector("h1")?.className ?? null,
        activeNavigation: document.querySelector(".sidebar-link-active")?.textContent?.trim() ?? null,
        canonical: document.head.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null,
        sectionIds: [...document.querySelectorAll(".heading-link")].map((element) => element.id),
        typefaceCards: document.querySelectorAll(".typeface-card").length,
        typefaceEyebrowFonts: [...document.querySelectorAll(".typeface-eyebrow")].map(
          (element) => getComputedStyle(element).fontFamily,
        ),
        monoGuidance: document.querySelector("#typefaces")?.closest(".guideline-copy")?.querySelector(".section-copy")?.textContent?.replace(/\s+/g, " ").trim() ?? null,
        specimenRows: document.querySelectorAll(".spec-table:not(.spec-table-even) tbody tr").length,
        columnHeaders: [...document.querySelectorAll(".spec-table:not(.spec-table-even) thead th")]
          .slice(0, 3)
          .map((element) => element.textContent?.trim() ?? ""),
        colorColumnHeaders: [...document.querySelectorAll(".spec-table-even thead th")]
          .map((element) => element.textContent?.trim() ?? ""),
        firstClassName: document.querySelector(".spec-table:not(.spec-table-even) tbody th code")?.textContent?.trim() ?? null,
        specimenIntegrity: [...document.querySelectorAll(".spec-table:not(.spec-table-even) tbody tr")].map((row) => {
          const className = row.querySelector("th code")?.textContent?.trim() ?? "";
          const preview = row.querySelector("td:nth-child(2) > span");
          return {
            className,
            previewClassName: preview?.className ?? "",
            previewChildCount: preview?.children.length ?? -1,
            previewText: preview?.textContent?.trim() ?? "",
            computed: preview ? (() => {
              const style = getComputedStyle(preview);
              return {
                fontFamily: style.fontFamily,
                fontSize: style.fontSize,
                lineHeight: style.lineHeight,
                fontWeight: style.fontWeight,
                letterSpacing: style.letterSpacing,
                fontStyle: style.fontStyle,
                fontVariantNumeric: style.fontVariantNumeric,
              };
            })() : null,
          };
        }),
        specifications: [...document.querySelectorAll(".spec-table:not(.spec-table-even) tbody td:last-child code")]
          .map((element) => element.textContent?.trim() ?? ""),
        colorRoles: [...document.querySelectorAll(".spec-table-even tbody tr")].map((row) => ({
          className: row.querySelector("th code")?.textContent?.trim() ?? "",
          token: row.querySelector("td:last-child code")?.textContent?.trim() ?? "",
          values: row.querySelector("td:last-child")?.textContent?.trim() ?? "",
        })),
        classReferences: [...document.querySelectorAll(".spec-table tbody th code")].map((element) => ({
          text: element.textContent?.trim() ?? "",
          reference: element.dataset.classReference ?? "",
          directClasses: element.className,
          containerClasses: element.parentElement?.className ?? "",
        })),
        typographyClassConflicts: [...document.querySelectorAll("[class]")].flatMap((element) => {
          const classes = [...element.classList];
          const groups = {
            scale: classes.filter((name) => /^text-(?:heading|button|label|copy)-/.test(name)),
            color: classes.filter((name) => /^text-color-/.test(name)),
            font: classes.filter((name) => /^text-font-/.test(name)),
            weight: classes.filter((name) => /^text-weight-/.test(name)),
          };
          return Object.values(groups).some((matches) => matches.length > 1)
            ? [{ tag: element.tagName, classes }]
            : [];
        }),
        typefaceGrid: rect(".typeface-grid"),
        codeGrid: rect(".typography-code-grid"),
        table: rect(".spec-table-scroll"),
        tableShadow: getComputedStyle(document.querySelector(".spec-table-scroll")).boxShadow,
        plainRootRules: [...document.styleSheets].flatMap((sheet) => {
          try {
            return [...sheet.cssRules].filter((rule) => rule.selectorText === ":root").length;
          } catch {
            return [];
          }
        }).reduce((total, count) => total + count, 0),
        styles,
        sansFamily: getComputedStyle(document.querySelector(".text-heading-16")).fontFamily,
        monoFamily: getComputedStyle(document.querySelector(".text-label-13-mono")).fontFamily,
        headingLetterSpacingToken: getComputedStyle(document.documentElement)
          .getPropertyValue("--wowen-letter-spacing-heading")
          .trim(),
        linkStyle: (() => {
          const style = getComputedStyle(document.querySelector(".example-stack .text-link"));
          return {
            color: style.color,
            fontSize: style.fontSize,
            lineHeight: style.lineHeight,
            decorationLine: style.textDecorationLine,
            decorationColor: style.textDecorationColor,
            decorationThickness: style.textDecorationThickness,
            underlineOffset: style.textUnderlineOffset,
          };
        })(),
        codeColors: {
          background: codeStyle(".typography-code-grid .code-snippet").backgroundColor,
          foreground: codeStyle(".typography-code-grid code").color,
          tag: codeStyle(".typography-code-grid .syntax-tag").color,
          attribute: codeStyle(".typography-code-grid .syntax-attribute").color,
          attributeBackground: codeStyle(".typography-code-grid .syntax-attribute").backgroundColor,
          string: codeStyle(".typography-code-grid .syntax-string").color,
          stringBackground: codeStyle(".typography-code-grid .syntax-string").backgroundColor,
          punctuation: codeStyle(".typography-code-grid .syntax-punctuation").color,
        },
        codeLineNumbers: [...document.querySelectorAll(".typography-code-grid .code-snippet:nth-child(2) .code-line-number")]
          .map((element) => element.textContent),
        codeLayouts: [...document.querySelectorAll(".typography-code-grid .code-snippet")].map((element) => {
          const block = element.getBoundingClientRect();
          const pre = element.querySelector("pre")?.getBoundingClientRect();
          const blockStyle = getComputedStyle(element);
          const preStyle = element.querySelector("pre") ? getComputedStyle(element.querySelector("pre")) : null;
          return {
            alignItems: blockStyle.alignItems,
            topInset: pre ? Math.round(pre.top - block.top) : null,
            leftInset: pre ? Math.round(pre.left - block.left) : null,
            expectedTopInset: Math.round(Number.parseFloat(blockStyle.paddingTop)),
            expectedLeftInset: Math.round(Number.parseFloat(blockStyle.paddingLeft)),
            textAlign: preStyle?.textAlign ?? null,
          };
        }),
        previous: document.querySelector(".pagination-previous")?.getAttribute("href") ?? null,
        nextDisabled: document.querySelector(".pagination-next")?.getAttribute("aria-disabled") ?? null,
        nextLabel: document.querySelector(".pagination-next .pagination-title > span:not(.icon)")?.textContent?.trim() ?? null,
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      };
    }, Object.keys(expectedStyles));

    if (result.title !== "Typography" || result.activeNavigation !== "Typography") {
      throw new Error(`${viewport.name}: Typography page or active navigation is missing`);
    }
    if (result.canonical !== `${siteUrl}/typography/`) {
      throw new Error(`${viewport.name}: canonical is incorrect: ${result.canonical}`);
    }
    if (JSON.stringify(result.sectionIds) !== JSON.stringify(["typefaces", "text-colors", "links", "fixed-color-surfaces", "usage", "headings", "buttons", "labels", "copy"])) {
      throw new Error(`${viewport.name}: section structure is incomplete: ${JSON.stringify(result.sectionIds)}`);
    }
    if (result.typefaceCards !== 2 || result.specimenRows !== 29) {
      throw new Error(`${viewport.name}: expected 2 typefaces and 29 documented styles: ${JSON.stringify(result)}`);
    }
    if (
      result.typefaceEyebrowFonts.some((font) => !font.startsWith("Geist,")) ||
      result.monoGuidance !== "Geist Sans is the primary typeface for interface and communication text. Geist Mono is reserved for code, measurements, identifiers, and design tokens. Do not use Mono for navigation, form labels, headings, body copy, statuses, or descriptive labels. Social media posts are the exception: there, Geist Mono can also set the headline and the detail."
    ) {
      throw new Error(`${viewport.name}: the Geist Mono boundary is unclear or inconsistently styled: ${JSON.stringify(result)}`);
    }
    if (
      JSON.stringify(result.columnHeaders) !== JSON.stringify(["Class", "Preview", "Font / size / line height / weight / letter spacing / style"]) ||
      JSON.stringify(result.colorColumnHeaders) !== JSON.stringify(["Utility class", "Preview", "Token / values"]) ||
      result.firstClassName !== "text-heading-72"
    ) {
      throw new Error(`${viewport.name}: typography table labels or code class names are unclear: ${JSON.stringify(result)}`);
    }
    if (result.titleClasses !== "page-intro-title text-heading-40") {
      throw new Error(`${viewport.name}: page title does not use the published text-heading-40 class: ${result.titleClasses}`);
    }
    if (result.specimenIntegrity.some((row) => (
      row.className !== row.previewClassName || row.previewChildCount !== 0 || !row.previewText
    ))) {
      throw new Error(`${viewport.name}: a typography preview contains an extra class or nested formatting: ${JSON.stringify(result.specimenIntegrity)}`);
    }
    if (
      result.classReferences.length !== 32 ||
      result.classReferences.some((item) => (
        item.text !== item.reference ||
        item.directClasses !== "" ||
        item.containerClasses !== "text-label-12-mono text-color-secondary"
      ))
    ) {
      throw new Error(`${viewport.name}: a documented utility class is rendered through an unrelated direct type class: ${JSON.stringify(result.classReferences)}`);
    }
    if (result.typographyClassConflicts.length > 0) {
      throw new Error(`${viewport.name}: an element uses more than one class from the same typography role: ${JSON.stringify(result.typographyClassConflicts)}`);
    }
    if (result.codeLayouts.some((layout) => (
      !["flex-start", "flow-start"].includes(layout.alignItems) ||
      layout.topInset !== layout.expectedTopInset ||
      layout.leftInset !== layout.expectedLeftInset ||
      layout.textAlign !== "left"
    ))) {
      throw new Error(`${viewport.name}: code examples must start at the top-left padding edge: ${JSON.stringify(result.codeLayouts)}`);
    }
    if (result.specifications.some((specification) => !/^Geist (?:Sans|Mono) \/ \d+ \/ \d+ \/ \d+ \/ (?:0|normal) \/ normal$/.test(specification) || specification.includes("·"))) {
      throw new Error(`${viewport.name}: a type specification is incomplete: ${JSON.stringify(result.specifications)}`);
    }
    for (const [index, row] of result.specimenIntegrity.entries()) {
      const [family, size, lineHeight, weight, letterSpacing, fontStyle] = result.specifications[index].split(" / ");
      if (
        !row.computed?.fontFamily.includes(family === "Geist Mono" ? "Geist Mono" : "Geist Fallback") ||
        row.computed.fontSize !== `${size}px` ||
        row.computed.lineHeight !== `${lineHeight}px` ||
        row.computed.fontWeight !== weight ||
        row.computed.letterSpacing !== (letterSpacing === "0" ? "normal" : letterSpacing) ||
        row.computed.fontStyle !== fontStyle ||
        row.computed.fontVariantNumeric !== "normal"
      ) {
        throw new Error(`${viewport.name}: documented type specification does not match its preview: ${JSON.stringify({ specification: result.specifications[index], row })}`);
      }
    }
    if (
      JSON.stringify(result.colorRoles.map(({ className, token }) => ({ className, token }))) !== JSON.stringify([
        { className: "text-color-primary", token: "--wowen-text-primary" },
        { className: "text-color-secondary", token: "--wowen-text-secondary" },
        { className: "text-color-tertiary", token: "--wowen-text-tertiary" },
      ]) ||
      JSON.stringify(result.colorRoles.map(({ values }) => values)) !== JSON.stringify([
        "--wowen-text-primaryLight: N900 · #171717Dark: N000 · #FFFFFF",
        "--wowen-text-secondaryLight: N600 · #525252Dark: N300 · #D6D6D6",
        "--wowen-text-tertiaryLight: N500 · #737373Dark: N400 · #A3A3A3",
      ])
    ) {
      throw new Error(`${viewport.name}: text color roles or exact color codes are missing: ${JSON.stringify(result.colorRoles)}`);
    }
    if (result.clientWidth !== result.scrollWidth) {
      throw new Error(`${viewport.name}: horizontal page overflow detected`);
    }
    if (result.tableShadow !== "none") {
      throw new Error(`${viewport.name}: typography table has an unrequested box shadow: ${result.tableShadow}`);
    }
    if (result.plainRootRules !== 1) {
      throw new Error(`${viewport.name}: expected exactly one plain :root rule, received ${result.plainRootRules}`);
    }
    if (!result.sansFamily.includes("Geist Fallback") || !result.monoFamily.includes("Geist Mono")) {
      throw new Error(`${viewport.name}: Geist Sans or Geist Mono is not active`);
    }
    if (result.headingLetterSpacingToken !== "0rem") {
      throw new Error(`${viewport.name}: heading letter-spacing token is not zero: ${result.headingLetterSpacingToken}`);
    }
    if (
      result.linkStyle.color !== "rgb(23, 23, 23)" ||
      result.linkStyle.fontSize !== "16px" || result.linkStyle.lineHeight !== "24px" ||
      result.linkStyle.decorationLine !== "underline" || result.linkStyle.decorationColor !== "rgb(214, 214, 214)" ||
      result.linkStyle.decorationThickness !== "1px" || result.linkStyle.underlineOffset !== "3px"
    ) {
      throw new Error(`${viewport.name}: text-link does not match its published treatment: ${JSON.stringify(result.linkStyle)}`);
    }
    if (
      result.codeColors.background !== "rgb(255, 255, 255)" ||
      result.codeColors.foreground !== "rgb(23, 23, 23)" ||
      result.codeColors.tag !== "rgb(107, 63, 212)" ||
      result.codeColors.attribute !== "rgb(0, 94, 168)" ||
      result.codeColors.attributeBackground !== "rgba(0, 0, 0, 0)" ||
      result.codeColors.string !== "rgb(162, 47, 93)" ||
      result.codeColors.stringBackground !== "rgba(0, 0, 0, 0)" ||
      result.codeColors.punctuation !== "rgb(115, 115, 115)" ||
      JSON.stringify(result.codeLineNumbers) !== JSON.stringify(["1", "2", "3", "4", "5"])
    ) {
      throw new Error(`${viewport.name}: light code syntax is not visibly differentiated: ${JSON.stringify(result.codeColors)}`);
    }
    if (result.previous !== "/colors/" || result.nextDisabled !== null || result.nextLabel !== "Slogans") {
      throw new Error(`${viewport.name}: page pagination is incorrect`);
    }

    if (viewport.name === "desktop") {
      for (const [label, measured] of Object.entries({ typefaceGrid: result.typefaceGrid, codeGrid: result.codeGrid, table: result.table })) {
        if (measured?.x !== 338 || measured?.width !== 864) {
          throw new Error(`desktop: ${label} must align to the content grid: ${JSON.stringify(measured)}`);
        }
      }
      for (const [selector, expected] of Object.entries(expectedStyles)) {
        if (JSON.stringify(result.styles[selector]) !== JSON.stringify(expected)) {
          throw new Error(`desktop: ${selector} expected ${JSON.stringify(expected)}, received ${JSON.stringify(result.styles[selector])}`);
        }
      }
    }
    if (viewport.name === "mobile") {
    }
    await context.close();
    console.log(`${viewport.name}: typography verified`);
  }

  const structureContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const structurePage = await structureContext.newPage();
  for (const route of [
    "logotypes", "colors", "typography", "slogans", "icons", "email-signature",
    "avatar", "repository-graphics", "inputs", "badge-and-pill", "banner", "breadcrumbs", "button", "calendar", "loading-dots",
  ]) {
    await structurePage.goto(`${siteOrigin}/${route}/`, { waitUntil: "networkidle" });
    for (const theme of ["light", "dark"]) {
      await structurePage.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
      await structurePage.waitForFunction((value) => document.documentElement.dataset.theme === value, theme);
      const structure = await structurePage.evaluate((allowedClasses) => {
        const implicitDocumentRules = [...document.styleSheets].flatMap((sheet) => {
          try {
            return [...sheet.cssRules]
              .filter((rule) => [".doc-intro h1", ".doc-intro p", ".guideline-copy h2", ".guideline-copy p"].includes(rule.selectorText ?? ""))
              .map((rule) => rule.cssText);
          } catch {
            return [];
          }
        }).filter((rule) => /font-(?:family|size|weight)|line-height|letter-spacing|color:/.test(rule));
        const typographyUsage = [...document.querySelectorAll("[class]")].flatMap((element) => {
          const classes = [...element.classList];
          const groups = {
            scale: classes.filter((name) => /^text-(?:heading|button|label|copy)-/.test(name)),
            color: classes.filter((name) => /^text-color-/.test(name)),
            font: classes.filter((name) => /^text-font-/.test(name)),
            weight: classes.filter((name) => /^text-weight-/.test(name)),
          };
          const conflicts = Object.entries(groups)
            .filter(([, matches]) => matches.length > 1)
            .map(([group, matches]) => ({ group, matches }));
          const unknown = Object.entries(groups).flatMap(([group, matches]) => (
            matches.filter((name) => !allowedClasses[group].includes(name)).map((name) => ({ group, name }))
          ));
          return conflicts.length > 0 || unknown.length > 0
            ? [{ tag: element.tagName, classes, conflicts, unknown }]
            : [];
        });
        const roleColors = [...document.querySelectorAll("[class]")].flatMap((element) => {
          const classes = [...element.classList];
          const role = classes.find((name) => /^text-(?:copy|heading)-/.test(name));
          if (!role) return [];
          return [{
            tag: element.tagName,
            role,
            color: getComputedStyle(element).color,
            colorUtilities: classes.filter((name) => /^text-color-/.test(name)),
            context: element.closest("[data-theme]:not(html)")?.dataset.theme ?? null,
          }];
        });
        const semanticHeadings = [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")].map((element) => ({
          tag: element.tagName,
          classes: [...element.classList],
          headingClasses: [...element.classList].filter((name) => /^text-heading-/.test(name)),
        }));
        return {
          bodyClasses: document.body.className,
          titleClasses: document.querySelector(".page-intro-title")?.className ?? "",
          introClasses: document.querySelector(".page-intro-copy")?.className ?? "",
          sectionHeadings: [...document.querySelectorAll(".section-heading-title")].map((element) => element.className),
          sectionCopy: [...document.querySelectorAll(".section-copy")].map((element) => element.className),
          implicitDocumentRules,
          roleColors,
          semanticHeadings,
          typographyUsage,
        };
      }, allowedTypographyClasses);
      const expectedCopyColor = theme === "light" ? "rgb(82, 82, 82)" : "rgb(214, 214, 214)";
      const expectedHeadingColor = theme === "light" ? "rgb(23, 23, 23)" : "rgb(255, 255, 255)";
      const invalidRoleColors = structure.roleColors.filter((item) => {
        const roleIsCopy = item.role.startsWith("text-copy-");
        const expected = item.context === "light"
          ? (roleIsCopy ? "rgb(82, 82, 82)" : "rgb(23, 23, 23)")
          : item.context === "dark"
            ? (roleIsCopy ? "rgb(214, 214, 214)" : "rgb(255, 255, 255)")
            : (roleIsCopy ? expectedCopyColor : expectedHeadingColor);
        return item.colorUtilities.length > 0 || item.color !== expected;
      });

      if (structure.bodyClasses !== "text-copy-16") {
        throw new Error(`${route} ${theme}: body is not anchored to text-copy-16 exactly: ${structure.bodyClasses}`);
      }
      if (structure.titleClasses !== "page-intro-title text-heading-40") {
        throw new Error(`${route} ${theme}: page title does not use text-heading-40 exactly: ${structure.titleClasses}`);
      }
      if (structure.introClasses !== "page-intro-copy text-copy-20") {
        throw new Error(`${route} ${theme}: page introduction does not use text-copy-20 exactly: ${structure.introClasses}`);
      }
      if (structure.sectionHeadings.some((className) => className !== "section-heading-title text-heading-24")) {
        throw new Error(`${route} ${theme}: a section heading bypasses text-heading-24: ${JSON.stringify(structure.sectionHeadings)}`);
      }
      if (structure.sectionCopy.some((className) => className !== "section-copy text-copy-16")) {
        throw new Error(`${route} ${theme}: section copy bypasses text-copy-16: ${JSON.stringify(structure.sectionCopy)}`);
      }
      if (structure.semanticHeadings.some((item) => item.headingClasses.length !== 1)) {
        throw new Error(`${route} ${theme}: every semantic heading must use exactly one heading style: ${JSON.stringify(structure.semanticHeadings)}`);
      }
      if (invalidRoleColors.length > 0) {
        throw new Error(`${route} ${theme}: copy must resolve to Secondary and headings to Primary without color overrides: ${JSON.stringify(invalidRoleColors)}`);
      }
      if (structure.implicitDocumentRules.length > 0) {
        throw new Error(`${route} ${theme}: implicit document selectors still exist: ${JSON.stringify(structure.implicitDocumentRules)}`);
      }
      if (structure.typographyUsage.length > 0) {
        throw new Error(`${route} ${theme}: conflicting or unknown typography classes exist: ${JSON.stringify(structure.typographyUsage)}`);
      }
    }
  }
  await structureContext.close();
  console.log("site-wide: shared page typography classes verified");

  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.locator('.theme-label[for$="-dark"]').click();
  await page.waitForFunction(() => (
    document.documentElement.dataset.theme === "dark" &&
    getComputedStyle(document.querySelector(".typography-code-grid .code-snippet")).backgroundColor === "rgb(23, 23, 23)"
  ));
  const dark = await page.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    background: getComputedStyle(document.querySelector(".typography-code-grid .code-snippet")).backgroundColor,
    tag: getComputedStyle(document.querySelector(".typography-code-grid .syntax-tag")).color,
    attribute: getComputedStyle(document.querySelector(".typography-code-grid .syntax-attribute")).color,
    attributeBackground: getComputedStyle(document.querySelector(".typography-code-grid .syntax-attribute")).backgroundColor,
    string: getComputedStyle(document.querySelector(".typography-code-grid .syntax-string")).color,
    stringBackground: getComputedStyle(document.querySelector(".typography-code-grid .syntax-string")).backgroundColor,
  }));
  if (JSON.stringify(dark) !== JSON.stringify({
    theme: "dark",
    background: "rgb(23, 23, 23)",
    tag: "rgb(188, 167, 255)",
    attribute: "rgb(121, 200, 255)",
    attributeBackground: "rgba(0, 0, 0, 0)",
    string: "rgb(255, 158, 184)",
    stringBackground: "rgba(0, 0, 0, 0)",
  })) {
    throw new Error(`dark: code theme changed unexpectedly: ${JSON.stringify(dark)}`);
  }
  await context.close();
  console.log("dark: typography code theme verified");
} finally {
  await browser.close();
}
