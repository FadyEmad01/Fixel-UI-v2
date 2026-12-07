"use client";

import { ArrowLeft, ArrowRight, X } from "lucide-react";
import type * as React from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent } from "@/components/ui/sheet";

export interface CarouselSheetDot {
  key: string;
  label: string;
  active: boolean;
  onSelect: () => void;
}

export interface CarouselSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Accessible label for the close button and title context. */
  closeLabel: string;
  /** Accessible label for the nav region (e.g. "Resource navigation"). */
  navLabel: string;
  /** Screen-reader position/status text announced politely. */
  positionLabel: string;
  prevLabel: string;
  nextLabel: string;
  canNavigate: boolean;
  onPrev: () => void;
  onNext: () => void;
  /** The already-windowed dots to render. */
  dots: CarouselSheetDot[];
  /** Sheet body (preview + details + actions). */
  children: React.ReactNode;
}

/**
 * Generic carousel sheet frame: floating glass sheet chrome, close button,
 * content slot, and prev/next + dot navigation. Feature-specific content is
 * passed as children; navigation state is owned by the caller.
 */
export function CarouselSheet({
  open,
  onOpenChange,
  closeLabel,
  navLabel,
  positionLabel,
  prevLabel,
  nextLabel,
  canNavigate,
  onPrev,
  onNext,
  dots,
  children,
}: CarouselSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className={[
          "data-[side=right]:inset-y-3 data-[side=right]:right-3",
          "data-[side=right]:h-auto",
          "data-[side=right]:w-[calc(100%_-_1.5rem)]",
          "data-[side=right]:max-w-[400px] data-[side=right]:sm:max-w-[400px]",
          "data-[side=right]:border-0",
          "flex flex-col gap-0 overflow-hidden rounded-[26px]",
          "bg-my-primary/90 p-3",
          "backdrop-blur-[20px] backdrop-saturate-150",
        ].join(" ")}
      >
        <SheetClose asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={closeLabel}
            title={`${closeLabel} (Esc)`}
            className="absolute top-5.5 right-6 z-20 size-9 rounded-full border-none bg-my-primary/70 text-foreground opacity-100 backdrop-blur-2xl transition hover:bg-my-primary/70 hover:text-foreground focus-visible:ring-1 focus-visible:ring-my-bg dark:focus-visible:ring-border"
          >
            <X aria-hidden="true" />
          </Button>
        </SheetClose>

        <div className="flex min-h-0 flex-1 flex-col">
          {children}

          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {positionLabel}
          </p>

          <nav
            aria-label={navLabel}
            className="flex shrink-0 items-center justify-between gap-2 px-0.5 pt-3 pb-0.5"
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onPrev}
              disabled={!canNavigate}
              aria-label={prevLabel}
              title={`${prevLabel} (←)`}
              className="size-10 shrink-0 rounded-full bg-my-primary px-8 text-foreground shadow-sm hover:bg-my-primary/70 hover:text-foreground disabled:opacity-40 dark:bg-muted"
            >
              <ArrowLeft aria-hidden="true" />
            </Button>

            {dots.length > 0 ? (
              <div className="flex min-w-0 items-center justify-center">
                {dots.map((dot) => (
                  <button
                    key={dot.key}
                    type="button"
                    onClick={dot.onSelect}
                    aria-label={dot.label}
                    aria-current={dot.active ? "true" : undefined}
                    className="group flex size-5 shrink-0 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:outline-none"
                  >
                    <span
                      className={[
                        "size-1.5 rounded-full transition-all duration-200",
                        dot.active
                          ? "scale-125 bg-foreground"
                          : "bg-foreground/20 group-hover:bg-foreground/45",
                      ].join(" ")}
                    />
                  </button>
                ))}
              </div>
            ) : null}

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onNext}
              disabled={!canNavigate}
              aria-label={nextLabel}
              title={`${nextLabel} (→)`}
              className="size-10 shrink-0 rounded-full bg-foreground px-8 text-background shadow-sm hover:bg-foreground/85 hover:text-background disabled:opacity-40"
            >
              <ArrowRight aria-hidden="true" />
            </Button>
          </nav>
        </div>
      </SheetContent>
    </Sheet>
  );
}
