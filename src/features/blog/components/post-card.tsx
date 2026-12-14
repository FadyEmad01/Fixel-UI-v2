import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { formatLongDate } from "@/shared/lib/format-date";

import type { PostMeta } from "../lib/types";

/** One post in the `/blog` grid. The whole card is the link. */
export function PostCard({ post }: { post: PostMeta }) {
  return (
    <Link
      href={post.href}
      className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-muted/30"
    >
      <div className="flex items-center gap-2 font-archivo text-xs text-muted-foreground tabular-nums">
        <time dateTime={post.date}>{formatLongDate(post.date)}</time>
        <span aria-hidden="true">·</span>
        <span>{post.readingMinutes} min read</span>
      </div>

      <h2 className="mt-3 font-heading text-xl font-semibold leading-snug tracking-tight transition-colors group-hover:text-my-secondary">
        {post.title}
      </h2>

      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
        {post.description}
      </p>

      {post.tags.length > 0 ? (
        <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
          {post.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>
      ) : null}
    </Link>
  );
}
