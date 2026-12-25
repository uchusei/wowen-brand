import { ColorsPage } from "@/components/colors-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Colors",
  description: "Official WOWEN primary colors, background colors, neutral and Signal Green scales, and color usage guidance.",
  path: "/colors/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page)} />
      <ColorsPage />
    </>
  );
}
