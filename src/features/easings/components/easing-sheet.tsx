"use client";

import * as React from "react";
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockLine,
} from "@/components/ui/code-block";
import { SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useHighlightedCode } from "@/hooks/use-highlighted-code";
import { CarouselSheet } from "@/shared/components/catalog/carousel-sheet";
import { useCarouselNavigation } from "@/shared/components/catalog/use-carousel-navigation";
import {
  cssEaseCode,
  gsapEaseCode,
  motionEaseCode,
  rawEaseCode,
} from "../lib/codegen";
import type { EasingSheetItem } from "../lib/types";
import { EasingCurveSvg } from "./easing-curve-svg";

export function EasingSheet({
  slug,
  selectedItem,
  items,
  onClose,
  onNavigate,
}: {
  slug: string | null;
  selectedItem: EasingSheetItem | null;
  items: EasingSheetItem[];
  onClose: () => void;
  onNavigate: (slug: string) => void;
}) {
  const [selectedSlug, setSelectedSlug] = React.useState<string | null>(slug);
  const [lastSlugProp, setLastSlugProp] = React.useState(slug);
  const [activeTab, setActiveTab] = React.useState("raw");

  if (slug !== lastSlugProp) {
    setLastSlugProp(slug);
    if (slug) setSelectedSlug(slug);
  }

  const availableItems = React.useMemo(() => {
    const seen = new Set<string>();
    const result: EasingSheetItem[] = [];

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

  const easing =
    availableItems.find((item) => item.slug === selectedSlug) ?? selectedItem;

  const positionLabel = nav.count
    ? `Easing ${nav.activePosition + 1} of ${nav.count}${easing ? `: ${easing.name}` : ""}`
    : "Easing";

  const cssCode = easing ? cssEaseCode(easing.points) : "";
  const motionCode = easing ? motionEaseCode(easing.points) : "";
  const gsapCode = easing ? gsapEaseCode(easing.points) : "";
  const rawCode = easing ? rawEaseCode(easing.points) : "";

  const cssLines = useHighlightedCode(cssCode, "css");
  const motionLines = useHighlightedCode(motionCode, "javascript");
  const gsapLines = useHighlightedCode(gsapCode, "javascript");
  const rawLines = useHighlightedCode(rawCode, "css");

  return (
    <CarouselSheet
      open={Boolean(slug)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      closeLabel="Close easing"
      navLabel="Easing navigation"
      positionLabel={positionLabel}
      prevLabel="Previous easing"
      nextLabel="Next easing"
      canNavigate={nav.canNavigate}
      onPrev={() => nav.navigate(-1)}
      onNext={() => nav.navigate(1)}
      dots={nav.visibleItems.map((item, offset) => {
        const index = nav.dotStart + offset;
        return {
          key: item.slug,
          label: `Show easing ${index + 1}: ${item.name}`,
          active: index === nav.activePosition,
          onSelect: () => {
            setSelectedSlug(item.slug);
            onNavigate(item.slug);
          },
        };
      })}
    >
      {easing ? (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
          <div className="relative aspect-video max-h-[38dvh] w-full shrink-0 overflow-hidden rounded-[20px] bg-my-bg p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:16px_16px]"
            />
            <div className="relative flex size-full items-center justify-center">
              <EasingCurveSvg
                points={easing.points}
                animate={true}
                showGrid
                width={140}
                height={140}
              />
            </div>
          </div>

          <section
            aria-label="Easing details"
            className="scroll-fade scroll-fade-20 scrollbar-none no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain focus-visible:ring-2 focus-visible:ring-foreground/20 focus-visible:ring-inset focus-visible:outline-none"
          >
            <div className="flex flex-col gap-4 px-1.5 pb-2">
              <SheetHeader className="space-y-1.5 p-0 text-left">
                <SheetTitle className="font-heading text-[26px] leading-[1.1] font-semibold tracking-[-0.02em] text-foreground chroma-text chroma-text-animate-once">
                  {easing.name}
                </SheetTitle>
              </SheetHeader>

              <p className="text-[13px] leading-[1.7] text-muted-foreground">
                {easing.description}
              </p>

              <div className="flex flex-col gap-2">
                <Tabs
                  defaultValue="raw"
                  className="w-full"
                  onValueChange={(value) => {
                    setActiveTab(value);
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <TabsList
                      variant="line"
                      className="h-auto w-auto justify-start gap-2.5 bg-transparent p-0"
                    >
                      <TabsTrigger
                        value="raw"
                        className="h-auto rounded-none px-0 py-1 text-sm font-normal text-muted-foreground after:hidden data-[state=active]:text-black data-[state=active]:underline underline-offset-2 dark:data-[state=active]:text-foreground"
                      >
                        Raw
                      </TabsTrigger>
                      <TabsTrigger
                        value="css"
                        className="h-auto rounded-none px-0 py-1 text-sm font-normal text-muted-foreground after:hidden data-[state=active]:text-black data-[state=active]:underline underline-offset-2 dark:data-[state=active]:text-foreground"
                      >
                        CSS
                      </TabsTrigger>
                      <TabsTrigger
                        value="motion"
                        className="h-auto rounded-none px-0 py-1 text-sm font-normal text-muted-foreground after:hidden data-[state=active]:text-black data-[state=active]:underline underline-offset-2 dark:data-[state=active]:text-foreground"
                      >
                        Motion
                      </TabsTrigger>
                      <TabsTrigger
                        value="gsap"
                        className="h-auto rounded-none px-0 py-1 text-sm font-normal text-muted-foreground after:hidden data-[state=active]:text-black data-[state=active]:underline underline-offset-2 dark:data-[state=active]:text-foreground"
                      >
                        GSAP
                      </TabsTrigger>
                    </TabsList>
                    <div className="flex items-center">
                      <CodeBlockCopyButton
                        value={
                          activeTab === "raw"
                            ? rawCode
                            : activeTab === "css"
                              ? cssCode
                              : activeTab === "motion"
                                ? motionCode
                                : gsapCode
                        }
                      />
                    </div>
                  </div>
                  <TabsContent value="raw" className="relative mt-0">
                    <CodeBlock className="rounded-lg bg-muted border-none">
                      <CodeBlockContent wrap className="rounded-lg p-3">
                        {rawLines.map((line, index) => (
                          // biome-ignore lint/suspicious/noArrayIndexKey: highlighted lines are a stable static list
                          <CodeBlockLine key={index}>{line}</CodeBlockLine>
                        ))}
                      </CodeBlockContent>
                    </CodeBlock>
                  </TabsContent>
                  <TabsContent value="css" className="relative mt-0">
                    <CodeBlock className="rounded-lg bg-muted border-none">
                      <CodeBlockContent wrap className="rounded-lg p-3">
                        {cssLines.map((line, index) => (
                          // biome-ignore lint/suspicious/noArrayIndexKey: highlighted lines are a stable static list
                          <CodeBlockLine key={index}>{line}</CodeBlockLine>
                        ))}
                      </CodeBlockContent>
                    </CodeBlock>
                  </TabsContent>
                  <TabsContent value="motion" className="relative mt-0">
                    <CodeBlock className="rounded-lg bg-muted border-none">
                      <CodeBlockContent wrap className="rounded-lg p-3">
                        {motionLines.map((line, index) => (
                          // biome-ignore lint/suspicious/noArrayIndexKey: highlighted lines are a stable static list
                          <CodeBlockLine key={index}>{line}</CodeBlockLine>
                        ))}
                      </CodeBlockContent>
                    </CodeBlock>
                  </TabsContent>
                  <TabsContent value="gsap" className="relative mt-0">
                    <CodeBlock className="rounded-lg bg-muted border-none">
                      <CodeBlockContent wrap className="rounded-lg p-3">
                        {gsapLines.map((line, index) => (
                          // biome-ignore lint/suspicious/noArrayIndexKey: highlighted lines are a stable static list
                          <CodeBlockLine key={index}>{line}</CodeBlockLine>
                        ))}
                      </CodeBlockContent>
                    </CodeBlock>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </CarouselSheet>
  );
}
