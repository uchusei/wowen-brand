import { LoadingDotsPage } from "@/components/loading-dots-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Loading dots",
  description: "WOWEN loading dots component, implementation, accessibility, and usage guidance.",
  path: "/loading-dots/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page, "TechArticle", { headline: page.title })} />
      <LoadingDotsPage />
    </>
  );
}
