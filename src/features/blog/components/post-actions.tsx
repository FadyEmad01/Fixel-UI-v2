"use client";

import { Check, ChevronDown, Copy, FileText } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";

/**
 * Post-level actions: copy the markdown, or open it raw.
 *
 * The markdown is produced on the server once and passed in, so "Copy page"
 * never has to fetch the `/md` route. This is the blog's slim counterpart to
 * the illustrations' `PageActions`, which also offers install surfaces that
 * posts do not have.
 */
export function PostActions({
  markdown,
  markdownHref,
}: {
  markdown: string;
  markdownHref: string;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  async function copyPage() {
    try {
      await navigator.clipboard.writeText(markdown);
    } catch {
      return;
    }

    setCopied(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Popover>
      <PopoverAnchor asChild>
        <div className="flex min-w-44 items-center xl:min-w-0">
          <Button
            onClick={copyPage}
            className="h-11 min-w-0 flex-1 gap-1.5 rounded-full rounded-r-none bg-my-secondary text-white hover:bg-my-secondary/85"
          >
            {copied ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            {copied ? "Copied" : "Copy Page"}
          </Button>
          <Separator orientation="vertical" className="bg-my-secondary/85" />
          <PopoverTrigger asChild>
            <Button
              size="icon-sm"
              aria-label="More post actions"
              className="size-11 rounded-full rounded-l-none bg-my-secondary text-white hover:bg-my-secondary/85"
            >
              <ChevronDown className="size-3.5" aria-hidden="true" />
            </Button>
          </PopoverTrigger>
        </div>
      </PopoverAnchor>
      <PopoverContent
        aria-label="Post actions"
        side="bottom"
        sideOffset={8}
        align="start"
        className="w-(--radix-popover-trigger-width) max-w-(--radix-popover-content-available-width) rounded-full bg-my-primary/70 p-1 text-foreground backdrop-blur-[20px] motion-reduce:animate-none! dark:bg-muted/80"
      >
        <Button
          asChild
          variant="ghost"
          className="w-full justify-start rounded-full"
        >
          <Link href={markdownHref}>
            <FileText aria-hidden="true" />
            View as Markdown
          </Link>
        </Button>
      </PopoverContent>
    </Popover>
  );
}
