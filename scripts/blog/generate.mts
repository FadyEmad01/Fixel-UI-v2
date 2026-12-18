import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import GithubSlugger from "github-slugger";

/**
 * Regenerate the blog index from `content/blog/*.mdx`.
 *
 *   pnpm blog:generate
 *
 * Writes two files under `src/features/blog/generated/` (gitignored, like the
 * illustration and component mirrors):
 *
 *   posts.json — frontmatter, headings, reading time, and the body without
 *                frontmatter. This is what the list page, the post metadata,
 *                the `/md` route, the RSS feed, and the search index read.
 *   docs.ts    — a `dynamic()` import map to generated MDX bodies with
 *                frontmatter removed, one literal import per post.
 *
 * Runs automatically as part of `pnpm dev` and `pnpm build`, so adding a post
 * is just dropping a file into `content/blog/`. Files starting with `_` (the
 * template) and posts with `draft: true` are skipped.
 */

const cwd = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const CONTENT_DIR = join(cwd, "content", "blog");
const GENERATED_DIR = join(cwd, "src", "features", "blog", "generated");
const GENERATED_POSTS_DIR = join(GENERATED_DIR, "posts");

type TocHeading = { id: string; label: string; depth: number };

type PostEntry = {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  author: string | null;
  poster?: string;
  headings: TocHeading[];
  readingMinutes: number;
  /** The post without its frontmatter block, for `/md` and "Copy page". */
  body: string;
};

/**
 * Flat `key: value` frontmatter — the same shape the component docs use.
 *
 * `shortcut: no nested or folded values, swap in a YAML parser when a post
 * needs them` — an author writing `>` or `|` gets an error instead of silently
 * getting a literal string.
 */
function parseFrontmatter(source: string): {
  data: Record<string, string | boolean>;
  body: string;
} {
  const normalized = source.replace(/\r\n/g, "\n");
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(normalized);

  if (!match) return { data: {}, body: normalized };

  const data: Record<string, string | boolean> = {};

  for (const line of match[1].split("\n")) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;

    const separator = line.indexOf(":");
    if (separator === -1) {
      throw new Error(`Invalid frontmatter line: ${line}`);
    }

    const key = line.slice(0, separator).trim();
    const raw = line.slice(separator + 1).trim();

    if (raw === "true" || raw === "false") {
      data[key] = raw === "true";
    } else if (!raw || raw.startsWith(">") || raw.startsWith("|")) {
      throw new Error(`Frontmatter "${key}" must be a single-line value`);
    } else {
      data[key] = raw.replace(/^(["'])(.*)\1$/, "$2");
    }
  }

  return { data, body: normalized.slice(match[0].length) };
}

const FENCE = /^\s*(```|~~~)/;
const HEADING = /^(#{2,3})\s+(.+)$/;

/** Drop inline markdown so the label reads like the rendered heading. */
function plainHeadingText(raw: string): string {
  return raw
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[`*_~]/g, "")
    .replace(/\s+#+\\s*$/, "")
    .trim();
}

/**
 * Every `##` and `###` heading, in document order.
 *
 * Ids come from `github-slugger`, the same slugger `rehype-slug` uses at render
 * time, so every TOC link points at an id that actually exists.
 */
function extractHeadings(body: string): TocHeading[] {
  const slugger = new GithubSlugger();
  const headings: TocHeading[] = [];
  let inFence = false;

  for (const line of body.split("\n")) {
    if (FENCE.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = HEADING.exec(line);
    if (!match) continue;

    const label = plainHeadingText(match[2]);
    if (!label) continue;

    headings.push({ id: slugger.slug(label), label, depth: match[1].length });
  }

  return headings;
}

/** Rough reading time: 200 words per minute, code and JSX excluded. */
function readingMinutes(body: string): number {
  const withoutCode = body.replace(/```[\s\S]*?```/g, " ");
  const words = withoutCode
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.ceil(words / 200));
}

function required(
  data: Record<string, string | boolean>,
  key: string,
  file: string,
): string {
  const value = data[key];
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${file}: frontmatter "${key}" is required`);
  }
  return value.trim();
}

const files = (await readdir(CONTENT_DIR).catch(() => []))
  .filter((file) => file.endsWith(".mdx") && !file.startsWith("_"))
  .sort();

const posts: PostEntry[] = [];

for (const file of files) {
  const slug = basename(file, ".mdx");
  const source = await readFile(join(CONTENT_DIR, file), "utf8");
  const { data, body } = parseFrontmatter(source);

  if (data.draft === true) continue;

  const date = required(data, "date", file);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    throw new Error(`${file}: frontmatter "date" must be YYYY-MM-DD`);
  }

  const tags =
    typeof data.tags === "string"
      ? data.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      : [];

  posts.push({
    slug,
    title: required(data, "title", file),
    description: required(data, "description", file),
    date,
    tags,
    author: typeof data.author === "string" ? data.author : null,
    poster: typeof data.poster === "string" ? data.poster : undefined,
    headings: extractHeadings(body),
    readingMinutes: readingMinutes(body),
    body: body.trim(),
  });
}

// Newest first; slug breaks ties so the order is stable across runs.
posts.sort(
  (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug),
);

await rm(GENERATED_DIR, { recursive: true, force: true });
await mkdir(GENERATED_DIR, { recursive: true });
await mkdir(GENERATED_POSTS_DIR, { recursive: true });

await writeFile(
  join(GENERATED_DIR, "posts.json"),
  `${JSON.stringify({ generatedAt: new Date().toISOString(), posts }, null, 2)}\n`,
  "utf8",
);

for (const post of posts) {
  await writeFile(
    join(GENERATED_POSTS_DIR, `${post.slug}.mdx`),
    `${post.body}\n`,
    "utf8",
  );
}

const entries = posts
  .map(
    (post) =>
      `  ${JSON.stringify(post.slug)}: dynamic(() => import("./posts/${post.slug}.mdx")),`,
  )
  .join("\n");

await writeFile(
  join(GENERATED_DIR, "docs.ts"),
  `import dynamic from "next/dynamic";

/**
 * GENERATED by \`pnpm blog:generate\` — do not edit by hand.
 *
 * One literal \`dynamic()\` import per post, so a post page ships only its own
 * MDX. Add a file to \`content/blog/\` and re-run the generator (it runs on
 * \`pnpm dev\` and \`pnpm build\` automatically).
 */
export const blogDocs = {
${entries}
};
`,
  "utf8",
);

console.log(`Blog: ${posts.length} posts in content/blog/.`);
