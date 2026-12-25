import Link from "next/link";
import { Badge, Pill } from "@wowen/design-system";
import { ArrowRight, Check } from "@wowen/design-system/icons";
import { componentExamples } from "@/lib/component-examples";
import { ComponentImplementation } from "./component-implementation";
import { ComponentSection } from "./component-section";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";

export function BadgePage() {
  return (
    <>
      <PageIntro title="Badge and pill">Compact labels for status and category, plus interactive pills for actions.</PageIntro>

      <ComponentSection id="variants" title="Variants">
        <div className="component-preview badge-preview-grid">
          <Badge>Neutral</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="signal">Signal</Badge>
          <Badge variant="inverse">Inverse</Badge>
        </div>
      </ComponentSection>

      <ComponentSection id="sizes" title="Sizes">
        <div className="component-preview example-row">
          <Badge size="small">Small</Badge>
          <Badge>Medium</Badge>
          <Badge size="large">Large</Badge>
        </div>
      </ComponentSection>

      <ComponentSection id="with-icons" title="With icons">
        <div className="component-preview example-row">
          <Badge variant="signal"><Check />Ready</Badge>
          <Badge variant="outline">View details<ArrowRight /></Badge>
        </div>
      </ComponentSection>

      <ComponentSection id="pill" title="Pill" description="Use a pill only when the element is interactive.">
        <div className="component-preview example-row">
          <Pill as={Link} href="/colors/">View colors<ArrowRight /></Pill>
          <Pill as={Link} href="/typography/" variant="signal">Typography<ArrowRight /></Pill>
        </div>
      </ComponentSection>

      <ComponentImplementation examples={componentExamples.badge} />

      <PagePagination current="/badge-and-pill/" />
    </>
  );
}
