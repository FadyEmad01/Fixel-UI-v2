// import Link from "next/link";

// import { Badge } from "@/components/ui/badge";
// import { formatLongDate } from "@/shared/lib/format-date";

// import type { PostMeta } from "../lib/types";

// /** One post in the `/blog` grid. The whole card is the link. */
// export function PostCard({ post }: { post: PostMeta }) {
//   return (
//     <Link
//       href={post.href}
//       className="group flex h-full flex-col rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-muted/30"
//     >
//       <div className="flex items-center gap-2 font-archivo text-xs text-muted-foreground tabular-nums">
//         <time dateTime={post.date}>{formatLongDate(post.date)}</time>
//         <span aria-hidden="true">·</span>
//         <span>{post.readingMinutes} min read</span>
//       </div>

//       <h2 className="mt-3 font-heading text-xl font-semibold leading-snug tracking-tight transition-colors group-hover:text-my-secondary">
//         {post.title}
//       </h2>

//       <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
//         {post.description}
//       </p>

//       {post.tags.length > 0 ? (
//         <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
//           {post.tags.map((tag) => (
//             <Badge key={tag} variant="outline">
//               {tag}
//             </Badge>
//           ))}
//         </div>
//       ) : null}
//     </Link>
//   );
// }

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { formatLongDate } from "@/shared/lib/format-date";

import type { PostMeta } from "../lib/types";
import { Calendar, Clock } from "lucide-react";

/** One post in the `/blog` grid. The whole card is the link. */
export function PostCard({ post }: { post: PostMeta }) {
  return (
    <Link
      href={post.href}
      className="group flex h-full flex-col rounded-lg bg-my-primary p-5 transition-colors hover:bg-my-primary/70"
    >
      <div className="flex flex-wrap items-center gap-3 font-archivo text-xs text-muted-foreground tabular-nums">
        <span className="flex items-center gap-1.5">
          <Calendar className="size-3.5" aria-hidden="true" />
          <time dateTime={post.date}>{formatLongDate(post.date)}</time>
        </span>

        <span className="flex items-center gap-1.5">
          <Clock className="size-3.5" aria-hidden="true" />
          <span>{post.readingMinutes} min read</span>
        </span>
      </div>

      <h2 className="mt-3 font-heading text-xl font-semibold leading-snug tracking-tight transition-colors group-hover:text-my-secondary group-hover:underline">
        {post.title}
      </h2>

      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
        {post.description}
      </p>

      {(post.author || post.tags.length > 0) ? (
        <div className="mt-auto flex flex-col gap-3 pt-4">
          {post.author ? (
            <p className="font-archivo text-xs text-muted-foreground">
              By <span className="font-medium text-foreground/90">{post.author}</span>
            </p>
          ) : null}

          {/* {post.tags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <Badge key={tag} className="rounded-sm bg-[#202020] px-1.5 py-0.5 font-archivo text-[10px] font-medium capitalize text-white">
                  {tag}
                </Badge>
              ))}
            </div>
          ) : null} */}
        </div>
      ) : null}
    </Link>
  );
}