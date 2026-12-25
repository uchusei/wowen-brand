import { IntroductionPage } from "@/components/introduction-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Introduction",
  description: "Install the WOWEN design system and use its styles, icons, and components in an application.",
  path: "/introduction/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page)} />
      <IntroductionPage />
    </>
  );
}
