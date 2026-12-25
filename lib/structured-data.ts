import { siteName, siteUrl } from "./site";

const organization = {
  "@type": "Organization",
  "@id": "https://wowen.se/#organization",
  name: "WOWEN",
  url: "https://wowen.se/",
};

const website = {
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  url: `${siteUrl}/`,
  name: siteName,
};

type GuidelinePage = { title: string; description: string; path: string };

/** Describes a guideline page to search engines. Extra fields are specific to the page's content. */
export function pageStructuredData({ title, description, path }: GuidelinePage, type = "WebPage", extra: object = {}) {
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${siteUrl}${path}#webpage`,
    url: `${siteUrl}${path}`,
    name: `${title} – ${siteName}`,
    description,
    isPartOf: { ...website, publisher: { "@id": organization["@id"] }, inLanguage: "en" },
    about: {
      ...organization,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/downloads/favicons/favicon-512x512.png`,
        width: 512,
        height: 512,
      },
    },
    inLanguage: "en",
    ...extra,
  };
}
