import { AvatarPage } from "@/components/avatar-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Avatar",
  description: "Create and export a branded WOWEN avatar as SVG or PNG.",
  path: "/avatar/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page)} />
      <AvatarPage />
    </>
  );
}
