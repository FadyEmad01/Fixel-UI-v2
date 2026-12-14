"use client";

import { Search, X } from "lucide-react";
import * as React from "react";

import { Input } from "@/components/ui/input";
import { Highlight } from "@/features/resources/components/highlight";
import { cn } from "@/lib/utils";
import { formatLongDate } from "@/shared/lib/format-date";

import type { PostMeta } from "../lib/types";

/**
 * The free-text filter, with suggestions that jump straight to a post.
 *
 * Same shape as the resources' `ResourceSearch`: rendered inline rather than
 * portaled so tab order stays natural — type, Tab into the list, Enter to open
 * that post. The row drops the favicon (a blog has no host) and shows the
 * publish date instead.
 */
export function BlogSearch({
  value,
  onChange,
  suggestions,
  onSelect,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  suggestions: PostMeta[];
  onSelect: (post: PostMeta) => void;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const panelId = React.useId();
  const showSuggestions =
    open && value.trim().length > 0 && suggestions.length > 0;

  React.useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  return (
    <div
      ref={containerRef}
      className={cn("relative w-full h-8 font-archivo", className)}
    >
      <label htmlFor="blog-search" className="sr-only">
        Search posts
      </label>

      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
      />

      <Input
        id="blog-search"
        type="text"
        inputMode="search"
        autoComplete="off"
        placeholder="Search posts"
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
        className="h-8 pr-8 pl-8 bg-muted border-none"
      />

      <output className="sr-only">
        {showSuggestions
          ? `${suggestions.length} suggestion${suggestions.length === 1 ? "" : "s"} available`
          : ""}
      </output>

      {value ? (
        <button
          type="button"
          onClick={() => {
            onChange("");
            setOpen(false);
          }}
          aria-label="Clear search"
          className="absolute top-1/2 right-1.5 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      ) : null}

      {showSuggestions ? (
        <div
          id={panelId}
          className="absolute top-full left-0 z-30 mt-1 w-full origin-top rounded-lg bg-popover p-1 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10"
        >
          <ul>
            {suggestions.map((post) => (
              <li key={post.slug}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onSelect(post);
                  }}
                  className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                >
                  <span className="min-w-0 flex-1 truncate font-medium">
                    <Highlight text={post.title} query={value} />
                  </span>
                  <span className="shrink-0 font-archivo text-[10px] text-muted-foreground">
                    {formatLongDate(post.date)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
