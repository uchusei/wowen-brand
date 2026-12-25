import type { PaletteColor } from "./palette.ts";
import { grainOpacity } from "./photo-style.ts";
import type { SocialPostFormat } from "./social-post-formats.ts";
import { escapeXml, placeSvg, scaledHeight } from "./svg.ts";
import { drawText, wrapLines } from "./svg-text.ts";
import type { Face, Typeface } from "./typeface.ts";

export type SocialPostText = { label: string; headline: string; detail: string };
export type SocialPostPhoto = { source: string; isCutOut: boolean };
export type SocialPostLayout = "full" | "split";

export type SocialPostTypeface = "geist" | "geist-mono";

/** Text that is not in capitals is shown exactly as it is written. The label is always in Geist. */
export type SocialPostStyle = {
  headlineTypeface: SocialPostTypeface;
  isHeadlineUppercase: boolean;
  detailTypeface: SocialPostTypeface;
  areLabelsUppercase: boolean;
};

type WrittenPost = { text: SocialPostText; style: SocialPostStyle; background: PaletteColor; logotype: SocialPostLogotype };

export type SocialPostContent =
  | WrittenPost & { template: "text" | "poster" }
  | WrittenPost & { template: "photo"; photo: SocialPostPhoto; layout: SocialPostLayout }
  | { template: "slogan"; artwork: string; label: string };

/** SVG sources of one logotype. The scale makes it look as large as the W icon, which the formats are measured for. */
export type SocialPostLogotype = { onLight: string; onDark: string; scale: number };

type Area = { x: number; y: number; width: number; height: number };
type Ink = { primary: string; secondary: string; accent: string; mark: string };
type Headline = { style: SocialPostStyle; size: number; fill: string; align: "top" | "bottom" | "middle" };

const signalGreen = "#91FF6A";
const offWhite = "#FAFAFA";
const white = "#FFFFFF";
const black = "#171717";

/** Height of a capital and of what hangs below the line, as a share of the size of the type. */
const capHeight = 0.71;
const descender = 0.22;
/** Rings and dots above a capital, as in Å, Ä, and Ö. */
const accentHeight = 0.2;
const labelLineHeight = 1.45;
/** Space between the logotype and the headline, in margins. */
const belowLogotype = 1.5;
/** Extra space below the headline of a poster, in margins. Text this large looks too low at the margin itself. */
const belowPoster = 0.5;
const smallestHeadline = 4;
const sizeSteps = 14;
const measuringSize = 1000;

/** As on the Typography page: headings are semibold with a tight line height, and labels are regular. */
const headlineFaces: Record<SocialPostTypeface, Face> = { geist: "semibold", "geist-mono": "mono-semibold" };
const labelFaces: Record<SocialPostTypeface, Face> = { geist: "regular", "geist-mono": "mono-regular" };
const headlineLineHeight = 1;

function inkFor(background: PaletteColor, logotype: SocialPostLogotype): Ink {
  if (background.theme === "dark") return { primary: white, secondary: "#A3A3A3", accent: signalGreen, mark: logotype.onDark };
  return { primary: black, secondary: background.value === signalGreen ? "#333333" : "#525252", accent: black, mark: logotype.onLight };
}

/** The headline as large as its area allows, up to its size. Returns the space it takes up, to place other text next to it. */
function headline(value: string, area: Area, { align, fill, size: largest, style }: Headline, typeface: Typeface) {
  const face = headlineFaces[style.headlineTypeface];
  const text = style.isHeadlineUppercase ? value.toLocaleUpperCase() : value;
  if (text.trim() === "") return { markup: "", top: area.y, bottom: area.y };
  const below = style.isHeadlineUppercase ? 0 : descender;
  // Widths grow with the size, so every line is only measured once however many sizes are tried.
  const widths = new Map<string, number>();
  const widthOf = (line: string, size: number) => {
    const width = widths.get(line) ?? typeface.measure(line, measuringSize, face);
    widths.set(line, width);
    return (width * size) / measuringSize;
  };
  const layoutFor = (size: number) => {
    const fits = (line: string) => widthOf(line, size) <= area.width;
    const lines = wrapLines(text, fits);
    const height = size * (capHeight + below + (lines.length - 1) * headlineLineHeight);
    return { fits: lines.every(fits) && height + size * accentHeight <= area.height, height, lines, size };
  };
  let layout = layoutFor(largest);
  if (!layout.fits) {
    // The more text, the smaller it gets. Halves the range until the largest size that fits is found.
    layout = layoutFor(smallestHeadline);
    let tooLarge = largest;
    for (let step = 0; step < sizeSteps; step += 1) {
      const middle = layoutFor((layout.size + tooLarge) / 2);
      if (middle.fits) layout = middle;
      else tooLarge = middle.size;
    }
  }

  const { height, lines, size } = layout;
  const room = area.height - height;
  const top = area.y + (align === "top" ? 0 : align === "bottom" ? room : room / 2);
  const path = lines.map((line, index) => (
    typeface.outline(line, area.x, top + size * (capHeight + index * headlineLineHeight), size, face)
  )).join("");
  return {
    markup: `<path aria-label="${escapeXml(value.trim())}" fill="${fill}" d="${path}"/>`,
    top: top - size * accentHeight,
    bottom: top + height,
  };
}

