import type { MetadataRoute } from "next";
import { allPosts } from "@/features/blog/lib/posts";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  return [
    { url: new URL("/", siteUrl).toString() },
    { url: new URL("/resources", siteUrl).toString() },
    { url: new URL("/illustration", siteUrl).toString() },
    { url: new URL("/easing", siteUrl).toString() },
    { url: new URL("/blog", siteUrl).toString() },
    ...allPosts().map((post) => ({
      url: new URL(post.href, siteUrl).toString(),
      lastModified: new Date(post.date),
    })),
  ];
}
