"use client";

import { ArrowUpRight, RotateCcw } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { CarouselSheet } from "@/shared/components/catalog/carousel-sheet";
import { useCarouselNavigation } from "@/shared/components/catalog/use-carousel-navigation";
import { formatLongDate } from "@/shared/lib/format-date";
import type { Resource } from "../lib/types";
import { normalizeResourceUrl, resourceHost } from "../lib/url";
import { SiteIcon } from "./resource-card";
import { ResourceImage } from "./resource-image";

type SheetState =
  | { status: "loading"; url: string }
  | { status: "ready"; url: string; resource: Resource }
  | { status: "error"; url: string; message: string };

type ResourceSheetProps = {
  /** The URL that opens the sheet, or `null` when it is closed. */
  url: string | null;

  /** Ordered list of URLs available for navigation. */
  resourceUrls: string[];

  /** Ask the parent to close the sheet. */
  onClose: () => void;

  /** Called when the carousel selects a different resource. */
  onNavigate?: (url: string) => void;
};

/** URLs are compared in normalized form so `?url=` variants still match. */
function resourceKey(value: string) {
  return normalizeResourceUrl(value) ?? value;
}

function sameResource(a: string | null, b: string | null) {
  if (!a || !b) return a === b;
  return resourceKey(a) === resourceKey(b);
}

/**
 * The resource carousel sheet.
 *
 * Details come from `/api/resources`, which only answers for URLs in the
 * curated list — so opening `?url=` with anything else lands in the error
 * state instead of scraping an arbitrary site on a visitor's behalf.
 *
 * The sheet keeps its own "which resource am I looking at" state so arrows and
 * dots respond instantly; the parent can mirror it into `?url=` through
 * `onNavigate` without the fetch waiting for a round trip.
 */
