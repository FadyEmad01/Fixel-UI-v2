import type { Metadata } from "next";

import {
  BlogPage,
  type BlogSearchParams,
} from "@/features/blog/components/blog-page";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Notes on the design and the build — written in Markdown, shipped from git.",
};

export default function Page({
  searchParams,
}: {
  searchParams: Promise<BlogSearchParams>;
}) {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 pt-32 pb-16 md:px-6 lg:px-8">
      {/* `searchParams` is awaited inside the feature's Suspense boundary, so
          the static shell below streams first. */}
      <BlogPage searchParams={searchParams} />
    </main>
  );
}