/** Label and detail, one below the other. y is the top of the first line. */
function labels({ ink, style, text, typeface }: Post, size: number, x: number, y: number, maxWidth: number) {
  const lineHeight = size * labelLineHeight;
  let baseline = y + size * capHeight;
  let markup = "";
  const lines = [
    { value: text.label, fill: ink.primary, face: labelFaces.geist },
    { value: text.detail, fill: ink.secondary, face: labelFaces[style.detailTypeface] },
  ] as const;
  for (const { face, fill, value } of lines) {
    if (value.trim() === "") continue;
    const line = drawText(value, { x, y: baseline, fontSize: size, face, isUppercase: style.areLabelsUppercase, maxWidth, maxLines: 3, lineHeight, fill }, typeface);
    markup += line.markup;
    baseline += lineHeight + line.extraHeight;
  }
  const height = markup ? baseline - lineHeight - y : 0;
  return { markup, height };
}

function picture({ isCutOut, source }: SocialPostPhoto, { height, width, x, y }: Area, placement: "xMid" | "xMax" = "xMid") {
  const fit = isCutOut ? `${placement}YMax meet` : "xMidYMid slice";
  return `<svg x="${x}" y="${y}" width="${width}" height="${height}"><image href="${source}" width="${width}" height="${height}" preserveAspectRatio="${fit}"/></svg>`;
}

