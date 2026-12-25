import { escapeXml } from "./svg.ts";
import type { Face, Typeface } from "./typeface.ts";

type TextStyle = {
  fontSize: number;
  face: Face;
  /** Distance between two baselines. */
  lineHeight: number;
  maxLines: number;
};

export type TextBlock = TextStyle & {
  x: number;
  /** Baseline of the first line. */
  y: number;
  maxWidth: number;
  fill: string;
  anchor?: "middle";
  /** Draws capitals, while the text that is read out stays as it was written. */
  isUppercase?: boolean;
};

const smallestScale = 0.25;
const scaleStep = 0.05;

/** Line breaks in the text are kept, and lines that are too long continue on the next one. */
export function wrapLines(value: string, fits: (line: string) => boolean) {
  return value.trim().split("\n").flatMap((paragraph) => {
    const lines: string[] = [];
    let line = "";
    for (const word of paragraph.trim().split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (line && !fits(candidate)) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }
    return [...lines, line];
  });
}

/** Keeps every word: long text wraps first and is then set smaller until it fits its area. */
function fitText(value: string, style: TextStyle, maxWidth: number, typeface: Typeface) {
  for (let scale = 1; ; scale -= scaleStep) {
    const fontSize = style.fontSize * scale;
    const fits = (line: string) => typeface.measure(line, fontSize, style.face) <= maxWidth;
    const lines = wrapLines(value, fits);
    if ((lines.length <= style.maxLines && lines.every(fits)) || scale - scaleStep < smallestScale) {
      return { fontSize, lineHeight: style.lineHeight * scale, lines };
    }
  }
}

/** Draws text as outlines, so that it looks the same in every program whether or not Geist is installed. */
export function drawText(value: string, block: TextBlock, typeface: Typeface) {
  const { fontSize, lineHeight, lines } = fitText(block.isUppercase ? value.toLocaleUpperCase() : value, block, block.maxWidth, typeface);
  const path = lines.map((line, index) => {
    const x = block.anchor === "middle" ? block.x - typeface.measure(line, fontSize, block.face) / 2 : block.x;
    return typeface.outline(line, x, block.y + index * lineHeight, fontSize, block.face);
  }).join("");
  return {
    markup: path ? `<path aria-label="${escapeXml(value.trim())}" fill="${block.fill}" d="${path}"/>` : "",
    extraHeight: (lines.length - 1) * lineHeight,
  };
}
