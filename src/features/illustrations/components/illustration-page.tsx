import { CatalogSkeleton } from "@/components/catalog-skeleton";
import { getSiteUrl } from "@/lib/site";
import { CatalogPage } from "@/shared/components/catalog/catalog-page";

import {
  ILLUSTRATION_CATEGORIES,
  illustrationCategories,
} from "../lib/categories";
import { illustrationsHref, illustrationViewerHref } from "../lib/href";
import { addCommands, installUrl } from "../lib/install";
import { allIllustrations, getIllustration } from "../lib/items";
import { IllustrationBrowser } from "./illustration-browser";

/** `?tag=` picks the family, `?slug=` the illustration whose sheet is open. */
export interface IllustrationSearchParams {
  /** Active family, e.g. `Input`. */
  tag?: string;
  /** The illustration whose catalog sheet is open. */
  slug?: string;
}

interface IllustrationPageProps {
  searchParams: Promise<IllustrationSearchParams>;
}

/**
 * The `/illustration` shell: header, family chips, search, and a grid.
 *
 * Mirrors `/resources` on purpose — one catalog pattern, two kinds of content.
 * The header is static; only the parts that read `searchParams` sit inside
 * Suspense, which Cache Components requires for dynamic data.
 */
export function IllustrationPage({ searchParams }: IllustrationPageProps) {
  return (
    <CatalogPage
      title="Illustrations"
      description="Coded wireframe illustrations you can install and drop into any React surface."
      fallback={<CatalogSkeleton chips search />}
    >
      <IllustrationsCatalog searchParams={searchParams} />
    </CatalogPage>
  );
}

/**
 * The `tag` filter is resolved here so a filtered view is shareable and the
 * grid stays server-rendered.
 */
async function IllustrationsCatalog({ searchParams }: IllustrationPageProps) {
  const { tag: activeCategory, slug: selectedSlug } = await searchParams;
  const categories = illustrationCategories();
  const tag =
    activeCategory && categories.includes(activeCategory)
      ? activeCategory
      : undefined;

  const site = getSiteUrl();
  const illustrations = tag
    ? allIllustrations().filter(
        (illustration) => ILLUSTRATION_CATEGORIES[illustration.slug] === tag,
      )
    : allIllustrations();
  const toSheetItem = (
    illustration: ReturnType<typeof allIllustrations>[number],
  ) => {
    const itemUrl = installUrl(site, illustration.slug);
    return {
      slug: illustration.slug,
      title: illustration.title,
      description: illustration.description,
      category: ILLUSTRATION_CATEGORIES[illustration.slug] ?? "Uncategorized",
      uploadedAt: illustration.uploadedAt,
      updatedAt: illustration.updatedAt,
      href: illustrationsHref(tag, illustration.slug),
      viewerHref: illustrationViewerHref(illustration.slug, tag),
      installCommand: addCommands(itemUrl).pnpm,
    };
  };
  const sheetItems = illustrations.map(toSheetItem);
  const selected = selectedSlug ? getIllustration(selectedSlug) : undefined;
  const selectedItem = selected ? toSheetItem(selected) : null;

  return (
    <IllustrationBrowser
      illustrations={sheetItems}
      categories={categories}
      activeCategory={tag}
      selectedSlug={selectedItem?.slug}
      selectedItem={selectedItem}
    />
  );
}
