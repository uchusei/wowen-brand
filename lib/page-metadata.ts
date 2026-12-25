import type { Metadata } from "next";
import { siteName } from "./site";

type PageMetadata = {
  title: string;
  /** The whole browser title, where it is not the page title followed by the site name. */
  fullTitle?: string;
  description: string;
  path: string;
};

const socialImage = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "WOWEN wordmark and icon",
};

/** Next.js replaces nested metadata objects per route, so every page needs its complete social metadata. */
export function pageMetadata({ title, fullTitle = `${title} – ${siteName}`, description, path }: PageMetadata): Metadata {
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName,
      locale: "en_US",
      type: "website",
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [socialImage],
    },
  };
}
