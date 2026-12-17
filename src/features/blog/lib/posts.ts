import postsJson from "../generated/posts.json";

import { postHref } from "./href";
import { filterPosts } from "./search";
import type { Post, PostMeta } from "./types";

/**
 * The blog, read from the generated index.
 *
 * `generated/posts.json` is written by `pnpm blog:generate` from
 * `content/blog/*.mdx`, so this module never inspects the filesystem: titles,
 * dates, tags, headings, and bodies all come from the same document the
 * generator produced. Server-only: the bodies stay out of the client bundle.
 */

type GeneratedPost = Omit<Post, "href">;

const generated = postsJson as unknown as { posts: GeneratedPost[] };

function toPost(post: GeneratedPost): Post {
  return { ...post, href: postHref(post.slug) };
}

/** Every published post, newest first. */
export function allPosts(): Post[] {
  return generated.posts.map(toPost);
}

/** One post by slug, or `undefined` for an unknown slug. */
export function getPost(slug: string): Post | undefined {
  const post = generated.posts.find((candidate) => candidate.slug === slug);
  return post ? toPost(post) : undefined;
}

/** Every tag in use, alphabetically. */
export function allTags(): string[] {
  const tags = new Set<string>();

  for (const post of generated.posts) {
    for (const tag of post.tags) tags.add(tag);
  }

  return [...tags].sort((a, b) => a.localeCompare(b));
}

export interface BlogCatalog {
  /** The validated tag, or `undefined` for the unfiltered view. */
  tag?: string;
  posts: Post[];
  tags: string[];
}

/**
 * Everything `/blog` needs from the `?tag=` and `?q=` values.
 *
 * Validating the tag here (rather than per component) keeps the count, the
 * chips, and the grid agreeing on what an unknown tag means: "All". The query
 * filters the same fields the client-side search does, so a shared
 * `?q=` URL renders already filtered — the resources do this in
 * `paginateResources`.
 */
export function blogCatalog(activeTag?: string, query = ""): BlogCatalog {
  const tags = allTags();
  const tag = activeTag && tags.includes(activeTag) ? activeTag : undefined;
  const tagged = tag
    ? allPosts().filter((post) => post.tags.includes(tag))
    : allPosts();

  return {
    tag,
    posts: filterPosts(tagged, query),
    tags,
  };
}

/**
 * The posts around one post, in newest-first order.
 *
 * `previous` is the older post, `next` the newer one — the order a reader
 * moves through the archive. Either is `undefined` at the ends.
 */
export function adjacentPosts(slug: string): {
  previous?: PostMeta;
  next?: PostMeta;
} {
  const posts = allPosts();
  const index = posts.findIndex((post) => post.slug === slug);

  if (index === -1) return {};

  return {
    previous: posts[index + 1],
    next: posts[index - 1],
  };
}
