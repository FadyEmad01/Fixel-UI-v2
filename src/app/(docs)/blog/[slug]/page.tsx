import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PostDoc } from "@/features/blog/components/post-doc";
import { adjacentPosts, allPosts, getPost } from "@/features/blog/lib/posts";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return allPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);

  if (!post) return { title: "Post not found" };

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: post.href },
    openGraph: {
      title: post.title,
      description: post.description,
      url: post.href,
      type: "article",
      images: ["/og-image.png"],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: ["/og-image.png"],
    },
  };
}

async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getPost(slug);

  if (!post) notFound();

  return <PostDoc post={post} {...adjacentPosts(slug)} />;
}

export default function Page({ params }: BlogPostPageProps) {
  return (
    <Suspense fallback={<main className="min-h-screen" />}>
      <BlogPostPage params={params} />
    </Suspense>
  );
}
