import { BreadcrumbsPage } from "@/components/breadcrumbs-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Breadcrumbs",
  description: "WOWEN breadcrumb navigation and collapsed path guidance.",
  path: "/breadcrumbs/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page)} />
      <BreadcrumbsPage />
    </>
  );
}
