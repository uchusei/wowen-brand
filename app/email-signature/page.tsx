import { EmailSignaturePage } from "@/components/email-signature-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Email signature",
  description: "Build and copy the official WOWEN email signature with publicly hosted artwork and cross-client fallbacks.",
  path: "/email-signature/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page)} />
      <EmailSignaturePage />
    </>
  );
}
