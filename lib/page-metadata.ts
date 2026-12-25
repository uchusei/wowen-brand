import type { Metadata } from "next";
import { siteName } from "./site";

type PageMetadata = {
  title: string;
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
export function pageMetadata({ title, description, path }: PageMetadata): Metadata {
  const socialTitle = `${title} – ${siteName}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: socialTitle,
      description,
      url: path,
      siteName,
      locale: "en_US",
      type: "website",
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [socialImage],
    },
  };
}