function rectangle({ height, width, x, y }: Area, fill: string) {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`;
}

/** Darkens a photo where the text lies, so that white text is readable on every photo. */
function shade(id: string, { height, width, x, y }: Area, from: readonly [number, number], direction: "down" | "up" | "right") {
  const vector = { down: 'x1="0" y1="0" x2="0" y2="1"', up: 'x1="0" y1="1" x2="0" y2="0"', right: 'x1="0" y1="0" x2="1" y2="0"' }[direction];
  return `<linearGradient id="${id}" ${vector}><stop stop-color="#000000" stop-opacity="${from[0]}"/><stop offset="1" stop-color="#000000" stop-opacity="${from[1]}"/></linearGradient><rect x="${x}" y="${y}" width="${width}" height="${height}" fill="url(#${id})"/>`;
}

type Post = { format: SocialPostFormat; text: SocialPostText; style: SocialPostStyle; ink: Ink; typeface: Typeface };

/** The logotype at the top, the headline a clear step below it, and the labels at the bottom. */
function statement(post: Post, area: Area) {
  const { format, ink, style, text, typeface } = post;
  const { headlineSize, labelSize, margin, markWidth } = format;
  const { height: labelHeight } = labels(post, labelSize, 0, 0, area.width);
  const top = area.y + scaledHeight(ink.mark, markWidth) + margin * belowLogotype;
  const bottom = area.y + area.height - labelHeight;
  const title = headline(
    text.headline,
    { ...area, y: top, height: bottom - (labelHeight ? margin * 0.6 : 0) - top },
    { style, size: headlineSize, fill: ink.primary, align: "top" },
    typeface,
  );
  return placeSvg(ink.mark, area.x, area.y, markWidth) + title.markup + labels(post, labelSize, area.x, bottom, area.width).markup;
}

/** Only the logotype and the headline, which is as large as the rest of the picture allows. */
function poster({ format, ink, style, text, typeface }: Post, area: Area) {
  const { height, margin, markWidth } = format;
  const top = area.y + scaledHeight(ink.mark, markWidth) + margin * belowLogotype;
  const title = headline(
    text.headline,
    { ...area, y: top, height: area.y + area.height - margin * belowPoster - top },
    { style, size: height, fill: ink.accent, align: "bottom" },
    typeface,
  );
  return placeSvg(ink.mark, area.x, area.y, markWidth) + title.markup;
}

/** The headline and the labels together at the bottom of a photo. */
function caption(post: Post, area: Area) {
  const { format, ink, style, text, typeface } = post;
  const { headlineSize, labelSize, margin } = format;
  const { height: labelHeight } = labels(post, labelSize, 0, 0, area.width);
  const bottom = area.y + area.height - labelHeight;
  const title = headline(
    text.headline,
    { ...area, height: area.height - (labelHeight ? labelHeight + margin * 0.6 : 0) },
    { style, size: headlineSize, fill: ink.primary, align: "bottom" },
    typeface,
  );
  return title.markup + labels(post, labelSize, area.x, bottom, area.width).markup;
}

/** Beside a profile picture: the headline and labels in the middle of the height, and the logotype at the right edge. */
function cover(post: Post, fill: string) {
  const { format, ink, style, text, typeface } = post;
  const { headlineSize, height, labelSize, margin, markWidth, width } = format;
  const x = width * 0.34;
  const area = { x, y: margin, width: width - x - margin * 2 - markWidth, height: height - margin * 2 };
  const { height: labelHeight } = labels(post, labelSize, 0, 0, area.width);
  const space = labelHeight ? labelHeight + margin * 0.5 : 0;
  const title = headline(
    text.headline,
    { ...area, height: area.height - space },
    { style, size: headlineSize, fill, align: "middle" },
    typeface,
  );
  const mark = placeSvg(ink.mark, width - margin - markWidth, (height - scaledHeight(ink.mark, markWidth)) / 2, markWidth);
  return title.markup + labels(post, labelSize, x, title.bottom + (space - labelHeight), area.width).markup + mark;
}

function photoPost(post: Post, content: Extract<SocialPostContent, { template: "photo" }>, grain: string) {
  const { format } = post;
  const { height, isCover, margin, markWidth, width } = format;
  const inset = format.inset ?? margin;
  const isWide = width > height;
  const whole = { x: 0, y: 0, width, height };
  const { background, layout, logotype, photo } = content;

  if (layout === "split" && !isCover) {
    // Behind a cut-out. Always another color than the text area, so that the cut-out ends at a real edge.
    const photoBackground = background.value === signalGreen ? offWhite : signalGreen;
    const photoArea = isWide ? { x: width / 2, y: 0, width: width / 2, height } : { x: 0, y: 0, width, height: Math.round(height * 0.5) };
    const area = isWide
      ? { x: margin, y: inset, width: width / 2 - margin * 1.5, height: height - inset * 2 }
      : { x: margin, y: photoArea.height + margin, width: width - margin * 2, height: height - photoArea.height - margin - inset };
    return rectangle(photoArea, photoBackground) + picture(photo, photoArea) + grain + statement(post, area);
  }

  const onPhoto = { ...post, ink: { primary: white, secondary: "#D6D6D6", accent: signalGreen, mark: logotype.onDark } };
  if (isCover) {
    const pictureArea = { ...whole, width: photo.isCutOut ? width - margin * 2.5 - markWidth : width };
    return picture(photo, pictureArea, "xMax") + shade("shade", whole, photo.isCutOut ? [0, 0] : [0.7, 0.5], "right") + grain + cover(onPhoto, white);
  }
  const pictureArea = photo.isCutOut ? { x: isWide ? width * 0.4 : 0, y: height * 0.06, width: isWide ? width * 0.6 : width, height: height * 0.94 } : whole;
  const textArea = { x: margin, y: height * 0.45, width: width * (isWide ? 0.62 : 1) - margin * (isWide ? 1 : 2), height: height * 0.55 - inset };
  const lower = { ...whole, y: height * 0.35, height: height * 0.65 };
  const upper = { ...whole, height: height * 0.3 };
  const mark = photo.isCutOut ? inkFor(background, logotype).mark : logotype.onDark;
  return picture(photo, pictureArea)
    + shade("shade", lower, [0, 0.9], "down")
    + (photo.isCutOut ? "" : shade("shade-top", upper, [0.45, 0], "down"))
    + grain
    + placeSvg(mark, margin, inset, markWidth)
    + caption(onPhoto, textArea);
}

/** The square behind the approved slogans. The post has the same color, and grain has to lie between the two. */
const sloganBackground = `<rect width="1200" height="1200" fill="${offWhite}"/>`;

/** The grain is a picture as large as the post. It lies on the background and the photo, never on text or logotypes. */
export function buildSocialPostSvg(format: SocialPostFormat, content: SocialPostContent, typeface: Typeface, grainSource = "") {
  const { height, isCover, margin, width } = format;
  const grain = grainSource
    ? `<image href="${grainSource}" width="${width}" height="${height}" preserveAspectRatio="none" opacity="${grainOpacity}"/>`
    : "";
  const file = (label: string, background: string, layers: string) => (
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(label)}">${rectangle({ x: 0, y: 0, width, height }, background)}${layers}</svg>`
  );

  if (content.template === "slogan") {
    const size = Math.min(width, height);
    const artwork = content.artwork.replace(sloganBackground, "");
    return file(content.label, offWhite, grain + placeSvg(artwork, (width - size) / 2, (height - size) / 2, size));
  }

  const { background, logotype, style, template } = content;
  const text = template === "poster" ? { label: "", headline: content.text.headline, detail: "" } : content.text;
  const ink = inkFor(background, logotype);
  const post = { format: { ...format, markWidth: format.markWidth * logotype.scale }, text, style, ink, typeface };
  const inset = format.inset ?? margin;
  const area = { x: margin, y: inset, width: width - margin * 2, height: height - inset * 2 };
  const label = [text.label, text.headline, text.detail].map((value) => value.trim()).filter(Boolean).join(". ") || "WOWEN";

  if (template === "photo") return file(label, background.value, photoPost(post, content, grain));
  if (isCover) return file(label, background.value, grain + cover(post, template === "poster" ? ink.accent : ink.primary));
  return file(label, background.value, grain + (template === "poster" ? poster(post, area) : statement(post, area)));
}
