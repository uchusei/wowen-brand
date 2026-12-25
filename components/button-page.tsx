import { Button, LoadingDots } from "@wowen/design-system";
import { ArrowRight, Plus } from "@wowen/design-system/icons";
import { componentExamples } from "@/lib/component-examples";
import { ComponentImplementation } from "./component-implementation";
import { ComponentSection } from "./component-section";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";

export function ButtonPage() {
  return (
    <>
      <PageIntro title="Button">Trigger a clear action or event.</PageIntro>

      <ComponentSection id="sizes" title="Sizes">
        <div className="component-preview example-row">
          <Button size="small">Small</Button>
          <Button>Medium</Button>
          <Button size="large">Large</Button>
        </div>
      </ComponentSection>

      <ComponentSection id="hierarchy" title="Hierarchy">
        <div className="component-preview example-row">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="tertiary">Tertiary</Button>
        </div>
      </ComponentSection>

      <ComponentSection id="icons" title="Icons">
        <div className="component-preview example-row">
          <Button variant="secondary"><Plus />Create</Button>
          <Button variant="secondary">Continue<ArrowRight /></Button>
          <Button variant="secondary" iconOnly aria-label="Create"><Plus /></Button>
        </div>
      </ComponentSection>

      <ComponentSection id="states" title="States">
        <div className="component-preview example-row">
          <Button disabled>Disabled</Button>
          <Button aria-label="Saving" disabled>Saving<LoadingDots /></Button>
        </div>
      </ComponentSection>

      <ComponentImplementation examples={componentExamples.button} />

      <PagePagination current="/button/" />
    </>
  );
}
