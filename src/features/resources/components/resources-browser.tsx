"use client";

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  currentSearchParams,
  pushUrl,
  replaceUrl,
  subscribeUrlChange,
} from "@/shared/lib/history-url";

import { type ResourcesSearchParams, resourcesHref } from "../lib/href";
import { filterResources } from "../lib/search";
import type { Resource } from "../lib/types";
import { normalizeResourceUrl } from "../lib/url";
import { CategoryFilter } from "./category-filter";
import { ResourceCard } from "./resource-card";
import { ResourceSearch } from "./resource-search";
import { ResourceSheet } from "./resource-sheet";

interface ResourcePageResponse {
  resources: Resource[];
  nextCursor: string | null;
  hasMore: boolean;
}

/**
 * The interactive half of the page: search, a cursor-paged grid, and the
 * shareable resource sheet. Filters stay in the URL; pagination stays in
 * memory and is sent only to `/api/resources/feed`.
 */
export function ResourcesBrowser({
  resources: initialResources,
  nextCursor: initialCursor,
  hasMore: initialHasMore,
  categories,
  activeCategory,
  initialUrl,
  initialQuery,
  initialSearchParams,
}: {
  resources: Resource[];
  nextCursor: string | null;
  hasMore: boolean;
  categories: string[];
  activeCategory?: string;
  initialUrl?: string;
  initialQuery: string;
  initialSearchParams: ResourcesSearchParams;
}) {
  const [query, setQuery] = useState(initialQuery);
  const deferredQuery = useDeferredValue(query);
  const [items, setItems] = useState(initialResources);
  const [nextCursor, setNextCursor] = useState(initialCursor);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isFetching, setIsFetching] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [openUrl, setOpenUrl] = useState<string | null>(initialUrl ?? null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<{
    id: number;
    controller: AbortController;
  } | null>(null);
  const requestIdRef = useRef(0);
  const isFetchingRef = useRef(false);

  /** True while the current history entry is the one we pushed for the sheet. */
  const pushedEntry = useRef(false);

  const visible = useMemo(
    () => filterResources(items, deferredQuery),
    [items, deferredQuery],
  );
  const suggestions = useMemo(() => visible.slice(0, 5), [visible]);

  const fetchPage = useCallback(
    async (cursor: string | null, search: string, reset: boolean) => {
      if (!reset && (isFetchingRef.current || !cursor)) return;

      if (reset) requestRef.current?.controller.abort();

      const id = ++requestIdRef.current;
      const controller = new AbortController();
      requestRef.current = { id, controller };
      isFetchingRef.current = true;
      setIsFetching(true);
      setLoadError(null);

      if (reset) {
        setItems([]);
        setNextCursor(null);
        setHasMore(true);
      }

      try {
        // Carry the live URL filters (including `tag` and the open `url`) into
        // each request. The cursor is added to this request only, never the
        // browser address bar.
        const params = currentSearchParams();
        params.delete("page");
        params.delete("cursor");
        if (search.trim()) params.set("q", search.trim());
        else params.delete("q");
        if (cursor) params.set("cursor", cursor);

        const response = await fetch(
          `/api/resources/feed?${params.toString()}`,
          { signal: controller.signal, cache: "no-store" },
        );
        const body = (await response.json().catch(() => null)) as
          | (Partial<ResourcePageResponse> & { error?: string })
          | null;

        if (
          !response.ok ||
          !body ||
          !Array.isArray(body.resources) ||
          typeof body.hasMore !== "boolean" ||
          (body.nextCursor !== null && typeof body.nextCursor !== "string") ||
          (body.hasMore && !body.nextCursor)
        ) {
          throw new Error(body?.error ?? `Request failed (${response.status})`);
        }
        if (requestRef.current?.id !== id) return;

        const page = body as ResourcePageResponse;
        setItems((current) => {
          if (reset) return page.resources;

          const seen = new Set(
            current.map((resource) => resource.normalizedUrl),
          );
          return [
            ...current,
            ...page.resources.filter((resource) => {
              if (seen.has(resource.normalizedUrl)) return false;
              seen.add(resource.normalizedUrl);
              return true;
            }),
          ];
        });
        setNextCursor(page.nextCursor);
        setHasMore(page.hasMore);
      } catch (error) {
        if (controller.signal.aborted || requestRef.current?.id !== id) return;
        setLoadError(
          error instanceof Error ? error.message : "Could not load resources.",
        );
      } finally {
        if (requestRef.current?.id === id) {
          requestRef.current = null;
          isFetchingRef.current = false;
          setIsFetching(false);
        }
      }
    },
    [],
  );

  const restoreInitialPage = useCallback(() => {
    requestRef.current?.controller.abort();
    requestRef.current = null;
    requestIdRef.current += 1;
    isFetchingRef.current = false;
    setIsFetching(false);
    setLoadError(null);
    setItems(initialResources);
    setNextCursor(initialCursor);
    setHasMore(initialHasMore);
  }, [initialCursor, initialHasMore, initialResources]);

  // Keep free-text search shareable and in sync with browser back/forward.
  useEffect(() => {
    const search = query.trim();
    const params = currentSearchParams();
    const currentQuery = params.get("q");

    if (currentQuery !== (search || null)) {
      replaceUrl(resourcesHref(params, { q: search || undefined }));
    }
  }, [query]);

  useEffect(() => {
    return subscribeUrlChange((event) => {
      if (event.type === "popstate") pushedEntry.current = false;
      const params = currentSearchParams();
      setOpenUrl(params.get("url"));
      if (event.type === "popstate") setQuery(params.get("q") ?? "");
    });
  }, []);

  // A changed search starts over at the first cursor page. A shared URL search
  // is already rendered by the server, so returning to it restores that batch.
  useEffect(() => {
    const search = deferredQuery.trim();
    if (search === initialQuery.trim()) {
      restoreInitialPage();
      return;
    }

    const timeout = window.setTimeout(() => {
      void fetchPage(null, search, true);
    }, 180);

    return () => window.clearTimeout(timeout);
  }, [deferredQuery, fetchPage, initialQuery, restoreInitialPage]);

  // A real server navigation re-seeds the sheet. Our own history writes never
  // change these props, so they cannot fight the state above.
  // biome-ignore lint/correctness/useExhaustiveDependencies: a category change is a server navigation, which closes the sheet even though it leaves `initialUrl` untouched.
  useEffect(() => {
    setOpenUrl(initialUrl ?? null);
    pushedEntry.current = false;
  }, [initialUrl, activeCategory]);

  const openResource = useCallback(
    (url: string) => {
      const currentKey = openUrl ? normalizeResourceUrl(openUrl) : null;
      if (currentKey && normalizeResourceUrl(url) === currentKey) return;

      setOpenUrl(url);
      pushUrl(resourcesHref(currentSearchParams(), { url }));
      pushedEntry.current = true;
    },
    [openUrl],
  );

  const handleClose = useCallback(() => {
    setOpenUrl(null);

    const shouldGoBack = pushedEntry.current;
    pushedEntry.current = false;
    if (shouldGoBack) {
      window.history.back();
      return;
    }

    replaceUrl(resourcesHref(currentSearchParams(), { url: undefined }));
  }, []);

  const handleNavigate = useCallback((nextUrl: string) => {
    setOpenUrl(nextUrl);
    replaceUrl(resourcesHref(currentSearchParams(), { url: nextUrl }));
  }, []);

  // Observe the sentinel only while more data can be loaded. The request lock
  // and abort controller guard against repeated intersections and stale search
  // responses.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || loadError || !nextCursor) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void fetchPage(nextCursor, deferredQuery, false);
        }
      },
      { rootMargin: "300px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [deferredQuery, fetchPage, hasMore, loadError, nextCursor]);

  const retry = () => {
    void fetchPage(nextCursor, deferredQuery, nextCursor === null);
  };

  return (
    <>
      <div className="mb-10 flex flex-row gap-3 md:items-start md:justify-between">
        <CategoryFilter
          categories={categories}
          activeCategory={activeCategory}
          searchParams={initialSearchParams}
          query={query}
          className=""
        />

        <ResourceSearch
          value={query}
          onChange={setQuery}
          suggestions={suggestions}
          onSelect={(resource) => openResource(resource.url)}
          className="md:max-w-xs"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((resource, index) => (
          <ResourceCard
            key={resource.normalizedUrl}
            resource={resource}
            href={resourcesHref(initialSearchParams, {
              q: query.trim() || undefined,
              url: resource.url,
            })}
            query={deferredQuery}
            onOpen={() => openResource(resource.url)}
            loading={index < 3 ? "eager" : "lazy"}
            fetchPriority={index === 1 ? "high" : "auto"}
            disableFade={index < 3}
          />
        ))}
      </div>

      {visible.length === 0 && !isFetching && !loadError ? (
        <p className="py-20 text-center text-muted-foreground">
          {deferredQuery.trim()
            ? `No resources found for "${deferredQuery.trim()}".`
            : activeCategory
              ? `No resources in ${activeCategory} yet.`
              : "No resources yet."}
        </p>
      ) : null}

      {hasMore || isFetching || loadError ? (
        <div
          ref={sentinelRef}
          className="flex min-h-12 items-center justify-center py-4 text-sm text-muted-foreground"
          aria-live="polite"
        >
          {loadError ? (
            <div className="flex items-center gap-3">
              <span>Failed to load resources.</span>
              <button
                type="button"
                onClick={retry}
                className="font-medium text-foreground underline underline-offset-4"
              >
                Tap to retry
              </button>
            </div>
          ) : isFetching ? (
            <span>Loading more resources…</span>
          ) : null}
        </div>
      ) : null}

      <ResourceSheet
        url={openUrl}
        resourceUrls={visible.map((resource) => resource.url)}
        onClose={handleClose}
        onNavigate={handleNavigate}
      />
    </>
  );
}
