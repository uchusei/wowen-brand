import { fetchDataUrl, fetchText } from "./browser-files";
import { logotypes, type LogotypeId } from "./logotypes";
import { grainPicture, styledPhoto } from "./photo-style";
import { defaultPortrait } from "./portrait-image";
import { slogans, type SloganId } from "./slogans";
import { buildSocialPostSvg, type SocialPostLogotype, type SocialPostPhoto } from "./social-post";
import { loadTypeface, type Typeface } from "./typeface";

/** Everything that draws a post. */
export type SocialPostAssets = {
  buildSvg: typeof buildSocialPostSvg;
  grainPicture: typeof grainPicture;
  logotypes: Record<LogotypeId, SocialPostLogotype>;
  portrait: SocialPostPhoto;
  slogans: Record<SloganId, string>;
  styledPhoto: typeof styledPhoto;
  typeface: Typeface;
};

/** Width in relation to the W icon, so that every logotype looks equally large. */
const logotypeScales: Record<LogotypeId, number> = { primary: 1.9, "wordmark-and-icon": 2.3, icon: 0.85, "w-icon": 1 };

async function loadLogotypes() {
  const loaded = await Promise.all((Object.keys(logotypes) as LogotypeId[]).map(async (id) => {
    const { file, whiteFile } = logotypes[id];
    const [onLight, onDark] = await Promise.all([fetchText(`/downloads/${file}`), fetchText(`/downloads/${whiteFile}`)]);
    return [id, { onLight, onDark, scale: logotypeScales[id] }] as const;
  }));
  return Object.fromEntries(loaded) as Record<LogotypeId, SocialPostLogotype>;
}

async function loadSlogans() {
  const loaded = await Promise.all(slogans.map(async ({ id, file }) => [id, await fetchText(`/downloads/slogans/${file}`)] as const));
  return Object.fromEntries(loaded) as Record<SloganId, string>;
}

export async function loadSocialPostAssets(): Promise<SocialPostAssets> {
  const [typeface, portrait, loadedLogotypes, loadedSlogans] = await Promise.all([
    loadTypeface(),
    fetchDataUrl(defaultPortrait),
    loadLogotypes(),
    loadSlogans(),
  ]);
  return {
    buildSvg: buildSocialPostSvg,
    grainPicture,
    logotypes: loadedLogotypes,
    portrait: { source: portrait, isCutOut: true },
    slogans: loadedSlogans,
    styledPhoto,
    typeface,
  };
}
