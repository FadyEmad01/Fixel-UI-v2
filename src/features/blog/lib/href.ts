export type BlogSearchParams = Record<string, string | string[] | undefined>;

/**
 * `/blog` URLs. Existing query parameters are carried through so changing the
 * open tag or search does not discard the other — the same contract as
 * `resourcesHref`, so a filtered + searched view stays shareable.
 */
export function blogHref(
  current: URLSearchParams | BlogSearchParams,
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

  const query = params.toString();
  return query ? `/blog?${query}` : "/blog";
}

export function postHref(slug: string): string {
  return `/blog/${encodeURIComponent(slug)}`;
}

/** The post as plain text, for "View as Markdown". */
export function postMarkdownHref(slug: string): string {
  return `${postHref(slug)}/md`;
}
