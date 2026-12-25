import type { Metadata } from "next";
import { LogotypesPage } from "@/components/logotypes-page";
import { homeHref } from "@/lib/navigation";
import { pageMetadata } from "@/lib/page-metadata";
import { siteName } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Logotypes",
    description: "Official WOWEN logotypes, favicon files, implementation examples, and usage guidance.",
    path: homeHref,
  }),
  title: { absolute: siteName },
};

export default function HomePage() {
  return <LogotypesPage />;
}
