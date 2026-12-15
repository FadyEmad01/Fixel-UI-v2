/**
 * Shapes for the blog.
 *
 * One source, one rule: `content/blog/*.mdx` is the only hand-edited input.
 * Everything in `generated/posts.json` is written by `pnpm blog:generate`
 * (which runs on `pnpm dev` and `pnpm build`) and must never be edited by hand.
 */

export type TocHeading = {
  id: string;
  label: string;
  depth: number;
};

/** One post's frontmatter, headings, and reading time. */
export interface PostMeta {
  /** File name without the extension, e.g. `writing-with-mdx`. */
  slug: string;
  title: string;
  description: string;
  /** `YYYY-MM-DD`, as authored in the frontmatter. */
  date: string;
  tags: string[];
  author: string | null;
  headings: TocHeading[];
  readingMinutes: number;
  href: string;
  /** Optional hero video (`frontmatter: video:`), played in place of the poster. */
  video?: string;
  /** Optional hero poster image (`frontmatter: poster:`); defaults to the site OG image. */
  poster?: string;
}

/** A post plus its body (frontmatter stripped), for the detail page and `/md`. */
export interface Post extends PostMeta {
  body: string;
}
