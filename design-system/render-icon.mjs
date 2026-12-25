import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as GeistIcons from "geist-icons";

export const geistIcons = Object.entries(GeistIcons).sort(([left], [right]) => left.localeCompare(right));

/** The artwork as plain SVG that follows the surrounding text color. */
export function renderIcon(name, Icon) {
  const originalError = console.error;
  // One icon in the library has a misspelled attribute, which React reports.
  console.error = (...args) => {
    if (!args.some((argument) => String(argument).includes("stroke-dasharray"))) originalError(...args);
  };
  try {
    return renderToStaticMarkup(createElement(Icon, { size: 24, title: name }))
      .replace(/(fill|stroke)="var\(--[^"]+\)"/g, '$1="currentColor"');
  } finally {
    console.error = originalError;
  }
}
