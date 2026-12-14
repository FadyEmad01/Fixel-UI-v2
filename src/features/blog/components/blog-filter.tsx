import Link from "next/link";

import { cn } from "@/lib/utils";

import { type BlogSearchParams, blogHref } from "../lib/href";

const chipClasses =
  "inline-flex shrink-0 items-center rounded-lg px-3 py-1 text-base font-medium tracking-wider capitalize transition-colors";

/**
 * Tag filter chips for the post grid.
 *
 * Filtering is URL-driven (`/blog?tag=mdx`) so a filtered view is shareable
 * and the page itself stays a server component. Visual style matches the
 * resources' `CategoryFilter` exactly, including carrying the active search
 * text into the next chip.
 */
export function BlogFilter({
  tags,
  activeTag,
  searchParams,
  query,
  className,
}: {
  tags: string[];
  activeTag?: string;
  searchParams: BlogSearchParams;
  query: string;
  className?: string;
}) {
  if (tags.length === 0) return null;

  return (
    <nav
      aria-label="Tag filters"
      className={cn(
        "mx-auto w-full overflow-hidden font-archivo md:mx-0",
        className,
      )}
    >
      <div className="scroll-fade-x scrollbar-none overflow-x-auto">
        <div className="flex w-max gap-2.5">
          <Link
            href={blogHref(searchParams, {
              tag: undefined,
              q: query.trim() || undefined,
            })}
            scroll={false}
            className={cn(
              chipClasses,
              !activeTag
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground hover:bg-foreground hover:text-background",
            )}
          >
            All
          </Link>

          {tags.map((tag) => {
            const isActive = activeTag === tag;

            return (
              <Link
                key={tag}
                href={blogHref(searchParams, {
                  tag,
                  q: query.trim() || undefined,
                })}
                scroll={false}
                className={cn(
                  chipClasses,
                  isActive
                    ? "bg-foreground text-background"
                    : "bg-muted text-muted-foreground hover:bg-foreground hover:text-background",
                )}
              >
                {tag}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
