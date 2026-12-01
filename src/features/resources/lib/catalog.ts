import { allResources, resourceCategories } from "./resources";
import { filterResources } from "./search";
import type { Resource } from "./types";

export const RESOURCE_PAGE_SIZE = 18;

export interface ResourcePage {
  resources: Resource[];
  nextCursor: string | null;
  hasMore: boolean;
  cursorFound: boolean;
}

export interface ResourceCatalog {
  /** The validated category, or `undefined` for the unfiltered view. */
  tag?: string;
  resources: Resource[];
  categories: string[];
}

/**
 * Everything `/resources` needs from one `?tag=` value.
 *
 * Validating here (rather than per component) keeps the count, the chips, and
 * the grid agreeing on what an unknown tag means: "All".
 */
export function resourceCatalog(activeCategory?: string): ResourceCatalog {
  const all = allResources();
  const categories = resourceCategories();
  const tag =
    activeCategory && categories.includes(activeCategory)
      ? activeCategory
      : undefined;

  return {
    tag,
    resources: tag
      ? all.filter((resource) => resource.categories.includes(tag))
      : all,
    categories,
  };
}

/** Return one stable cursor page for the active category and text search. */
export function resourcePage(
  activeCategory?: string,
  query?: string,
  cursor?: string | null,
): ResourcePage {
  const { resources: categoryResources } = resourceCatalog(activeCategory);
  return paginateResources(categoryResources, query, cursor);
}

/** Paginate a catalog already loaded by the caller. */
export function paginateResources(
  resources: Resource[],
  query?: string,
  cursor?: string | null,
): ResourcePage {
  const filteredResources = filterResources(resources, query ?? "");
  const cursorIndex = cursor
    ? filteredResources.findIndex(
        (resource) => resource.normalizedUrl === cursor,
      )
    : -1;
  const cursorFound = !cursor || cursorIndex >= 0;

  if (!cursorFound) {
    return { resources: [], nextCursor: null, hasMore: false, cursorFound };
  }

  const start = cursor ? cursorIndex + 1 : 0;
  const pageResources = filteredResources.slice(
    start,
    start + RESOURCE_PAGE_SIZE,
  );
  const hasMore = start + pageResources.length < filteredResources.length;

  return {
    resources: pageResources,
    nextCursor: hasMore ? (pageResources.at(-1)?.normalizedUrl ?? null) : null,
    hasMore,
    cursorFound,
  };
}
