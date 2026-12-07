"use client";

import { Eye } from "lucide-react";
import Link from "next/link";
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
import { type IllustrationSlug, illustrations } from "../generated";
import { InstallCommand } from "./install-command";

export type IllustrationSheetItem = {
  slug: string;
  title: string;
  description: string;
  category: string;
  uploadedAt: string | null;
  updatedAt: string | null;
  href: string;
  viewerHref: string;
  installCommand: string;
};

export function IllustrationSheet({
  slug,
  selectedItem,
  items,
  onClose,
  onNavigate,
}: {
  slug: string | null;
  selectedItem: IllustrationSheetItem | null;
  items: IllustrationSheetItem[];
  onClose: () => void;
  onNavigate: (slug: string) => void;
}) {
  const [selectedSlug, setSelectedSlug] = React.useState<string | null>(slug);
  const [lastSlugProp, setLastSlugProp] = React.useState(slug);

  if (slug !== lastSlugProp) {
    setLastSlugProp(slug);
    if (slug) setSelectedSlug(slug);
  }

  const availableItems = React.useMemo(() => {
    const seen = new Set<string>();
    const result: IllustrationSheetItem[] = [];

    for (const item of items) {
      if (seen.has(item.slug)) continue;
      seen.add(item.slug);
      result.push(item);
    }

    if (selectedItem && !seen.has(selectedItem.slug)) {
      result.unshift(selectedItem);
    }

    return result;
  }, [items, selectedItem]);

  const nav = useCarouselNavigation({
    items: availableItems,
    selectedKey: selectedSlug,
    getKey: (item) => item.slug,
    onSelect: (key) => {
      setSelectedSlug(key);
      onNavigate(key);
    },
    enabled: Boolean(slug),
  });

  const illustration =
    availableItems.find((item) => item.slug === selectedSlug) ?? selectedItem;
  const Preview = illustration
    ? illustrations[illustration.slug as IllustrationSlug]
    : null;

  const positionLabel = nav.count
    ? `Illustration ${nav.activePosition + 1} of ${nav.count}${illustration ? `: ${illustration.title}` : ""}`
    : "Illustration";

  return (
    <CarouselSheet
      open={Boolean(slug)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      closeLabel="Close illustration"
      navLabel="Illustration navigation"
      positionLabel={positionLabel}
      prevLabel="Previous illustration"
      nextLabel="Next illustration"
      canNavigate={nav.canNavigate}
      onPrev={() => nav.navigate(-1)}
      onNext={() => nav.navigate(1)}
      dots={nav.visibleItems.map((item, offset) => {
        const index = nav.dotStart + offset;
        return {
          key: item.slug,
          label: `Show illustration ${index + 1}: ${item.title}`,
          active: index === nav.activePosition,
          onSelect: () => {
            setSelectedSlug(item.slug);
            onNavigate(item.slug);
          },
        };
      })}
    >
      {illustration ? (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
          <div className="relative aspect-video max-h-[38dvh] w-full shrink-0 overflow-hidden rounded-[20px] bg-my-bg p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:16px_16px]"
            />
            <div className="relative flex size-full items-center justify-center">
              {Preview ? (
                <Preview />
              ) : (
                <span className="font-heading text-4xl font-semibold text-muted-foreground/50">
                  {illustration.title.trim().charAt(0).toUpperCase() || "?"}
                </span>
              )}
            </div>
          </div>

          <section
            aria-label="Illustration details"
            // biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard users need to scroll the details pane.
            tabIndex={0}
            className="scroll-fade scroll-fade-52 scrollbar-none no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain focus-visible:ring-2 focus-visible:ring-foreground/20 focus-visible:ring-inset focus-visible:outline-none"
          >
            <div className="flex flex-col gap-4 px-1.5 pb-2">
              <SheetHeader className="space-y-1.5 p-0 text-left">
                <SheetTitle className="font-heading text-[26px] leading-[1.1] font-semibold tracking-[-0.02em] text-foreground chroma-text chroma-text-animate-once">
                  {illustration.title}
                </SheetTitle>
                <SheetDescription className="font-archivo text-xs tracking-wide text-foreground/65">
                  Fixel UI illustration
                </SheetDescription>
              </SheetHeader>

              <p className="text-[13px] leading-[1.7] text-foreground/80">
                {illustration.description}
              </p>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-md bg-foreground/[0.055] px-2 py-1 font-archivo text-[10px] font-medium tracking-[0.08em] text-foreground/65 capitalize">
                  {illustration.category}
                </span>
              </div>

              {(illustration.uploadedAt || illustration.updatedAt) && (
                <dl className="grid grid-cols-2 gap-3 border-t border-border pt-3 font-archivo text-[11px] text-foreground/65">
                  <div>
                    <dt className="uppercase tracking-[0.08em]">Uploaded</dt>
                    <dd className="mt-1 text-foreground">
                      {formatLongDate(illustration.uploadedAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-[0.08em]">Updated</dt>
                    <dd className="mt-1 text-foreground">
                      {formatLongDate(illustration.updatedAt)}
                    </dd>
                  </div>
                </dl>
              )}

              <div className="flex flex-col gap-2">
                <InstallCommand
                  command={illustration.installCommand}
                  className="bg-muted text-[11px]"
                />
              </div>
            </div>
          </section>

          <div className="shrink-0 px-1">
            <Button
              asChild
              className="h-11 w-full rounded-full bg-my-secondary text-sm font-medium text-white hover:bg-my-secondary/85"
            >
              <Link
                href={illustration.viewerHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                View Illustration
                <Eye aria-hidden="true" data-icon="inline-end" />
              </Link>
            </Button>
          </div>
        </div>
      ) : null}
    </CarouselSheet>
  );
}
