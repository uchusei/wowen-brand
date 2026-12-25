import { pixels, type LayoutToken } from "@/lib/layout-tokens";
import { SpecTable } from "./spec-table";

/** Tokens with a size, and where each one is used. */
export function TokenTable({ label, tokens }: { label: string; tokens: readonly LayoutToken[] }) {
  return (
    <SpecTable
      isEven
      label={label}
      columns={["Token", "Size", "Where it is used"]}
      rows={tokens.map(({ token, use, value }) => ({
        name: token,
        cells: [
          <code className="text-label-12-mono" key="size">{pixels(value)}</code>,
          <span className="text-label-13" key="use">{use}</span>,
        ],
      }))}
    />
  );
}
