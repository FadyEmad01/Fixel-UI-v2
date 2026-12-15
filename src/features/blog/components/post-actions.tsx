"use client";

import { Check, ChevronDown, Copy, FileText } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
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
    <div className="flex shrink-0 items-center">
      <div className="hidden items-center md:flex">
        <Button
          variant="secondary"
          size="sm"
          onClick={copyPage}
          className="h-8 gap-1.5 rounded-r-none md:h-7"
        >
          {copied ? (
            <Check className="size-3.5 text-green-600" aria-hidden="true" />
          ) : (
            <Copy className="size-3.5" aria-hidden="true" />
          )}
          {copied ? "Copied" : "Copy Page"}
        </Button>
        <Separator orientation="vertical" className="z-10 -mx-px h-7" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="secondary"
              size="icon-sm"
              aria-label="More post actions"
              className="h-8 rounded-l-none md:h-7"
            >
              <ChevronDown className="size-3.5" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem asChild>
              <Link href={markdownHref}>
                <FileText aria-hidden="true" />
                View as Markdown
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex items-center md:hidden">
        <Button
          variant="secondary"
          size="sm"
          onClick={copyPage}
          className="h-8 gap-1.5 rounded-r-none"
        >
          {copied ? (
            <Check className="size-3.5 text-green-600" aria-hidden="true" />
          ) : (
            <Copy className="size-3.5" aria-hidden="true" />
          )}
          {copied ? "Copied" : "Copy Page"}
        </Button>
        <Separator orientation="vertical" className="z-10 -mx-px h-4" />
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="secondary"
              size="icon-sm"
              aria-label="More post actions"
              className="h-8 rounded-l-none"
            >
              <ChevronDown className="size-3.5" aria-hidden="true" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-56 gap-1">
            <Button asChild variant="ghost" className="w-full justify-start">
              <Link href={markdownHref}>
                <FileText aria-hidden="true" />
                View as Markdown
              </Link>
            </Button>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
