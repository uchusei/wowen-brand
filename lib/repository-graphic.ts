import { circularPicture } from "./svg.ts";
import { drawText, type TextBlock } from "./svg-text.ts";
import type { Typeface } from "./typeface.ts";

export type RepositoryGraphicTemplate = "default" | "two-authors" | "double";

export type RepositoryGraphicText = {
  category: string;
  title: string;
  description: string;
  ownerName: string;
  ownerRole: string;
  secondOwnerName: string;
  secondOwnerRole: string;
  headline: string;
  subline: string;
};

/** The author photos are finished pictures from flattenPortrait. */
export type RepositoryGraphicImages = {
  ownerPhoto: string;
  secondOwnerPhoto: string;
  primaryVisual: string;
  secondaryVisual: string;
};

type RepositoryGraphicOptions = {
  template: RepositoryGraphicTemplate;
  sourceSvg: string;
  text: RepositoryGraphicText;
  images: RepositoryGraphicImages;
  typeface: Typeface;
};

/** Replaces one self-closing element. The templates are fixed files, so a missing marker is a programming error. */
function replaceElement(svg: string, marker: string, replacement: string) {
  const start = svg.indexOf(marker);
  if (start === -1) throw new Error(`The repository template no longer contains ${marker}`);
  const end = svg.indexOf("/>", start) + 2;
  return `${svg.slice(0, start)}${replacement}${svg.slice(end)}`;
}

type TextLine = Omit<TextBlock, "fill" | "lineHeight" | "maxLines">;

function textLine(value: string, line: TextLine, fill: string, typeface: Typeface) {
  return drawText(value, { ...line, fill, maxLines: 1, lineHeight: 0 }, typeface).markup;
}

function portrait(photo: string, x: number, y: number, size: number, id: string) {
  return `<g data-editable="${id}">${circularPicture(`wowen-${id}-clip`, photo, x, y, size)}</g>`;
}

/** Each marker starts the part of the original artwork that the edited content replaces. */
const markers = {
  default: {
    project: ['<path d="M81.464 442V407.92', '<path d="M83.4 526V469.2'],
    owner: '<path d="M200.634 855V841.51',
    ownerPhoto: '<rect x="112" y="830" width="59" height="59"',
  },
  "two-authors": {
    project: ['<path d="M78.008 442L90.44 407.92', '<path d="M106.36 527.28'],
    owner: '<path d="M173.628 844.632V834.32',
    ownerPhoto: '<path d="M150.974 825.523H105.875',
    secondOwner: '<path d="M537.792 844.634V834.323',
    secondOwnerPhoto: '<path d="M515.138 825.523H470.039',
  },
  double: {
    message: '<path d="M413.082 1695.28',
    owner: '<path d="M200.634 855V841.51',
    ownerPhoto: '<rect x="112" y="830" width="59" height="59"',
    lowerArtwork: ['<path d="M689.702 1285.01', '<path d="M645.499 1427.66', '<path d="M824.31 1411.58'],
  },
} as const;

const primaryVisualMarker = '<rect x="933.719" y="223.406" width="877.408" height="538.845"';

function authorText(name: string, role: string, layout: { x: number; y: number; scale: number; maxWidth: number }, id: string, typeface: Typeface) {
  const { x, y, scale, maxWidth } = layout;
  return `<g data-editable="${id}">${textLine(name, { x, y, fontSize: 19 * scale, face: "medium", maxWidth }, "#FFFFFF", typeface)}${textLine(role, { x, y: y + 18 * scale, fontSize: 15 * scale, face: "light", maxWidth }, "#FFFFFF", typeface)}</g>`;
}

function projectText(text: RepositoryGraphicText, typeface: Typeface) {
  const category = textLine(text.category, { x: 77, y: 442, fontSize: 48, face: "light", maxWidth: 725 }, "#000000", typeface);
  const title = drawText(text.title, { x: 77, y: 526, fontSize: 80, face: "semibold", maxWidth: 725, maxLines: 2, lineHeight: 80, fill: "#000000" }, typeface);
  const description = drawText(text.description, {
    x: 77,
    y: 603 + title.extraHeight,
    fontSize: 64,
    face: "regular",
    maxWidth: 725,
    maxLines: 2,
    lineHeight: 68,
    fill: "#000000",
  }, typeface);
  return `<g data-editable="project">${category}${title.markup}${description.markup}</g>`;
}

function messageText(text: RepositoryGraphicText, typeface: Typeface) {
  return `<g data-editable="message">${textLine(text.headline, { x: 754.7, y: 1694, fontSize: 80, face: "semibold", maxWidth: 1350, anchor: "middle" }, "#000000", typeface)}${textLine(text.subline, { x: 755.8, y: 1771, fontSize: 64, face: "regular", maxWidth: 1350, anchor: "middle" }, "#000000", typeface)}</g>`;
}

export function buildRepositoryGraphicSvg({ template, sourceSvg, text, images, typeface }: RepositoryGraphicOptions) {
  let svg = sourceSvg;
  const isTwoAuthors = template === "two-authors";

  const ownerLayout = isTwoAuthors
    ? { x: 172.38, y: 844.63, scale: 0.7644, maxWidth: 232 }
    : { x: 199, y: 855, scale: 1, maxWidth: 302 };
  svg = replaceElement(svg, markers[template].owner, authorText(text.ownerName, text.ownerRole, ownerLayout, "owner", typeface));
  if (images.ownerPhoto) {
    const photo = isTwoAuthors
      ? portrait(images.ownerPhoto, 105.875, 825.523, 45.099, "owner-photo")
      : portrait(images.ownerPhoto, 112, 830, 59, "owner-photo");
    svg = replaceElement(svg, markers[template].ownerPhoto, photo);
  }

  if (template === "two-authors") {
    const { secondOwner, secondOwnerPhoto } = markers[template];
    const layout = { x: 536.55, y: 844.63, scale: 0.7644, maxWidth: 150 };
    svg = replaceElement(svg, secondOwner, authorText(text.secondOwnerName, text.secondOwnerRole, layout, "second-owner", typeface));
    if (images.secondOwnerPhoto) {
      svg = replaceElement(svg, secondOwnerPhoto, portrait(images.secondOwnerPhoto, 470.039, 825.523, 45.099, "second-owner-photo"));
    }
  }

  if (template === "double") {
    const { lowerArtwork, message } = markers[template];
    svg = replaceElement(svg, message, messageText(text, typeface));
    if (images.secondaryVisual) {
      const [first, ...rest] = lowerArtwork;
      svg = replaceElement(svg, first, `<g data-editable="secondary-visual"><clipPath id="wowen-secondary-visual-clip"><rect x="535" y="1062" width="442" height="442" rx="108.49"/></clipPath><image href="${images.secondaryVisual}" x="535" y="1062" width="442" height="442" preserveAspectRatio="xMidYMid slice" clip-path="url(#wowen-secondary-visual-clip)"/></g>`);
      for (const marker of rest) svg = replaceElement(svg, marker, "");
    }
  } else {
    const [category, copy] = markers[template].project;
    svg = replaceElement(svg, category, projectText(text, typeface));
    svg = replaceElement(svg, copy, "");
  }

  if (images.primaryVisual) {
    svg = replaceElement(svg, primaryVisualMarker, `<svg data-editable="primary-visual" x="933.719" y="223.406" width="877.408" height="538.845"><image href="${images.primaryVisual}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"/></svg>`);
  }

  return svg;
}
