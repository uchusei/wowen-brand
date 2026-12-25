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
    await page.clock.setFixedTime(new Date("2026-10-18T12:00:00"));
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });

    await page.goto(`${origin}/inputs/`, { waitUntil: "networkidle" });
    const nameField = page.getByLabel("Name");
    await nameField.focus();
    const nameReached = await nameField.evaluate((element) => element === document.activeElement);
    await page.waitForFunction(
      () => getComputedStyle(document.activeElement).boxShadow !== "none",
      null,
      { timeout: 2000 },
    );
    const inputs = await page.evaluate(() => {
      const focused = document.activeElement;
      const focusedStyle = focused ? getComputedStyle(focused) : null;
      const labelStyle = getComputedStyle(document.querySelector(".form-field .form-label"));
      const checkStyle = getComputedStyle(document.querySelector(".control-checkbox .control-indicator"));
      const switchStyle = getComputedStyle(document.querySelector(".switch-track"));
      const components = [...document.querySelectorAll(".sidebar-group")]
        .find((group) => group.querySelector(".sidebar-heading")?.textContent?.trim() === "Components");
      return {
        title: document.querySelector("h1")?.textContent?.trim(),
        active: document.querySelector(".sidebar-link-active")?.textContent?.trim(),
        textInputs: document.querySelectorAll('.form-control[type="text"], .form-control[type="email"], .form-control[type="password"]').length,
        textarea: document.querySelectorAll("textarea.form-control").length,
        select: document.querySelectorAll("select.form-control").length,
        checkboxes: document.querySelectorAll('.control-checkbox input[type="checkbox"]').length,
        radios: document.querySelectorAll('.control-radio input[type="radio"]').length,
        switches: document.querySelectorAll('.control-switch input[type="checkbox"]').length,
        fieldsets: document.querySelectorAll(".component-fieldset").length,
        focusBorderWidth: focusedStyle?.borderTopWidth,
        focusShadow: focusedStyle?.boxShadow,
        fieldMetrics: focusedStyle ? [focusedStyle.fontSize, focusedStyle.lineHeight, focusedStyle.fontWeight, focusedStyle.height, focusedStyle.paddingLeft, focusedStyle.paddingRight] : [],
        labelMetrics: [labelStyle.fontSize, labelStyle.lineHeight, labelStyle.fontWeight],
        checkMetrics: [checkStyle.width, checkStyle.height],
        switchMetrics: [switchStyle.width, switchStyle.height],
        selectionGroups: document.querySelectorAll(".selection-control-group").length,
        componentLabels: components ? [...components.querySelectorAll("li")].map((item) => item.textContent?.trim()) : [],
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      };
    });
    inputs.nameReached = nameReached;
    if (
      inputs.title !== "Inputs" || inputs.active !== "Inputs" || inputs.textInputs < 3 || inputs.textarea < 1 || inputs.select < 1 ||
      inputs.checkboxes < 2 || inputs.radios < 2 || inputs.switches < 1 || inputs.fieldsets < 2 ||
      !inputs.nameReached || inputs.focusBorderWidth !== "0px" || inputs.focusShadow === "none" || inputs.focusShadow?.includes("145, 255, 106") ||
      JSON.stringify(inputs.fieldMetrics) !== JSON.stringify(["14px", "20px", "400", "36px", "12px", "12px"]) ||
      JSON.stringify(inputs.labelMetrics) !== JSON.stringify(["16px", "20px", "400"]) ||
      JSON.stringify(inputs.checkMetrics) !== JSON.stringify(["16px", "16px"]) ||
      JSON.stringify(inputs.switchMetrics) !== JSON.stringify(["28px", "14px"]) ||
      inputs.selectionGroups !== 3 ||
      inputs.componentLabels.join("|") !== "Inputs|Badge and pill|Banner|Breadcrumbs|Button|Calendar|Loading dots" || inputs.clientWidth !== inputs.scrollWidth
    ) {
      throw new Error(`${viewport.name}: Inputs component page is inconsistent: ${JSON.stringify(inputs)}`);
    }

    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.reload({ waitUntil: "networkidle" });
    const darkNameField = page.getByLabel("Name");
    await darkNameField.focus();
    const darkInput = await darkNameField.evaluate((element) => {
      const style = getComputedStyle(element);
      return { borderWidth: style.borderTopWidth, shadow: style.boxShadow };
    });
    if (
      darkInput.borderWidth !== "0px" || darkInput.shadow === "none" ||
      darkInput.shadow.includes("145, 255, 106")
    ) {
      throw new Error(`${viewport.name}: Inputs dark focus is inconsistent: ${JSON.stringify(darkInput)}`);
    }

    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });

    await page.goto(`${origin}/calendar/`, { waitUntil: "networkidle" });
    const calendar = await page.evaluate(() => {
      const selected = document.querySelector(".calendar-day-selected");
      const today = document.querySelector(".calendar-day-today");
      const selectedStyle = selected ? getComputedStyle(selected) : null;
      const todayStyle = today ? getComputedStyle(today) : null;
      return {
        title: document.querySelector("h1")?.textContent?.trim(),
        active: document.querySelector(".sidebar-link-active")?.textContent?.trim(),
        month: document.querySelector(".calendar-month-label")?.textContent?.trim(),
        selected: selected?.textContent?.trim(),
        selectedBackground: selectedStyle?.backgroundColor,
        selectedColor: selectedStyle?.color,
        today: today?.textContent?.trim(),
        todayBorder: todayStyle?.borderColor,
        dayButtons: document.getElementById("default").closest("section").querySelectorAll(".calendar-day").length,
        variants: [...document.querySelectorAll("section:has(.calendar-card) .heading-link")].map((heading) => heading.id),
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      };
    });
    if (
      calendar.title !== "Calendar" || calendar.active !== "Calendar" || calendar.month !== "October 2026" ||
      calendar.selected !== "21" || calendar.selectedBackground !== "rgb(23, 23, 23)" || calendar.selectedColor !== "rgb(255, 255, 255)" ||
      calendar.today !== "18" || calendar.todayBorder !== "rgb(23, 23, 23)" || calendar.dayButtons !== 42 ||
      JSON.stringify(calendar.variants) !== JSON.stringify(["default", "range", "sizes", "presets", "compact", "limits"]) ||
      calendar.clientWidth !== calendar.scrollWidth
    ) {
      throw new Error(`${viewport.name}: Calendar component page is inconsistent: ${JSON.stringify(calendar)}`);
    }

    const defaultCalendar = page.locator("section:has(#default)");
    await defaultCalendar.getByRole("button", { name: "Next month" }).click();
    if ((await defaultCalendar.locator(".calendar-month-label").textContent())?.trim() !== "November 2026") {
      throw new Error(`${viewport.name}: Calendar next-month navigation failed`);
    }

    const presetCalendar = page.locator("section:has(#presets)");
    await presetCalendar.getByRole("button", { name: "Next week" }).click();
    const presetSelection = await presetCalendar.locator(".calendar-day-selected").allTextContents();
    if (presetSelection.join("|") !== "19|25") {
      throw new Error(`${viewport.name}: Calendar preset selection failed`);
    }

    const rangeCalendar = page.locator("section:has(#range)");
    await rangeCalendar.getByRole("button", { name: /October 12, 2026/ }).click();
    const awaitingEnd = await rangeCalendar.locator('[data-range-value="end"]').textContent();
    await rangeCalendar.getByRole("button", { name: /October 15, 2026/ }).click();
    const rangeSelection = await rangeCalendar.locator(".calendar-day-selected").allTextContents();
    const rangeInteriorCount = await rangeCalendar.locator(".calendar-day-in-range").count();
    const rangeValues = await rangeCalendar.locator("[data-range-value]").allTextContents();
    if (awaitingEnd?.trim() !== "Select date" || rangeSelection.join("|") !== "12|15" || rangeInteriorCount !== 2 || rangeValues.join("|") !== "Oct 12, 2026|Oct 15, 2026") {
      throw new Error(`${viewport.name}: Calendar range selection failed: ${JSON.stringify({ awaitingEnd, rangeSelection, rangeInteriorCount, rangeValues })}`);
    }
    await rangeCalendar.getByRole("button", { name: /October 20, 2026/ }).click();
    await rangeCalendar.getByRole("button", { name: /October 10, 2026/ }).click();
    const reversedRange = await rangeCalendar.locator(".calendar-day-selected").allTextContents();
    const reversedValues = await rangeCalendar.locator("[data-range-value]").allTextContents();
    if (reversedRange.join("|") !== "10|20" || reversedValues.join("|") !== "Oct 10, 2026|Oct 20, 2026" || await rangeCalendar.locator(".calendar-day-in-range").count() !== 9) {
      throw new Error(`${viewport.name}: Calendar did not normalize a reverse range: ${JSON.stringify({ reversedRange, reversedValues })}`);
    }
    await rangeCalendar.getByRole("button", { name: "Clear" }).click();
    if (await rangeCalendar.locator(".calendar-day-selected").count() !== 0) {
      throw new Error(`${viewport.name}: Calendar range could not be cleared`);
    }

    await page.goto(`${origin}/badge-and-pill/`, { waitUntil: "networkidle" });
    const badges = await page.evaluate(() => ({
      title: document.querySelector("h1")?.textContent?.trim(),
      active: document.querySelector(".sidebar-link-active")?.textContent?.trim(),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
      variants: document.querySelectorAll('section:has(#variants) .badge').length,
      sizes: document.querySelectorAll('section:has(#sizes) .badge').length,
      icons: document.querySelectorAll('.badge .icon').length,
      links: document.querySelectorAll('a.pill[href]').length,
      codeBlocks: document.querySelectorAll(".code-snippet").length,
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    if (
      badges.title !== "Badge and pill" || badges.active !== "Badge and pill" ||
      badges.canonical !== `${siteUrl}/badge-and-pill/` || badges.variants < 4 ||
      badges.sizes !== 3 || badges.icons < 2 || badges.links < 1 || badges.codeBlocks !== 1 || badges.clientWidth !== badges.scrollWidth
    ) {
      throw new Error(`${viewport.name}: Badge and pill component page is incomplete: ${JSON.stringify(badges)}`);
    }

    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.reload({ waitUntil: "networkidle" });
    const darkTheme = await page.evaluate(() => ({
      background: getComputedStyle(document.body).backgroundColor,
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    if (darkTheme.background !== "rgb(36, 36, 36)" || darkTheme.clientWidth !== darkTheme.scrollWidth) {
      throw new Error(`${viewport.name}: Badge and pill dark mode is inconsistent: ${JSON.stringify(darkTheme)}`);
    }

    await context.close();
    console.log(`${viewport.name}: Inputs, Calendar, and Badge and pill verified`);
  }
} finally {
  await browser.close();
}
