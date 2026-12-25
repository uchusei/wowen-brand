/** The current logotypes, in a dark version for light backgrounds and a white version for dark ones. */
export const logotypes = {
  primary: { label: "Primary logo", file: "wowen-logo.svg", whiteFile: "wowen-logo-white.svg" },
  "wordmark-and-icon": { label: "Wordmark + icon", file: "wowen-icon-and-logo.svg", whiteFile: "wowen-icon-and-logo-white.svg" },
  icon: { label: "WOWEN icon", file: "wowen-icon.svg", whiteFile: "wowen-icon-white.svg" },
  "w-icon": { label: "WOWEN W icon", file: "wowen-w-icon.svg", whiteFile: "wowen-w-icon-white.svg" },
} as const;

export type LogotypeId = keyof typeof logotypes;
