import { LoadingDots } from "@wowen/design-system";
import { componentExamples } from "@/lib/component-examples";
import { ComponentImplementation } from "./component-implementation";
import { ComponentSection } from "./component-section";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";
import { SectionHeading } from "./section-heading";

export function LoadingDotsPage() {
  return (
    <>
      <PageIntro title="Loading dots">Indicate a short indeterminate action running in the background.</PageIntro>

      <ComponentSection id="default" title="Default" description="Use the default four-pixel dots when the indicator sits next to standard interface copy.">
        <div className="component-preview"><LoadingDots /></div>
      </ComponentSection>

      <ComponentSection id="with-text" title="With text" description="Pair the dots with a specific present-tense label. The text explains what is happening; the dots remain decorative.">
        <div className="component-preview">
          <span className="text-label-16 text-weight-medium" aria-live="polite">Saving <LoadingDots /></span>
        </div>
      </ComponentSection>

      <ComponentImplementation examples={componentExamples.loadingDots} />

      <section>
        <div className="guideline-copy">
          <SectionHeading id="best-practices">Best practices</SectionHeading>
          <ul className="usage-list text-copy-16">
            <li>Use Loading dots for short waits such as Saving, Building, or Uploading.</li>
            <li>Use a skeleton for layout placeholders, progress for known completion, and a spinner for icon-sized waits.</li>
            <li>Do not place dots after a completed verb such as Saved.</li>
            <li>Honor reduced-motion preferences and do not pair the dots with another animation on the same line.</li>
          </ul>
        </div>
      </section>

      <PagePagination current="/loading-dots/" />
    </>
  );
}
