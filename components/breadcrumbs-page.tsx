import Link from "next/link";
import { Breadcrumbs } from "@wowen/design-system";
import { componentExamples } from "@/lib/component-examples";
import { ComponentImplementation } from "./component-implementation";
import { ComponentSection } from "./component-section";
import { PageIntro } from "./page-intro";
import { PagePagination } from "./page-pagination";

const path = [
  { label: "Home", href: "/" },
  { label: "Components", href: "/inputs/" },
  { label: "Breadcrumbs", href: "/breadcrumbs/" },
];

const longPath = [
  { label: "Home", href: "/" },
  { label: "Foundations", href: "/logotypes/" },
  { label: "Applications", href: "/email-signature/" },
  { label: "Components", href: "/inputs/" },
  { label: "Breadcrumbs", href: "/breadcrumbs/" },
];

export function BreadcrumbsPage() {
  return (
    <>
      <PageIntro title="Breadcrumbs">Show the current page within a hierarchy.</PageIntro>

      <ComponentSection id="default" title="Default">
        <div className="component-preview example-start">
          <Breadcrumbs aria-label="Default breadcrumb" items={path} linkAs={Link} />
        </div>
      </ComponentSection>

      <ComponentSection id="collapsed" title="Collapsed path" description="Collapse intermediate levels when the full path would compete with the page title.">
        <div className="component-preview example-start">
          <Breadcrumbs aria-label="Collapsed breadcrumb" items={longPath} collapsed linkAs={Link} />
        </div>
      </ComponentSection>

      <ComponentImplementation examples={componentExamples.breadcrumbs} />

      <PagePagination current="/breadcrumbs/" />
    </>
  );
}
