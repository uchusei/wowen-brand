import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTypescript,
  {
    ignores: [".next/**", "out/**", "public/**", "next-env.d.ts", "design-system/dist/**", "design-system/src/icons/generated/**"],
  },
  {
    // The site is a static export of SVG artwork, which next/image does not optimize.
    rules: { "@next/next/no-img-element": "off" },
  },
];

export default config;
