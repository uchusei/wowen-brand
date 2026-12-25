import { InputsPage } from "@/components/inputs-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Inputs",
  description: "WOWEN input, textarea, select, checkbox, radio, and switch component guidance.",
  path: "/inputs/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page)} />
      <InputsPage />
    </>
  );
}
