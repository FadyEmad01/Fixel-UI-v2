"use client";

import { useEffect, useState } from "react";

import type { TocHeading } from "../lib/types";

type TocItem = { id: string; label: string; depth: number };

/**
 * Marks the heading the reader is currently looking at.
 *
 * The sidebar is a plain anchor list, so the active entry is whatever heading
 * last crossed the top of the viewport; the first entry stays active before
 * any heading arrives.
 */
function useActiveAnchor(items: TocItem[]): string | undefined {
  const [active, setActive] = useState<string | undefined>(items[0]?.id);
  const key = items.map((item) => item.id).join("|");

  useEffect(() => {
    const ids = key.split("|").filter(Boolean);

    function update() {
      let current = ids[0];

      for (const id of ids) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= 160) {
          current = id;
        }
      }

      setActive(current);
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [key]);

  return active;
}

/** The post's table of contents, sticky on the left of the article. */
export function PostToc({ headings }: { headings: TocHeading[] }) {
  const activeId = useActiveAnchor(headings);

  if (headings.length === 0) return null;

  return (
    <aside className="hidden w-56 shrink-0 lg:block">
      <nav
        aria-label="Table of contents"
        className="sticky top-32 max-h-[calc(100vh-10rem)] overflow-y-auto"
      >
        <p className="font-archivo text-xs uppercase tracking-[0.1em] text-muted-foreground">
          On this page
        </p>
        <ul className="mt-3 flex flex-col gap-2.5 text-sm">
          {headings.map((heading) => (
            <li key={heading.id} className={heading.depth === 3 ? "ps-4" : ""}>
              <a
                href={`#${heading.id}`}
                aria-current={heading.id === activeId ? "true" : undefined}
                className={
                  heading.id === activeId
                    ? "font-medium text-foreground transition-colors"
                    : "text-muted-foreground transition-colors hover:text-foreground"
                }
              >
                {heading.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
