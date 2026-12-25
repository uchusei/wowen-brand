import { ImageryPage } from "@/components/imagery-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Imagery",
  description: "Give photos the WOWEN image style, with grain and contrast.",
  path: "/imagery/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page)} />
      <ImageryPage />
    </>
  );
}
