// import { ArrowLeft, ArrowRight } from "lucide-react";
// import type { MDXComponents } from "mdx/types";
// import Link from "next/link";
// import type { ComponentType } from "react";

// import { getBaseMdxComponents } from "@/shared/components/mdx";
// import { formatLongDate } from "@/shared/lib/format-date";

// import { blogDocs } from "../generated/docs";
// import { postMarkdownHref } from "../lib/href";
// import { postMarkdown } from "../lib/markdown";
// import type { Post, PostMeta } from "../lib/types";
// import {
//   HeroSection,
//   MethodsSidebar,
//   PageLayout,
//   TableOfContents,
// } from "./doc-page";
// import { PostActions } from "./post-actions";

// /**
//  * The generated MDX map is typed as `{}` until the first post exists, so index
//  * it through a record rather than relying on the inferred literal type.
//  */
// const docs = blogDocs as Record<
//   string,
//   ComponentType<{ components?: MDXComponents }> | undefined
// >;

// /**
//  * One post's page, laid out with the same `doc-page` design the component
//  * docs use (copied from `feat/components`): a table of contents on the left,
//  * the article in the middle, and the post details plus actions on the right.
//  *
//  * The article itself is MDX rendered with the shared component map, overridden
//  * to the page's own type rhythm — section titles, muted prose, and lists that
//  * line up with the hero description, exactly as the component docs do it.
//  */
// export function PostDoc({
//   post,
//   previous,
//   next,
// }: {
//   post: Post;
//   previous?: PostMeta;
//   next?: PostMeta;
// }) {
//   const Doc = docs[post.slug];
//   const toc = post.headings.map((heading) => ({
//     label: heading.label,
//     href: `#${heading.id}`,
//   }));

//   const components = getBaseMdxComponents({
//     h2: (props) => <h2 {...props} className="text-xl font-medium mb-4 mt-12" />,
//     h3: (props) => <h3 {...props} className="text-lg font-medium mb-3 mt-8" />,
//     p: (props) => <p {...props} className="text-[#999] mb-6 leading-relaxed" />,
//     ul: (props) => (
//       <ul
//         {...props}
//         className="list-disc ms-6 mb-6 space-y-2 text-[#999] leading-relaxed"
//       />
//     ),
//     ol: (props) => (
//       <ol
//         {...props}
//         className="list-decimal ms-6 mb-6 space-y-2 text-[#999] leading-relaxed"
//       />
//     ),
//     li: (props) => <li {...props} className="leading-relaxed [&>p]:my-0" />,
//   });

//   return (
//     <PageLayout
//       leftSidebar={<TableOfContents items={toc} />}
//       rightSidebar={
//         <MethodsSidebar
//           publishedAt={formatLongDate(post.date)}
//           category={post.tags[0] ?? "Blog"}
//           tags={post.tags}
//           previewHref={post.href}
//         />
//       }
//     >
//       <HeroSection
//         title={post.title}
//         description={post.description}
//         author={post.author ? { name: post.author } : null}
//         posterSrc="/og-image.png"
//         actions={
//           <PostActions
//             markdown={postMarkdown(post)}
//             markdownHref={postMarkdownHref(post.slug)}
//           />
//         }
//       />

//       {Doc ? <Doc components={components} /> : null}

//       {previous || next ? (
//         <nav
//           aria-label="More posts"
//           className="mt-16 grid grid-cols-1 gap-4 border-t border-primary/15 pt-8 sm:grid-cols-2"
//         >
//           {previous ? (
//             <Link
//               href={previous.href}
//               className="group flex flex-col gap-1 rounded-xl border border-border p-5 transition-colors hover:border-primary/40 hover:bg-muted/30"
//             >
//               <span className="inline-flex items-center gap-1.5 font-archivo text-xs text-muted-foreground">
//                 <ArrowLeft className="size-3.5" aria-hidden="true" />
//                 Previous post
//               </span>
//               <span className="font-heading text-lg font-semibold leading-snug tracking-tight transition-colors group-hover:text-my-secondary">
//                 {previous.title}
//               </span>
//             </Link>
//           ) : (
//             <span />
//           )}

//           {next ? (
//             <Link
//               href={next.href}
//               className="group flex flex-col items-end gap-1 rounded-xl border border-border p-5 text-right transition-colors hover:border-primary/40 hover:bg-muted/30"
//             >
//               <span className="inline-flex items-center gap-1.5 font-archivo text-xs text-muted-foreground">
//                 Next post
//                 <ArrowRight className="size-3.5" aria-hidden="true" />
//               </span>
//               <span className="font-heading text-lg font-semibold leading-snug tracking-tight transition-colors group-hover:text-my-secondary">
//                 {next.title}
//               </span>
//             </Link>
//           ) : null}
//         </nav>
//       ) : null}
//     </PageLayout>
//   );
// }

import { ArrowLeft, ArrowRight } from "lucide-react";
import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import type { ComponentType } from "react";

