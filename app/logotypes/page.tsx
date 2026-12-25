import { LogotypesPage } from "@/components/logotypes-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Logotypes",
  description: "Official WOWEN logotypes, favicon files, implementation examples, and usage guidance.",
  path: "/logotypes/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page)} />
      <LogotypesPage />
    </>
  );
}
