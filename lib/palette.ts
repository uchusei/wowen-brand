export type PaletteColor = {
  label: string;
  /** Name of the design token in design-system/tokens.css. The token policy check verifies that both values agree. */
  token: `--wowen-${string}`;
  value: string;
  className: string;
  role?: string;
  /** Theme for text that is placed on the color. Light is the default. */
  theme?: "dark" | "light";
};

/** Single source for every color shown or used by the site. */
export const primaryColors: readonly PaletteColor[] = [
  { label: "WOWEN Black", token: "--wowen-black", role: "Core brand color", value: "#171717", className: "color-fill-black", theme: "dark" },
  { label: "White", token: "--wowen-white", role: "High-contrast base", value: "#FFFFFF", className: "color-fill-white" },
  { label: "Neutral Gray", token: "--wowen-gray", role: "Borders and dividers", value: "#EBEBEB", className: "color-fill-gray" },
  { label: "Off White", token: "--wowen-off-white", role: "Canvas and subtle surface", value: "#FAFAFA", className: "color-fill-off-white" },
  { label: "Signal Green", token: "--wowen-signal-green", role: "Signature accent", value: "#91FF6A", className: "color-fill-signal-green" },
];

export const neutralScale: readonly PaletteColor[] = [
  { label: "N000", token: "--wowen-neutral-000", value: "#FFFFFF", className: "color-fill-n000" },
  { label: "N050", token: "--wowen-neutral-050", value: "#FAFAFA", className: "color-fill-n050" },
  { label: "N100", token: "--wowen-neutral-100", value: "#F5F5F5", className: "color-fill-n100" },
  { label: "N200", token: "--wowen-neutral-200", value: "#EBEBEB", className: "color-fill-n200" },
  { label: "N300", token: "--wowen-neutral-300", value: "#D6D6D6", className: "color-fill-n300" },
  { label: "N400", token: "--wowen-neutral-400", value: "#A3A3A3", className: "color-fill-n400" },
  { label: "N500", token: "--wowen-neutral-500", value: "#737373", className: "color-fill-n500" },
  { label: "N600", token: "--wowen-neutral-600", value: "#525252", className: "color-fill-n600", theme: "dark" },
  { label: "N700", token: "--wowen-neutral-700", value: "#333333", className: "color-fill-n700", theme: "dark" },
  { label: "N800", token: "--wowen-neutral-800", value: "#242424", className: "color-fill-n800", theme: "dark" },
  { label: "N900", token: "--wowen-neutral-900", value: "#171717", className: "color-fill-n900", theme: "dark" },
];

/** The value of a neutral color, by its label. */
export function neutralColor(label: string) {
  const color = neutralScale.find((item) => item.label === label);
  if (!color) throw new Error(`Unknown neutral color: ${label}`);
  return color.value;
}

export const greenScale: readonly PaletteColor[] = [
  { label: "G700", token: "--wowen-green-700", value: "#91FF6A", className: "color-fill-g700" },
  { label: "G600", token: "--wowen-green-600", value: "#A2FF84", className: "color-fill-g600" },
  { label: "G500", token: "--wowen-green-500", value: "#B3FF9A", className: "color-fill-g500" },
  { label: "G400", token: "--wowen-green-400", value: "#C2FFAF", className: "color-fill-g400" },
  { label: "G300", token: "--wowen-green-300", value: "#D1FEC3", className: "color-fill-g300" },
  { label: "G200", token: "--wowen-green-200", value: "#DFFDD6", className: "color-fill-g200" },
  { label: "G100", token: "--wowen-green-100", value: "#EDFCE8", className: "color-fill-g100" },
  { label: "G050", token: "--wowen-green-050", value: "#FAFAFA", className: "color-fill-g050" },
];

export const syntaxColors: readonly PaletteColor[] = [
  { label: "Violet 700", token: "--wowen-syntax-violet-700", role: "Tags and keywords — Light mode", value: "#6B3FD4", className: "color-fill-syntax-violet-700", theme: "dark" },
  { label: "Blue 700", token: "--wowen-syntax-blue-700", role: "Attributes and properties — Light mode", value: "#005EA8", className: "color-fill-syntax-blue-700", theme: "dark" },
  { label: "Berry 700", token: "--wowen-syntax-berry-700", role: "Strings and values — Light mode", value: "#A22F5D", className: "color-fill-syntax-berry-700", theme: "dark" },
  { label: "Violet 300", token: "--wowen-syntax-violet-300", role: "Tags and keywords — Dark mode", value: "#BCA7FF", className: "color-fill-syntax-violet-300" },
  { label: "Blue 300", token: "--wowen-syntax-blue-300", role: "Attributes and properties — Dark mode", value: "#79C8FF", className: "color-fill-syntax-blue-300" },
  { label: "Berry 300", token: "--wowen-syntax-berry-300", role: "Strings and values — Dark mode", value: "#FF9EB8", className: "color-fill-syntax-berry-300" },
];
