import type { MetadataRoute } from "next";
import { homeHref, publishedPages } from "@/lib/navigation";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return publishedPages.map(({ href }) => ({
    url: `${siteUrl}${href}`,
    changeFrequency: "monthly",
    priority: href === homeHref ? 1 : 0.8,
  }));
}
