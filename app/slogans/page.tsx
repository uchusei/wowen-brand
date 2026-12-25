import { SlogansPage } from "@/components/slogans-page";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { siteUrl } from "@/lib/site";
import { slogans } from "@/lib/slogans";
import { pageStructuredData } from "@/lib/structured-data";

const page = {
  title: "Slogans",
  description: "Approved WOWEN slogans with downloadable illustrated SVG lockups.",
  path: "/slogans/",
};

export const metadata = pageMetadata(page);

const artwork = slogans.map(({ text, file }) => ({
  "@type": "CreativeWork",
  name: text,
  encoding: {
    "@type": "MediaObject",
    contentUrl: `${siteUrl}/downloads/slogans/${file}`,
    encodingFormat: "image/svg+xml",
  },
}));

export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData(page, "CollectionPage", { hasPart: artwork })} />
      <SlogansPage />
    </>
  );
}
