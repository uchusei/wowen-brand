import { RadiusAndMaterialsPage } from "@/components/radius-and-materials-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Radius and materials",
  description: "The WOWEN corner radii, surfaces, and shadows.",
  path: "/radius-and-materials/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page)} />
      <RadiusAndMaterialsPage />
    </>
  );
}
