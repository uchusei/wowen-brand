import designSystem from "@wowen/design-system/package.json" with { type: "json" };
import { siteUrl } from "./site.ts";

/** npm pack names the file after the package and its version. Every version keeps its own address. */
export const packageFile = `wowen-design-system-${designSystem.version}.tgz`;
export const packagePath = `/downloads/${packageFile}`;
export const installCommand = `npm install ${siteUrl}${packagePath}`;
export const stylesheetImport = `import "@wowen/design-system/styles.css";`;
