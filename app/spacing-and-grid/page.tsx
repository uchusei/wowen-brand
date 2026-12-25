import { SpacingAndGridPage } from "@/components/spacing-and-grid-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Spacing and grid",
  description: "The WOWEN spacing scale, page layout, columns, and breakpoints.",
  path: "/spacing-and-grid/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page)} />
      <SpacingAndGridPage />
    </>
  );
}
