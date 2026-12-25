import { Check } from "@wowen/design-system/icons";
import { radiusScale } from "@/lib/layout-tokens";
import { stylesheetImport } from "@/lib/package";
import { neutralScale } from "@/lib/palette";
import { ComponentImplementation } from "./component-implementation";
import { ComponentSection } from "./component-section";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";
import { SpecTable } from "./spec-table";
import { ThemeColorValue } from "./theme-color-value";
import { TokenTable } from "./token-table";

const surfaces = [
  { name: "Primary", token: "--wowen-surface-primary", light: "N000", dark: "N900", use: "Cards, fields, lists, and dialogs" },
  { name: "Secondary", token: "--wowen-surface-secondary", light: "N050", dark: "N800", use: "The page behind them" },
  { name: "Tertiary", token: "--wowen-surface-tertiary", light: "N100", dark: "N700", use: "Hovered rows and disabled fields" },
] as const;

const elevations = [
  { name: "Border", token: "--wowen-shadow-border", use: "Cards and fields, which lie flat on the page" },
  { name: "Button", token: "--wowen-shadow-button", use: "Things to press, such as pills" },
  { name: "Popover", token: "--wowen-shadow-popover", use: "Lists that open above the page" },
  { name: "Modal", token: "--wowen-shadow-modal", use: "Dialogs that take over the page" },
] as const;

const usageCode = `${stylesheetImport}

.menu {
  padding: var(--wowen-space-1-5);
  background: var(--wowen-surface-primary);
  border-radius: var(--wowen-radius-dialog);
  box-shadow: var(--wowen-shadow-popover);
}

.menu-item {
  border-radius: var(--wowen-radius-small);
}`;

function neutral(label: string) {
  const color = neutralScale.find((item) => item.label === label);
  if (!color) throw new Error(`Unknown neutral color: ${label}`);
  return `${label} · ${color.value}`;
}

/** Shapes that show one property each, named like the badges and buttons on their own pages. */
function Shapes({ kind, names }: { kind: "radius" | "surface" | "shadow"; names: readonly string[] }) {
  return (
    <div className="component-preview shape-row">
      {names.map((name) => <span className="shape-example text-label-14" data-shape={`${kind}-${name.toLowerCase()}`} key={name}>{name}</span>)}
    </div>
  );
}

export function RadiusAndMaterialsPage() {
  return (
    <>
      <PageIntro title="Radius and materials">Corners, surfaces, and shadows that show what belongs together and what lies on top.</PageIntro>

      <ComponentSection id="radius" title="Radius" description="Four radii cover every shape. The larger the area, the larger the radius.">
        <div className="example-stack">
          <Shapes kind="radius" names={radiusScale.map(({ name }) => name)} />
          <TokenTable label="Radius" tokens={radiusScale} />
        </div>
      </ComponentSection>

      <ComponentSection
        id="nested-corners"
        title="Nested corners"
        description="Subtract the distance between two corners from the outer radius to get the inner one. In a list, 12 pixels outside and a distance of 6 give 6 pixels inside."
      >
        <div className="component-preview">
          <div className="nested-list text-label-14" aria-hidden="true">
            <span data-active="true">Design<Check /></span>
            <span>Engineering</span>
            <span>Operations</span>
          </div>
        </div>
      </ComponentSection>

      <ComponentSection
        id="surfaces"
        title="Surfaces"
        description="Three surfaces separate the levels of a page. Each one has a light and a dark color, and changes with the theme."
      >
        <div className="example-stack">
          <Shapes kind="surface" names={surfaces.map(({ name }) => name)} />
          <SpecTable
            isEven
            label="Surfaces"
            columns={["Token", "Values", "Where it is used"]}
            rows={surfaces.map(({ dark, light, token, use }) => ({
              name: token,
              cells: [
                <ThemeColorValue light={neutral(light)} dark={neutral(dark)} key="values" />,
                <span className="text-label-13" key="use">{use}</span>,
              ],
            }))}
          />
        </div>
      </ComponentSection>

      <ComponentSection
        id="elevation"
        title="Elevation"
        description="A shadow says how far something is above the page. Most things lie flat and only have a border."
      >
        <div className="example-stack">
          <Shapes kind="shadow" names={elevations.map(({ name }) => name)} />
          <SpecTable
            isEven
            label="Elevation"
            columns={["Token", "Where it is used"]}
            rows={elevations.map(({ token, use }) => ({ name: token, cells: [<span className="text-label-13" key="use">{use}</span>] }))}
          />
        </div>
      </ComponentSection>

      <ComponentImplementation examples={[{ code: usageCode, label: "Radius and materials" }]} />

      <PagePagination current="/radius-and-materials/" />
    </>
  );
}
