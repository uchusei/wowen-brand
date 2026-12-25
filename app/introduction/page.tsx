import { IntroductionPage } from "@/components/introduction-page";
import { StructuredData } from "@/components/structured-data";
import { homeHref } from "@/lib/navigation";
import { pageMetadata } from "@/lib/page-metadata";
import { homeTitle } from "@/lib/site";
import { pageStructuredData, websiteStructuredData } from "@/lib/structured-data";

/** The start page shows this page too, and its address is the one search engines should list. */
const page = {
  title: "Introduction",
  fullTitle: homeTitle,
  description: "The WOWEN brand and the design system behind every WOWEN application: logotypes, colors, typography, icons, and components.",
  path: homeHref,
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={websiteStructuredData} />
      <StructuredData data={pageStructuredData(page)} />
      <IntroductionPage />
    </>
  );
}
