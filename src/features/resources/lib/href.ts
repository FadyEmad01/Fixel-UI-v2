export type ResourcesSearchParams = Record<
  string,
  string | string[] | undefined
>;

/**
 * `/resources` URLs. Existing query parameters are carried through so changing
 * the open sheet or category does not discard search or future page filters.
 * Pagination cursors stay in memory and are never written to the page URL.
 */
export function resourcesHref(
  current: URLSearchParams | ResourcesSearchParams,
  updates: Record<string, string | undefined> = {},
): string {
  const params = new URLSearchParams();

  if (current instanceof URLSearchParams) {
    current.forEach((value, key) => {
      params.append(key, value);
    });
  } else {
    for (const [key, value] of Object.entries(current)) {
      if (Array.isArray(value)) {
        for (const item of value) params.append(key, item);
      } else if (value !== undefined) {
        params.append(key, value);
      }
    }
  }

  for (const [key, value] of Object.entries(updates)) {
    if (value === undefined) params.delete(key);
    else params.set(key, value);
  }

  params.delete("page");
  params.delete("cursor");

  const query = params.toString();
  return query ? `/resources?${query}` : "/resources";
}
