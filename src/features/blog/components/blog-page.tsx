import { Suspense } from "react";

import { CatalogSkeleton } from "@/components/catalog-skeleton";
import { CatalogPage } from "@/shared/components/catalog/catalog-page";

import type { BlogSearchParams } from "../lib/href";
import { blogCatalog } from "../lib/posts";
import { BlogBrowser } from "./blog-browser";

export type { BlogSearchParams };

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

interface BlogPageProps {
  searchParams: Promise<BlogSearchParams>;
}

/**
 * The `/blog` shell: a header, tag chips, search, and a grid of posts.
 *
 * The header is static and ships in the initial HTML. Only the parts that read
 * `searchParams` — the count, the chips, and the grid — sit inside a Suspense
 * boundary, which Cache Components requires for dynamic data. The body mirrors
 * the resources page: chips + search row, then the card grid.
 */
export function BlogPage({ searchParams }: BlogPageProps) {
  return (
    <CatalogPage
      title="Blog"
      description="Notes on the design and the build — written in Markdown, shipped from git."
      titleAccessory={
        <span className="text-my-secondary font-archivo md:text-2xl text-md text-nowrap tabular-nums">
          [{" "}
          <Suspense
            fallback={
              <span
                aria-hidden="true"
                className="inline-block h-[1.1em] w-[2ch] animate-pulse rounded-sm bg-muted align-middle"
              />
            }
          >
            <PostCount searchParams={searchParams} />
          </Suspense>{" "}
          ]
        </span>
      }
      fallback={<CatalogSkeleton chips search />}
    >
      <BlogCatalogBody searchParams={searchParams} />
    </CatalogPage>
  );
}

/**
 * The filtered count beside the title.
 *
 * Tag-only, like the resources' `ResourceCount` — free text narrows the grid
 * client-side without churning the number in the header.
 */
async function PostCount({ searchParams }: BlogPageProps) {
  const { tag: tagValue } = await searchParams;
  const { posts } = blogCatalog(first(tagValue));

  return <>{posts.length}</>;
}

async function BlogCatalogBody({ searchParams }: BlogPageProps) {
  const params = await searchParams;
  const activeTag = first(params.tag);
  const initialQuery = first(params.q) ?? "";
  const catalog = blogCatalog(activeTag, initialQuery);

  return (
    <BlogBrowser
      key={`${catalog.tag ?? ""}:${initialQuery}`}
      posts={catalog.posts}
      tags={catalog.tags}
      activeTag={catalog.tag}
      initialQuery={initialQuery}
      initialSearchParams={params}
    />
  );
}
