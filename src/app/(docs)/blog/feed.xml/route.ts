import { allPosts } from "@/features/blog/lib/posts";
import { getSiteUrl, site } from "@/lib/site";

/**
 * The blog as an RSS 2.0 feed, at `/blog/feed.xml`.
 *
 * Built from the same generated index as the list page, so the feed can never
 * drift from what the site renders. Newest first, drafts never included (the
 * generator already excludes them).
 */

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const siteUrl = getSiteUrl();
  const posts = allPosts();

  const items = posts
    .map((post) => {
      const url = new URL(post.href, siteUrl).toString();
      const categories = post.tags
        .map((tag) => `    <category>${escapeXml(tag)}</category>`)
        .join("\n");

      return [
        "  <item>",
        `    <title>${escapeXml(post.title)}</title>`,
        `    <link>${escapeXml(url)}</link>`,
        `    <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `    <pubDate>${new Date(`${post.date}T00:00:00Z`).toUTCString()}</pubDate>`,
        post.author ? `    <author>${escapeXml(post.author)}</author>` : null,
        `    <description>${escapeXml(post.description)}</description>`,
        categories || null,
        "  </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(site.name)} Blog</title>`,
    `    <link>${escapeXml(new URL("/blog", siteUrl).toString())}</link>`,
    `    <description>${escapeXml(site.description)}</description>`,
    `    <atom:link href="${escapeXml(new URL("/blog/feed.xml", siteUrl).toString())}" rel="self" type="application/rss+xml" />`,
    "    <language>en</language>",
    items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "content-type": "application/rss+xml; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=3600",
    },
  });
}
