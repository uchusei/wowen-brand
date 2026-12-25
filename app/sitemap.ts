import type { MetadataRoute } from "next";
import { homeHref, publishedPages } from "@/lib/navigation";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

/** The first page is also the start page, and is listed under that address. */
export default function sitemap(): MetadataRoute.Sitemap {
  return publishedPages.map(({ href }, index) => ({ url: `${siteUrl}${index === 0 ? homeHref : href}` }));
}
