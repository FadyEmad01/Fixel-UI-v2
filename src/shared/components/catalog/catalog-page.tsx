import type * as React from "react";
import { Suspense } from "react";

export interface CatalogPageProps {
  title: string;
  description: string;
  /** Optional node rendered beside the title (e.g. a count). */
  titleAccessory?: React.ReactNode;
  /** Fallback rendered while the catalog body resolves. */
  fallback: React.ReactNode;
  /** The catalog body (usually reads searchParams). */
  children: React.ReactNode;
}

/**
 * Shared catalog page frame: static header + a Suspense-wrapped body.
 * Each feature supplies its own body and skeleton fallback.
 */
export function CatalogPage({
  title,
  description,
  titleAccessory,
  fallback,
  children,
}: CatalogPageProps) {
  return (
    <div className="flex flex-col">
      <header className="flex flex-col items-start justify-between gap-2 md:flex-row md:items-end">
        <div className="flex gap-3 flex-row md:items-start md:justify-between">
          <h1 className="font-heading text-5xl font-semibold leading-[1.1] tracking-tight chroma-text chroma-text-animate-once lg:text-7xl">
            {title}
          </h1>
          {titleAccessory}
        </div>
        <p className="max-w-sm text-muted-foreground">{description}</p>
      </header>

      <hr className="my-6 border-primary/15" />

      <Suspense fallback={fallback}>{children}</Suspense>
    </div>
  );
}
