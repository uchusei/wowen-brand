import type { MetadataRoute } from "next";
import { publishedPages } from "@/lib/navigation";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return publishedPages.map(({ href }, index) => ({
    url: `${siteUrl}${href}`,
    changeFrequency: "monthly",
    priority: index === 0 ? 1 : 0.8,
  }));
}
