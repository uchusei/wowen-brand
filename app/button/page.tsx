import { ButtonPage } from "@/components/button-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Button",
  description: "WOWEN button sizes, hierarchy, icons, and states.",
  path: "/button/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page)} />
      <ButtonPage />
    </>
  );
}
