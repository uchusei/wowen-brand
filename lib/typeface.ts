import type { Font } from "opentype.js";

/** The weights of Geist and Geist Mono that the image tools use. */
export type Face = "light" | "regular" | "medium" | "semibold" | "mono-regular" | "mono-semibold";

/** Measures and draws both WOWEN typefaces without needing them to be installed where the result is opened. */
export type Typeface = {
  measure: (text: string, fontSize: number, face: Face) => number;
  /** SVG path data for one line, with the baseline starting at x, y. */
  outline: (text: string, x: number, y: number, fontSize: number, face: Face) => string;
  /** Characters that Geist cannot draw, such as emoji. They are left out of the outlines. */
  missing: (text: string) => string[];
};

export const typefaceFiles: Record<Face, string> = {
  light: "Geist-Light.ttf",
  regular: "Geist-Regular.ttf",
  medium: "Geist-Medium.ttf",
  semibold: "Geist-SemiBold.ttf",
  "mono-regular": "GeistMono-Regular.ttf",
  "mono-semibold": "GeistMono-SemiBold.ttf",
};

const faces = Object.keys(typefaceFiles) as Face[];

/** Emoji are built from several code points, so text is read one visible character at a time. */
function characters(text: string) {
  return [...new Intl.Segmenter().segment(text.normalize("NFC"))].map(({ segment }) => segment);
}

function createTypeface(fonts: Record<Face, Font>): Typeface {
  const canDraw = (character: string, face: Face) => [...character].every((point) => /\s/.test(point) || fonts[face].charToGlyphIndex(point) > 0);
  const drawable = (text: string, face: Face) => characters(text).filter((character) => canDraw(character, face)).join("");
  return {
    measure: (text, fontSize, face) => fonts[face].getAdvanceWidth(drawable(text, face), fontSize),
    outline: (text, x, y, fontSize, face) => fonts[face].getPath(drawable(text, face), x, y, fontSize).toPathData(2),
    missing: (text) => [...new Set(characters(text).filter((character) => !canDraw(character, "regular") || !canDraw(character, "mono-regular")))],
  };
}

let typeface: Promise<Typeface> | undefined;

async function fetchTypeface() {
  const [{ parse }, ...files] = await Promise.all([
    import("opentype.js"),
    ...faces.map(async (face) => {
      const response = await fetch(`/downloads/fonts/${typefaceFiles[face]}`);
      if (!response.ok) throw new Error(`Could not load ${typefaceFiles[face]}`);
      return response.arrayBuffer();
    }),
  ]);
  return createTypeface(Object.fromEntries(faces.map((face, index) => [face, parse(files[index])])) as Record<Face, Font>);
}

/** Loads the typefaces once per visit, and again if the first attempt failed. */
export function loadTypeface() {
  typeface ??= fetchTypeface().catch((error: unknown) => {
    typeface = undefined;
    throw error;
  });
  return typeface;
}
