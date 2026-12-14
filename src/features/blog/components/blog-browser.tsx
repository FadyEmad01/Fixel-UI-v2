"use client";

import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useState } from "react";

import {
  currentSearchParams,
  replaceUrl,
  subscribeUrlChange,
} from "@/shared/lib/history-url";

import { type BlogSearchParams, blogHref } from "../lib/href";
import { filterPosts } from "../lib/search";
import type { PostMeta } from "../lib/types";
import { BlogFilter } from "./blog-filter";
import { BlogSearch } from "./blog-search";
import { PostCard } from "./post-card";

/**
 * The interactive half of the page: tag chips and free-text search over the
 * grid — the same split the resources use. Tags stay server-rendered plain
 * links; only the query lives in React state, mirrored into `?q=` so a
 * searched view is still a shareable URL.
 */
export function BlogBrowser({
  posts: initialPosts,
  tags,
  activeTag,
  initialQuery,
  initialSearchParams,
}: {
  posts: PostMeta[];
  tags: string[];
  activeTag?: string;
  initialQuery: string;
  initialSearchParams: BlogSearchParams;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const deferredQuery = useDeferredValue(query);

  const visible = useMemo(
    () => filterPosts(initialPosts, deferredQuery),
    [initialPosts, deferredQuery],
  );
  const suggestions = useMemo(() => visible.slice(0, 5), [visible]);

  // Keep free-text search shareable and in sync with browser back/forward.
  useEffect(() => {
    const search = query.trim();
    const params = currentSearchParams();
    const currentQuery = params.get("q");

    if (currentQuery !== (search || null)) {
      replaceUrl(blogHref(params, { q: search || undefined }));
    }
  }, [query]);

  useEffect(() => {
    return subscribeUrlChange((event) => {
      if (event.type !== "popstate") return;
      setQuery(currentSearchParams().get("q") ?? "");
    });
  }, []);

  return (
    <>
      <div className="mb-10 flex flex-row gap-3 md:items-start md:justify-between">
        <BlogFilter
          tags={tags}
          activeTag={activeTag}
          searchParams={initialSearchParams}
          query={query}
          className=""
        />

        <BlogSearch
          value={query}
          onChange={setQuery}
          suggestions={suggestions}
          onSelect={(post) => router.push(post.href)}
          className="md:max-w-xs"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="py-20 text-center text-muted-foreground">
          {deferredQuery.trim()
            ? `No posts found for "${deferredQuery.trim()}".`
            : activeTag
              ? `No posts in ${activeTag} yet.`
              : "No posts yet."}
        </p>
      ) : null}
    </>
  );
}
