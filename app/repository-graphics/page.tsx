import { RepositoryGraphicsPage } from "@/components/repository-graphics-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Repository graphics",
  description: "Create and export approved WOWEN repository graphics.",
  path: "/repository-graphics/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page)} />
      <RepositoryGraphicsPage />
    </>
  );
}
