import type { PostMeta } from "./types";

/**
 * Text matching for the post grid.
 *
 * Lives apart from `posts.ts` so the client browser can filter without
 * pulling the generated index into its bundle — the same split the resources
 * and illustrations use (`lib/search.ts` in each).
 */

/** The fields a query is matched against, lowercased once per comparison. */
function haystack(post: PostMeta): string {
  return [post.title, post.description, post.slug, post.tags.join("\n")]
    .join("\n")
    .toLowerCase();
}

/** True when every whitespace-separated term appears somewhere in the card. */
export function matchesQuery(post: PostMeta, query: string): boolean {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;

  const hay = haystack(post);
  return terms.every((term) => hay.includes(term));
}

/** Filter by free text, preserving the newest-first order. */
export function filterPosts<T extends PostMeta>(
  posts: T[],
  query: string,
): T[] {
  if (query.trim() === "") return posts;
  return posts.filter((post) => matchesQuery(post, query));
}
