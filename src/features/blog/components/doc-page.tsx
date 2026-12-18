"use client";

import { ChevronDown } from "lucide-react";
import { useInView } from "motion/react";
import {
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { LineNav } from "@/components/ui/line-nav";
import styles from "./toc-panel.module.css";

const tocSurface =
  "rounded-lg bg-my-primary/70 text-foreground backdrop-blur-[20px] dark:bg-muted/80";

// -----------------------------------------------------------------------------
// Reusable layout components
// -----------------------------------------------------------------------------

type PageLayoutProps = {
  leftSidebar: ReactNode;
  rightSidebar: ReactNode;
  children: ReactNode;
};

export function PageLayout({
  leftSidebar,
  rightSidebar,
  children,
}: PageLayoutProps) {
  return (
    <div className="min-h-screen">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-[15px] px-4 pt-20 pb-10 sm:px-[25px] lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:pt-0 xl:grid-cols-[250px_minmax(0,1fr)_250px]">
        {rightSidebar}
        <main className="mx-auto w-full min-w-0 max-w-[610px] lg:col-start-2 xl:row-start-1 xl:mt-[150px]">
          {children}
        </main>
        {/* Last in mobile flow so bottom sticky stops at the end of the post. */}
        {leftSidebar}
      </div>
    </div>
  );
}

type NavigationItem = {
  label: string;
  href: string;
};

/**
 * The active entry is whatever heading last crossed the top of the viewport;
 * the first entry stays active before any heading arrives, and the last entry
 * takes over once the document bottom is reached (the final heading may never
 * cross the threshold itself).
 */
function useActiveAnchor(
  items: NavigationItem[],
  progress: RefObject<SVGCircleElement | null>,
): string | undefined {
  const [active, setActive] = useState<string | undefined>(items[0]?.href);
  const key = items.map((item) => item.href).join("|");

  useEffect(() => {
    const hrefs = key.split("|").filter(Boolean);
    const article = document.querySelector("main");
    let frame = 0;

    function update() {
      if (frame) return;

      frame = requestAnimationFrame(() => {
        frame = 0;
        let current = hrefs[0];

        for (const href of hrefs) {
          const element = document.getElementById(href.slice(1));
          if (element && element.getBoundingClientRect().top <= 160) {
            current = href;
          }
        }

        if (
          hrefs.length > 1 &&
          window.scrollY > 0 &&
          window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 4
        ) {
          current = hrefs[hrefs.length - 1];
        }

        if (article && progress.current) {
          const end = article.getBoundingClientRect().bottom + window.scrollY;
          const distance = Math.max(1, end - window.innerHeight);
          const fraction = Math.max(0, Math.min(1, window.scrollY / distance));
          progress.current.setAttribute(
            "stroke-dashoffset",
            String(1 - fraction),
          );
        }

        setActive(current);
      });
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [key, progress]);

  return active;
}

export function TableOfContents({ items }: { items: NavigationItem[] }) {
  const progressRef = useRef<SVGCircleElement>(null);
  const activeHref = useActiveAnchor(items, progressRef);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const activeLabel = items.find((item) => item.href === activeHref)?.label;

  function jump(
    href: string,
    event: MouseEvent<HTMLAnchorElement>,
    collapse = false,
  ) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    )
      return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;

    event.preventDefault();
    window.history.replaceState(null, "", href);
    if (collapse) setOpen(false);
    requestAnimationFrame(() => {
      target.focus({ preventScroll: true });
      target.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "start",
      });
    });
  }

  if (!items.length) return null;

  return (
    <aside className="sticky bottom-[calc(1rem+env(safe-area-inset-bottom))] z-20 w-full max-w-[360px] min-w-0 self-center lg:static lg:z-auto lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:max-w-none lg:self-stretch xl:row-span-1">
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !open) return;
          event.stopPropagation();
          setOpen(false);
          triggerRef.current?.focus();
        }}
        className="relative lg:hidden"
      >
        <CollapsibleTrigger
          ref={triggerRef}
          className={`${tocSurface} group flex min-h-11 w-full items-center gap-3 px-3 py-1.5 text-left text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-6 shrink-0"
            fill="none"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="9" className="stroke-foreground/20" />
            <circle
              ref={progressRef}
              cx="12"
              cy="12"
              r="9"
              transform="rotate(-90 12 12)"
              className="stroke-my-secondary"
              pathLength="1"
              strokeDasharray="1 1"
              strokeDashoffset="1"
            />
          </svg>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-xs text-muted-foreground">On this page</span>
            <span className="truncate">{activeLabel}</span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className="size-4 shrink-0 rotate-180 group-data-[state=open]:rotate-0"
          />
        </CollapsibleTrigger>
        <CollapsibleContent
          inert={!open}
          className={`${tocSurface} ${styles.panel} absolute inset-x-0 bottom-full mb-2 max-h-[50dvh] overflow-y-auto overscroll-contain p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
        >
          <nav aria-label="On this page">
            {items.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={item.href === activeHref ? "location" : undefined}
                onClick={(event) => jump(item.href, event, true)}
                className="flex min-h-11 items-center rounded-lg px-2 py-2 text-sm text-muted-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring focus-visible:outline-none aria-[current=location]:bg-muted aria-[current=location]:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </CollapsibleContent>
      </Collapsible>
      {/* Centered in the viewport while stuck, instead of bottom-aligned
          against a calc() height. */}
      <div className="sticky top-0 hidden h-screen flex-col justify-center gap-6 lg:flex">
        {/* Line Nav (shadcn registry, chanhdai) replaces the plain TOC list.
            The scroll spy keeps its active marker synced with the article. */}
        <LineNav
          items={items.map((item) => ({
            title: item.label,
            href: item.href,
          }))}
          activeHref={activeHref}
          scrollActiveIntoView={false}
          onItemClick={(item, event) => jump(item.href, event)}
        />
      </div>
    </aside>
  );
}

