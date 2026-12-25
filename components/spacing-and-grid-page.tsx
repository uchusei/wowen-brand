import { Button, TextField } from "@wowen/design-system";
import { pageLayout, pixels, proximity, spacingScale } from "@/lib/layout-tokens";
import { stylesheetImport } from "@/lib/package";
import { ComponentImplementation } from "./component-implementation";
import { ComponentSection } from "./component-section";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";
import { SpecTable } from "./spec-table";
import { TokenTable } from "./token-table";

const breakpoints = [
  { name: "Small", value: "Up to 600 px", padding: "24 px", layout: "One column. Navigation in a menu." },
  { name: "Medium", value: "601–960 px", padding: "40 px", layout: "One or two columns. Navigation in a menu." },
  { name: "Large", value: "961–1279 px", padding: "48 px", layout: "Up to four columns. Navigation in a menu." },
  { name: "Wide", value: "From 1280 px", padding: "48 px", layout: "Up to four columns. Navigation beside the content." },
];

const columnCounts = [1, 2, 3, 4] as const;

const usageCode = `${stylesheetImport}

.settings {
  max-width: var(--wowen-content-width);
  padding: var(--wowen-page-padding);
}

.settings-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wowen-space-6);
}

@media (max-width: 37.5rem) {
  .settings-fields { grid-template-columns: minmax(0, 1fr); }
}`;

export function SpacingAndGridPage() {
  return (
    <>
      <PageIntro title="Spacing and grid">The distances and the page layout that give WOWEN its rhythm.</PageIntro>

      <ComponentSection
        id="spacing-scale"
        title="Spacing scale"
        description="Distances inside and between components come from this scale. It is built on steps of 4 pixels, with a few half steps for small controls."
      >
        <SpecTable
          label="Spacing scale"
          columns={["Token", "Preview", "Size / where it is used"]}
          rows={spacingScale.map(({ token, use, value }) => ({
            name: token,
            cells: [
              <span className="space-bar" data-space={token.replace("--wowen-space-", "")} key="preview" />,
              <span className="spec-value" key="value">
                <code className="text-label-12-mono">{pixels(value)}</code>
                <span className="text-label-13 text-color-secondary">{use}</span>
              </span>,
            ],
          }))}
        />
      </ComponentSection>

      <ComponentSection
        id="proximity"
        title="Proximity"
        description="The closer two things belong together, the smaller the distance. The distance inside a group is always smaller than the distance around it."
      >
        <div className="example-stack">
          <div className="component-preview">
            <div className="component-fieldset form-section proximity-example">
              <TextField label="Name" autoComplete="off" defaultValue="Emma Hager" />
              <TextField label="Role" autoComplete="off" defaultValue="Product Lead" />
              <div><Button>Save changes</Button></div>
            </div>
          </div>
          <TokenTable label="Proximity" tokens={proximity} />
        </div>
      </ComponentSection>

      <ComponentSection
        id="page-layout"
        title="Page layout"
        description="Navigation and content share one centered page. Thin lines separate the areas instead of shadows or empty space."
      >
        <div className="example-stack">
          <div className="component-preview" aria-hidden="true">
            <div className="page-layout-example">
              <span className="text-label-13">Navigation</span>
              <span className="page-layout-content"><span className="text-label-13">Content</span></span>
            </div>
          </div>
          <TokenTable label="Page layout" tokens={pageLayout} />
        </div>
      </ComponentSection>

      <ComponentSection
        id="columns"
        title="Columns"
        description="Divide the content into one to four equal columns with 24 pixels between them. Use as few columns as the content needs."
      >
        <div className="component-preview">
          <div className="column-examples">
            {columnCounts.map((count) => (
              <div className="column-example" data-columns={count} key={count}>
                {Array.from({ length: count }, (_, index) => (
                  <span className="text-label-12-mono" key={index}>{index + 1}/{count}</span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </ComponentSection>

      <ComponentSection
        id="breakpoints"
        title="Breakpoints"
        description="The layout changes at three widths. The page padding token follows by itself."
      >
        <SpecTable
          isEven
          label="Breakpoints"
          columns={["Screen", "Width / page padding", "Layout"]}
          rows={breakpoints.map(({ layout, name, padding, value }) => ({
            name,
            cells: [
              <code className="text-label-12-mono" key="width">{value} / {padding}</code>,
              <span className="text-label-13" key="layout">{layout}</span>,
            ],
          }))}
        />
      </ComponentSection>

      <ComponentImplementation examples={[{ code: usageCode, label: "Spacing and grid" }]} />

      <PagePagination current="/spacing-and-grid/" />
    </>
  );
}
