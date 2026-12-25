import { iconCount, IconsPage } from "@/components/icons-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Icons",
  description: "The complete WOWEN icon library with exact React component names, code examples, and downloadable SVG assets.",
  path: "/icons/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page, "CollectionPage", { numberOfItems: iconCount })} />
      <IconsPage />
    </>
  );
}
