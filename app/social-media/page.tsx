import { SocialMediaPage } from "@/components/social-media-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Social media",
  description: "Create WOWEN posts and covers for LinkedIn and other social media.",
  path: "/social-media/",
};

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page)} />
      <SocialMediaPage />
    </>
  );
}
