"use client";

import { Pill } from "@wowen/design-system";
import { Check, Copy } from "@wowen/design-system/icons";
import { greenScale, neutralScale, primaryColors } from "@/lib/palette";
import { PagePagination } from "./page-pagination";
import { useCopyFeedback } from "./use-copy-feedback";

const colorTokenNames = [...primaryColors, ...neutralScale, ...[...greenScale].reverse()].map(({ token }) => token);

function CopyColorTokens() {
  const { copied, copy } = useCopyFeedback();

  const copyTokens = () => {
    const rootStyles = getComputedStyle(document.documentElement);
    const declarations = colorTokenNames.map((name) => `  ${name}: ${rootStyles.getPropertyValue(name).trim()};`);
    void copy(`:root {\n${declarations.join("\n")}\n}`);
  };

  return (
    <Pill data-copied={copied ? "true" : "false"} onClick={copyTokens}>
      {copied ? <Check /> : <Copy />}
      {copied ? "Color tokens copied" : "Copy color tokens"}
    </Pill>
  );
}

export function ColorPageFooter() {
  return <PagePagination current="/colors/" action={<CopyColorTokens />} />;
}
