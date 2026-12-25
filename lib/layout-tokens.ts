/** Shown on the Spacing and grid and Radius and materials pages. scripts/lint-tokens.mjs compares every value with the stylesheet. */
export type LayoutToken = { token: `--wowen-${string}`; value: string; use: string };

export const spacingScale: readonly LayoutToken[] = [
  { token: "--wowen-space-0-5", value: "0.125rem", use: "Lines of text that belong together" },
  { token: "--wowen-space-1", value: "0.25rem", use: "Between items in a short list" },
  { token: "--wowen-space-1-5", value: "0.375rem", use: "Around the options in a list" },
  { token: "--wowen-space-2", value: "0.5rem", use: "Icon and text, label and field" },
  { token: "--wowen-space-2-5", value: "0.625rem", use: "Inside a small button" },
  { token: "--wowen-space-3", value: "0.75rem", use: "Inside a field, between bullet points" },
  { token: "--wowen-space-3-5", value: "0.875rem", use: "Fine adjustment, when 12 is too little and 16 too much" },
  { token: "--wowen-space-4", value: "1rem", use: "Between fields, between cards" },
  { token: "--wowen-space-5", value: "1.25rem", use: "Inside a calendar" },
  { token: "--wowen-space-6", value: "1.5rem", use: "Inside a card, between columns" },
  { token: "--wowen-space-8", value: "2rem", use: "Between groups" },
];

/** The distances in the form on the Spacing and grid page. */
export const proximity: readonly LayoutToken[] = [
  { token: "--wowen-space-2", value: "0.5rem", use: "From a label to its field" },
  { token: "--wowen-space-4", value: "1rem", use: "From one field to the next" },
  { token: "--wowen-space-6", value: "1.5rem", use: "From the fields to the edge of the card" },
];

export const pageLayout: readonly LayoutToken[] = [
  { token: "--wowen-page-width", value: "76.25rem", use: "Navigation and content together" },
  { token: "--wowen-sidebar-width", value: "16.25rem", use: "Navigation" },
  { token: "--wowen-content-width", value: "60rem", use: "Content" },
  { token: "--wowen-page-padding", value: "3rem", use: "From the edge of the content to what is in it" },
];

export const radiusScale: readonly (LayoutToken & { name: string })[] = [
  { name: "Control", token: "--wowen-radius-control", value: "0.25rem", use: "Checkboxes, keyboard keys, and selections inside a control" },
  { name: "Small", token: "--wowen-radius-small", value: "0.375rem", use: "Buttons, fields, and options in a list" },
  { name: "Dialog", token: "--wowen-radius-dialog", value: "0.75rem", use: "Cards, lists that open, and dialogs" },
  { name: "Pill", token: "--wowen-radius-pill", value: "2147483647px", use: "Pills, badges, switches, and avatars" },
];

/** Tokens hold rem so that spacing follows the text size a reader has chosen. This is the size at the default of 16 pixels. */
export function pixels(value: string) {
  if (value.endsWith("px")) return "Fully rounded";
  return `${Number.parseFloat(value) * 16} px`;
}
