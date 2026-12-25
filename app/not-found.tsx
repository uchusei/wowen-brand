import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@wowen/design-system";
import { ArrowRight } from "@wowen/design-system/icons";
import { PageIntro } from "@/components/page-intro";
import { homeHref } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page does not exist in the WOWEN Brand Guidelines.",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <PageIntro
      title="Page not found"
      action={(
        <div className="download-row">
          <Button as={Link} href={homeHref}>
            Go to the start page<ArrowRight />
          </Button>
        </div>
      )}
    >
      This address does not match a published guideline. Use the menu or search to find the right page.
    </PageIntro>
  );
}