/**
 * The blog posts' author line is a plain name, while the component docs carry
 * a structured author — same shape either way, declared here so this file
 * stays free of cross-feature imports.
 */
type DocAuthor = { name: string; url?: string } | null;

type HeroSectionProps = {
  title: string;
  description: string;
  author?: DocAuthor;
  publishedAt: string;
  tags: string[];
  videoSrc?: string;
  posterSrc?: string;
};

export function HeroSection({
  title,
  description,
  author,
  publishedAt,
  tags,
  videoSrc,
  posterSrc,
}: HeroSectionProps) {
  const textRef = useRef<HTMLHeadingElement>(null);
  const isInView = useInView(textRef, {
    once: false,
    amount: 0.5,
  });

  return (
    <section className="relative flex flex-col gap-4 mb-12">
      <h1
        ref={textRef}
        className={`leading-[1.15] font-heading text-3xl lg:text-4xl font-medium tracking-tight chroma-text chroma-text-animate ${
          isInView ? "chroma-text-animate-once" : ""
        }`}
      >
        {title}
      </h1>

      <div className="flex flex-col gap-2 xl:gap-1">
        <p className="order-last text-sm text-[#999] md:text-base xl:order-none">
          {description}
        </p>
        <p className={`flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground${author ? "" : " xl:hidden"}`}>
          {author ? (
            <span>
              by{" "}
              {author.url ? (
                <a
                  href={author.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-my-secondary underline-offset-2 hover:underline"
                >
                  {author.name}
                </a>
              ) : (
                <span className="font-medium text-my-secondary">
                  {author.name}
                </span>
              )}
            </span>
          ) : null}
          {author ? (
            <span aria-hidden="true" className="xl:hidden">
              ·
            </span>
          ) : null}
          <span className="xl:hidden">{publishedAt}</span>
        </p>
        {tags.length ? (
          <ul className="flex flex-wrap gap-1 xl:hidden" aria-label="Tags">
            {tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
              >
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {videoSrc || posterSrc ? (
        <div className="h-full w-full p-2 rounded-2xl bg-my-primary/70">
          {videoSrc ? (
            <video
              src={videoSrc}
              aria-label="preview"
              muted
              loop
              playsInline
              autoPlay
              className="h-full w-full rounded-lg aspect-video"
            />
          ) : (
            // biome-ignore lint/performance/noImgElement: component media is a static asset, not an optimizable remote image.
            <img
              src={posterSrc}
              alt=""
              className="h-full w-full rounded-lg aspect-video object-cover"
            />
          )}
        </div>
      ) : null}
    </section>
  );
}

// -----------------------------------------------------------------------------
// Reusable right sidebar components
// -----------------------------------------------------------------------------

export function MethodsSidebar({
  publishedAt,
  author,
  category,
  tags,
  actions,
}: {
  publishedAt: string;
  author?: string | null;
  category: string;
  tags: string[];
  actions?: ReactNode;
}) {
  return (
    <aside
      aria-label="Post details and actions"
      className="mx-auto w-full max-w-[610px] lg:col-start-2 lg:row-start-1 lg:mt-[150px] xl:col-start-3 xl:mt-0"
    >
      <div className="flex flex-col xl:sticky xl:top-[150px] xl:h-[calc(100dvh-170px)]">
        <p className="mb-3 hidden shrink-0 text-sm xl:block">Resource details</p>
        <div className="hidden min-h-0 flex-1 overflow-y-auto pr-2 custom-scrollbar xl:block">
          <dl className="mb-4 border-b-2 border-primary/15 pb-4 text-xs text-muted-foreground">
            <div className="flex items-center justify-between">
              <dt>Published</dt>
              <dd className="font-medium">{publishedAt}</dd>
            </div>
            {author ? (
              <div className="flex items-center justify-between">
                <dt>Author</dt>
                <dd className="font-medium">{author}</dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <dt>Category</dt>
              <dd className="font-medium">{category}</dd>
            </div>
          </dl>
          {tags.length ? (
            <ul className="mt-2 flex flex-wrap gap-1" aria-label="Tags">
              {tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-sm bg-muted px-1.5 py-0.5 font-archivo text-xs font-medium capitalize text-muted-foreground"
                >
                  {tag}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {actions ? (
          <div className="ms-auto w-fit shrink-0 xl:mt-auto xl:w-full  xl:pt-4">
            {actions}
          </div>
        ) : null}
      </div>
    </aside>
  );
}
