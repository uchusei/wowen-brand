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

type GuidelinePage = { title: string; fullTitle?: string; description: string; path: string };

/** Search engines read the name of the site from its start page. */
export const websiteStructuredData = {
  "@context": "https://schema.org",
  ...website,
  publisher: organization,
  inLanguage: "en",
};

/** Describes a guideline page to search engines. Extra fields are specific to the page's content. */
export function pageStructuredData(
  { title, fullTitle = `${title} – ${siteName}`, description, path }: GuidelinePage,
  type = "WebPage",
  extra: object = {},
) {
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${siteUrl}${path}#webpage`,
    url: `${siteUrl}${path}`,
    name: fullTitle,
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
