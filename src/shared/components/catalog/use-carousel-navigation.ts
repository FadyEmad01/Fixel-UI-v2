"use client";

import * as React from "react";

export type CarouselDirection = -1 | 1;

export interface CarouselNavigationOptions<T> {
  /** Ordered items to navigate. */
  items: readonly T[];
  /** Key of the currently selected item, or null when closed/none. */
  selectedKey: string | null;
  /** Returns a stable key for an item. */
  getKey: (item: T) => string;
  /** Called when navigation selects a different key. */
  onSelect: (key: string) => void;
  /** Whether keyboard navigation is active (typically the sheet is open). */
  enabled?: boolean;
  /** Wrap around at the ends. Defaults to true. */
  loop?: boolean;
  /** Max number of dots to render at once. Defaults to 7. */
  windowSize?: number;
}

export interface CarouselNavigation<T> {
  items: readonly T[];
  activeIndex: number;
  /** Index clamped to 0 for display when nothing is selected. */
  activePosition: number;
  count: number;
  canNavigate: boolean;
  /** Move one step in either direction. */
  navigate: (direction: CarouselDirection) => void;
  /** Select a key (no-op when it is already selected). */
  select: (key: string) => void;
  /** Start index of the visible dot window. */
  dotStart: number;
  /** Items inside the visible dot window. */
  visibleItems: readonly T[];
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return Boolean(
    target.closest(
      'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
    ),
  );
}

/**
 * Generic carousel navigation: index/wrap, a sliding dot window, and
 * ArrowLeft/ArrowRight keyboard handling. Selection state is owned by the caller.
 */
export function useCarouselNavigation<T>({
  items,
  selectedKey,
  getKey,
  onSelect,
  enabled = true,
  loop = true,
  windowSize = 7,
}: CarouselNavigationOptions<T>): CarouselNavigation<T> {
  const count = items.length;
  const activeIndex = React.useMemo(() => {
    if (selectedKey == null) return -1;
    return items.findIndex((item) => getKey(item) === selectedKey);
  }, [items, selectedKey, getKey]);

  const activePosition = activeIndex < 0 ? 0 : activeIndex;
  const canNavigate = count > 1;

  const select = React.useCallback(
    (key: string) => {
      if (key === selectedKey) return;
      onSelect(key);
    },
    [selectedKey, onSelect],
  );

  const navigate = React.useCallback(
    (direction: CarouselDirection) => {
      if (count < 2) return;
      const index = Math.max(
        0,
        items.findIndex((item) => getKey(item) === selectedKey),
      );
      const nextIndex = loop
        ? (index + direction + count) % count
        : Math.min(count - 1, Math.max(0, index + direction));
      const next = items[nextIndex];
      if (!next) return;
      select(getKey(next));
    },
    [count, items, selectedKey, getKey, loop, select],
  );

  React.useEffect(() => {
    if (!enabled || count < 2) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      ) {
        return;
      }
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (isTypingTarget(event.target)) return;

      event.preventDefault();
      navigate(event.key === "ArrowLeft" ? -1 : 1);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled, count, navigate]);

  const dotStart = Math.max(
    0,
    Math.min(activePosition - Math.floor(windowSize / 2), count - windowSize),
  );
  const visibleItems = items.slice(dotStart, dotStart + windowSize);

  return {
    items,
    activeIndex,
    activePosition,
    count,
    canNavigate,
    navigate,
    select,
    dotStart,
    visibleItems,
  };
}
