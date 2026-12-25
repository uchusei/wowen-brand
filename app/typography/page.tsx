import { TypographyPage } from "@/components/typography-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Typography",
  description: "The official WOWEN typefaces, type scale, hierarchy, and implementation guidance.",
  path: "/typography/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page)} />
      <TypographyPage />
    </>
  );
}
