import type { Post } from "./types";

/**
 * The post as plain markdown.
 *
 * One function feeds both "Copy page" and `/blog/<slug>/md`, so the two can
 * never drift. The body is the authored MDX with its frontmatter removed, so
 * the export is prose rather than YAML.
 */
export function postMarkdown(post: Post): string {
  const blocks: string[] = [];

  blocks.push(`# ${post.title}`);
  blocks.push(post.description);
  blocks.push(
    `Published ${post.date}${post.author ? ` by ${post.author}` : ""}.`,
  );
  blocks.push(post.body);

  return `${blocks.join("\n\n")}\n`;
}
