import { BadgePage } from "@/components/badge-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Badge and pill",
  description: "WOWEN badge and pill component variants, sizes, and icon usage.",
  path: "/badge-and-pill/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page)} />
      <BadgePage />
    </>
  );
}