export function ResourceSheet({
  url,
  resourceUrls,
  onClose,
  onNavigate,
}: ResourceSheetProps) {
  const [selectedUrl, setSelectedUrl] = React.useState<string | null>(url);
  const [lastUrlProp, setLastUrlProp] = React.useState(url);
  const [state, setState] = React.useState<SheetState>({
    status: "loading",
    url: url ?? "",
  });
  const [attempt, setAttempt] = React.useState(0);

  // Adopt `url` when the sheet opens, and whenever it names a different
  // resource than the one on screen — browser back/forward can land on another
  // `?url=` while the sheet stays open. Changes that echo this component's own
  // carousel already match `selectedUrl`, so they are skipped.
  if (url !== lastUrlProp) {
    setLastUrlProp(url);
    if (url && !sameResource(url, selectedUrl)) setSelectedUrl(url);
  }

  // Unique, ordered URLs. When the open resource is filtered out of the grid
  // (shared link + a different `?tag=`), keep it reachable at the front.
  const availableUrls = React.useMemo(() => {
    const seen = new Set<string>();
    const urls: string[] = [];

    for (const candidate of resourceUrls) {
      const key = resourceKey(candidate);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      urls.push(candidate);
    }

    if (url) {
      const key = resourceKey(url);
      if (!seen.has(key)) {
        urls.unshift(url);
        seen.add(key);
      }
    }

    return urls;
  }, [resourceUrls, url]);

  // Fetch the selected resource. Aborting on change keeps a slow response from
  // overwriting the resource the visitor just moved to.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `attempt` is a retry counter; it only needs to re-run the request.
  React.useEffect(() => {
    if (!selectedUrl) return;

    const controller = new AbortController();
    setState({ status: "loading", url: selectedUrl });

    fetch(`/api/resources?url=${encodeURIComponent(selectedUrl)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        const body = (await response.json().catch(() => null)) as {
          resource?: Resource;
          error?: string;
        } | null;

        if (!response.ok || !body?.resource) {
          throw new Error(body?.error ?? `Request failed (${response.status})`);
        }

        return body.resource;
      })
      .then((loaded) => {
        if (controller.signal.aborted) return;
        setState({ status: "ready", url: selectedUrl, resource: loaded });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          url: selectedUrl,
          message:
            error instanceof Error ? error.message : "Something went wrong.",
        });
      });

    return () => controller.abort();
  }, [selectedUrl, attempt]);

  const selectResource = React.useCallback(
    (nextUrl: string) => {
      if (sameResource(nextUrl, selectedUrl)) return;
      setSelectedUrl(nextUrl);
      setAttempt(0);
      onNavigate?.(nextUrl);
    },
    [selectedUrl, onNavigate],
  );

  const nav = useCarouselNavigation({
    items: availableUrls,
    selectedKey: selectedUrl ? resourceKey(selectedUrl) : null,
    getKey: (item) => resourceKey(item),
    onSelect: (key) => {
      const next = availableUrls.find((item) => resourceKey(item) === key);
      if (next) selectResource(next);
    },
    enabled: Boolean(url),
  });

  // `state` remembers which URL it belongs to, so switching resources shows
  // the skeleton immediately instead of the previous resource's details.
  const current = state.url === (selectedUrl ?? "") ? state : null;
  const resource = current?.status === "ready" ? current.resource : null;
  const errorMessage = current?.status === "error" ? current.message : null;
  const loading = !resource && !errorMessage;

  const positionLabel =
    nav.count > 0
      ? `Resource ${nav.activePosition + 1} of ${nav.count}${resource ? `: ${resource.name}` : ""}`
      : "Resource";

  return (
    <CarouselSheet
      open={Boolean(url)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      closeLabel="Close resource"
      navLabel="Resource navigation"
      positionLabel={positionLabel}
      prevLabel="Previous resource"
      nextLabel="Next resource"
      canNavigate={nav.canNavigate}
      onPrev={() => nav.navigate(-1)}
      onNext={() => nav.navigate(1)}
      dots={nav.visibleItems.map((dotUrl, offset) => {
        const index = nav.dotStart + offset;
        return {
          key: dotUrl,
          label: `Show resource ${index + 1}: ${resourceHost(dotUrl)}`,
          active: index === nav.activePosition,
          onSelect: () => {
            const next = availableUrls.find(
              (item) => resourceKey(item) === resourceKey(dotUrl),
            );
            if (next) selectResource(next);
          },
        };
      })}
    >
      {loading && (
        <div
          aria-busy="true"
          className="no-scrollbar flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain"
        >
          <SheetTitle className="sr-only">Loading resource</SheetTitle>

          <SheetDescription className="sr-only">
            Fetching the saved details for this resource.
          </SheetDescription>

          <div className="aspect-video w-full animate-pulse rounded-[20px] bg-my-bg/20" />

          <div className="flex flex-col gap-2.5 px-1.5 pb-2">
            <div className="h-7 w-3/4 animate-pulse rounded-md bg-my-bg/20" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-my-bg/20" />
            <div className="mt-3 h-3 w-full animate-pulse rounded bg-my-bg/20" />
            <div className="h-3 w-11/12 animate-pulse rounded bg-my-bg/20" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-my-bg/20" />
            <div className="mt-3 h-11 w-full animate-pulse rounded-full bg-my-bg/20" />
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="no-scrollbar flex min-h-0 flex-1 flex-col justify-center gap-5 overflow-y-auto overscroll-contain px-2 py-10">
          <SheetHeader className="space-y-2 p-0 text-left">
            <SheetTitle className="font-heading text-2xl leading-tight font-semibold tracking-tight">
              Couldn&apos;t load this resource
            </SheetTitle>

            <SheetDescription className="text-[13px] leading-6 text-foreground/65">
              {errorMessage}
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => setAttempt((value) => value + 1)}
            >
              <RotateCcw aria-hidden="true" />
              Try again
            </Button>

            <Button variant="ghost" className="rounded-full" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      )}

      {resource && (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
          <div className="relative aspect-video max-h-[38dvh] w-full shrink-0 overflow-hidden rounded-[20px] bg-my-bg">
            <ResourceImage
              key={resource.image ?? "fallback"}
              image={resource.image}
              blurDataUrl={resource.blurDataUrl}
              name={resource.name}
              icon={resource.icon}
              url={resource.normalizedUrl}
              alt={`${resource.name} preview`}
              loading="eager"
            />
          </div>

          <section
            aria-label="Resource details"
            // biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard users must be able to scroll the details pane.
            tabIndex={0}
            className="scroll-fade scroll-fade-52 scrollbar-none overflow-y-auto no-scrollbar min-h-0 flex-1 overscroll-contain focus-visible:ring-2 focus-visible:ring-foreground/20 focus-visible:ring-inset focus-visible:outline-none"
          >
            <div className="flex flex-col gap-4 px-1.5 pb-2">
              <SheetHeader className="space-y-1.5 p-0 text-left">
                <SheetTitle className="font-heading text-[26px] leading-[1.1] font-semibold tracking-[-0.02em] text-foreground chroma-text chroma-text-animate-once">
                  @{resource.name}
                </SheetTitle>

                <SheetDescription className="flex items-center gap-1.5 font-archivo text-xs tracking-wide text-foreground/65">
                  <SiteIcon icon={resource.icon} />
                  {resourceHost(resource.normalizedUrl)}
                </SheetDescription>
              </SheetHeader>

              <p className="text-[13px] leading-[1.7] text-foreground/80">
                {resource.description ??
                  "This site doesn't publish a description."}
              </p>

              {resource.categories.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {resource.categories.map((category) => (
                    <span
                      key={category}
                      className="rounded-md bg-foreground/[0.055] px-2 py-1 font-archivo text-[10px] font-medium tracking-[0.08em] text-foreground/65 capitalize"
                    >
                      {category}
                    </span>
                  ))}
                </div>
              )}

              {(resource.uploadedAt || resource.updatedAt) && (
                <dl className="grid grid-cols-2 gap-3 border-t border-border pt-3 font-archivo text-[11px] text-foreground/65">
                  <div>
                    <dt className="uppercase tracking-[0.08em]">Uploaded</dt>
                    <dd className="mt-1 text-foreground">
                      {formatLongDate(resource.uploadedAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-[0.08em]">Updated</dt>
                    <dd className="mt-1 text-foreground">
                      {formatLongDate(resource.updatedAt)}
                    </dd>
                  </div>
                </dl>
              )}

              {resource.status === "failed" && (
                <p className="text-[11px] leading-5 text-foreground/65">
                  Showing the last details we could read from this site.
                </p>
              )}
            </div>
          </section>

          <div className="shrink-0 px-1">
            <Button
              asChild
              className="h-11 w-full rounded-full bg-my-secondary text-sm font-medium text-white hover:bg-my-secondary/85"
            >
              <a
                href={resource.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit site
                <ArrowUpRight aria-hidden="true" data-icon="inline-end" />
              </a>
            </Button>
          </div>
        </div>
      )}
    </CarouselSheet>
  );
}
