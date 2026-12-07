import { CatalogSkeleton } from "@/components/catalog-skeleton";
import { CatalogPage } from "@/shared/components/catalog/catalog-page";

import { allEasings, getEasing } from "../data";
import { easingsHref, easingViewerHref } from "../lib/href";
import type { EasingSheetItem } from "../lib/types";
import { EasingsBrowser } from "./easings-browser";

/** `?slug=` picks the easing whose sheet is open. */
export interface EasingsSearchParams {
  slug?: string;
}

interface EasingsPageProps {
  searchParams: Promise<EasingsSearchParams>;
}

/**
 * The `/easing` shell: a static header, then the grid.
 *
 * Only the part that reads `searchParams` sits inside Suspense, which Cache
 * Components requires for dynamic data.
 */
export function EasingsPage({ searchParams }: EasingsPageProps) {
  return (
    <CatalogPage
      title="Easings"
      description="Cubic bezier easing presets with live previews and code examples."
      fallback={<CatalogSkeleton />}
    >
      <EasingsCatalog searchParams={searchParams} />
    </CatalogPage>
  );
}

async function EasingsCatalog({ searchParams }: EasingsPageProps) {
  const { slug: selectedSlug } = await searchParams;
  const easings = allEasings();
  const toSheetItem = (
    easing: ReturnType<typeof allEasings>[number],
  ): EasingSheetItem => {
    return {
      slug: easing.slug,
      name: easing.name,
      description: easing.description,
      points: easing.points,
      href: easingsHref(easing.slug),
      viewerHref: easingViewerHref(easing.slug),
    };
  };
  const sheetItems = easings.map(toSheetItem);
  const selected = selectedSlug ? getEasing(selectedSlug) : undefined;
  const selectedItem = selected ? toSheetItem(selected) : null;

  return (
    <EasingsBrowser
      easings={sheetItems}
      selectedSlug={selectedItem?.slug}
      selectedItem={selectedItem}
    />
  );
}
