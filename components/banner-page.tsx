import Link from "next/link";
import { Banner, Button } from "@wowen/design-system";
import { ArrowRight } from "@wowen/design-system/icons";
import { componentExamples } from "@/lib/component-examples";
import { ComponentImplementation } from "./component-implementation";
import { ComponentSection } from "./component-section";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";

export function BannerPage() {
  return (
    <>
      <PageIntro title="Banner">A full-width message for a timely announcement or status.</PageIntro>

      <ComponentSection id="default" title="Default">
        <div className="component-preview">
          <div className="banner-stack">
            <Banner
              aria-label="Announcement"
              title="New"
              action={<Button as={Link} href="/repository-graphics/" variant="secondary">View templates<ArrowRight /></Button>}
            >
              Repository templates are available.
            </Banner>
          </div>
        </div>
      </ComponentSection>

      <ComponentSection id="variants" title="Variants">
        <div className="component-preview">
          <div className="banner-stack">
            <Banner aria-label="Neutral status" title="Scheduled">Maintenance begins at 21:00.</Banner>
            <Banner aria-label="Success status" title="Published" variant="signal">The latest guidelines are live.</Banner>
            <Banner aria-label="Important status" title="Important" variant="inverse">Review access before sharing.</Banner>
          </div>
        </div>
      </ComponentSection>

      <ComponentImplementation examples={componentExamples.banner} />

      <PagePagination current="/banner/" />
    </>
  );
}
