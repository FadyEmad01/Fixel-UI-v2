import { postMarkdown } from "@/features/blog/lib/markdown";
import { allPosts, getPost } from "@/features/blog/lib/posts";

/**
 * The post as plain text, for "View as Markdown" and for handing to an
 * assistant. Kept at a static route so it can be fetched without JavaScript.
 */

export function generateStaticParams() {
  return allPosts().map((post) => ({ slug: post.slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const post = getPost(slug);

  if (!post) {
    return new Response("Post not found", { status: 404 });
  }

  return new Response(postMarkdown(post), {
    headers: {
      // `text/plain` so browsers render it inline instead of downloading.
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=3600",
    },
  });
}