import { cn } from "@/lib/utils";
import { getBaseMdxComponents } from "@/shared/components/mdx";
import { formatLongDate } from "@/shared/lib/format-date";

import { blogDocs } from "../generated/docs";
import { postMarkdownHref } from "../lib/href";
import { postMarkdown } from "../lib/markdown";
import type { Post, PostMeta } from "../lib/types";
import {
  HeroSection,
  MethodsSidebar,
  PageLayout,
  TableOfContents,
} from "./doc-page";
import { PostActions } from "./post-actions";

/**
 * The generated MDX map is typed as `{}` until the first post exists, so index
 * it through a record rather than relying on the inferred literal type.
 */
const docs = blogDocs as Record<
  string,
  ComponentType<{ components?: MDXComponents }> | undefined
>;

/**
 * One post's page, laid out with the same `doc-page` design the component
 * docs use (copied from `feat/components`): a table of contents on the left,
 * the article in the middle, and the post details plus actions on the right.
 *
 * The article itself is MDX rendered with the shared component map, overridden
 * to the page's own type rhythm — section titles, muted prose, and lists that
 * line up with the hero description, exactly as the component docs do it.
 */
export function PostDoc({
  post,
  previous,
  next,
}: {
  post: Post;
  previous?: PostMeta;
  next?: PostMeta;
}) {
  const Doc = docs[post.slug];
  const toc = post.headings.map((heading) => ({
    label: heading.label,
    href: `#${heading.id}`,
  }));

  // The article inherits the supplied page's rhythm: section titles, muted
  // prose, and lists that line up with the hero description — the same
  // overrides the component docs use. `scroll-mt` keeps anchor jumps clear of
  // the fixed navbar; everything else (images, tables, blockquotes, Shiki
  // code, callouts, steps) comes from the shared map untouched.
  const components = getBaseMdxComponents({
    h2: (props) => (
      <h2 {...props} className="scroll-mt-24 text-xl font-medium mb-4 mt-12" />
    ),
    h3: (props) => (
      <h3 {...props} className="scroll-mt-24 text-lg font-medium mb-3 mt-8" />
    ),
    p: (props) => <p {...props} className="text-[#999] mb-6 leading-relaxed" />,
    ul: (props) => (
      <ul
        {...props}
        className="list-disc ms-6 mb-6 space-y-2 text-[#999] leading-relaxed"
      />
    ),
    ol: (props) => (
      <ol
        {...props}
        className="list-decimal ms-6 mb-6 space-y-2 text-[#999] leading-relaxed"
      />
    ),
    li: (props) => <li {...props} className="leading-relaxed [&>p]:my-0" />,

    // Body video: `<video src="…" controls />` in the Markdown, framed like
    // the shared image treatment so media sits in the same rhythm as photos.
    video: ({ className, controls = true, ...props }) => (
      <video
        {...props}
        controls={controls}
        className={cn(
          "my-7 block h-auto w-full rounded-xl border border-border/40 ring-4 ring-my-primary/70",
          className,
        )}
      />
    ),
  });

  return (
    <PageLayout
      leftSidebar={<TableOfContents items={toc} />}
      rightSidebar={
        <MethodsSidebar
          publishedAt={formatLongDate(post.date)}
          author={post.author}
          category={post.tags[0] ?? "Blog"}
          tags={post.tags}
        />
      }
    >
      <HeroSection
        title={post.title}
        description={post.description}
        author={post.author ? { name: post.author } : null}
        videoSrc={post.video}
        posterSrc={post.poster ?? "/og-image.png"}
        actions={
          <PostActions
            markdown={postMarkdown(post)}
            markdownHref={postMarkdownHref(post.slug)}
          />
        }
      />

      {Doc ? <Doc components={components} /> : null}

      {previous || next ? (
        <nav
          aria-label="More posts"
          className="mt-16 grid grid-cols-1 gap-4 border-t border-primary/15 pt-8 sm:grid-cols-2"
        >
          {previous ? (
            <Link
              href={previous.href}
              className="group flex flex-col gap-1 rounded-xl border border-border p-5 transition-colors hover:border-primary/40 hover:bg-muted/30"
            >
              <span className="inline-flex items-center gap-1.5 font-archivo text-xs text-muted-foreground">
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                Previous post
              </span>
              <span className="font-heading text-lg font-semibold leading-snug tracking-tight transition-colors group-hover:text-my-secondary">
                {previous.title}
              </span>
            </Link>
          ) : (
            <span />
          )}

          {next ? (
            <Link
              href={next.href}
              className="group flex flex-col items-end gap-1 rounded-xl border border-border p-5 text-right transition-colors hover:border-primary/40 hover:bg-muted/30"
            >
              <span className="inline-flex items-center gap-1.5 font-archivo text-xs text-muted-foreground">
                Next post
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </span>
              <span className="font-heading text-lg font-semibold leading-snug tracking-tight transition-colors group-hover:text-my-secondary">
                {next.title}
              </span>
            </Link>
          ) : null}
        </nav>
      ) : null}
    </PageLayout>
  );
}
