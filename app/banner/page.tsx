import { BannerPage } from "@/components/banner-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Banner",
  description: "WOWEN banner component variants and implementation.",
  path: "/banner/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page)} />
      <BannerPage />
    </>
  );
}
