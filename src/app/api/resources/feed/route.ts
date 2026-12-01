import { resourcePage } from "@/features/resources/lib/catalog";

/** Cursor-paginated resource cards for the Resources page. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const cursor = params.get("cursor");
  const page = resourcePage(
    params.get("tag") ?? undefined,
    params.get("q") ?? undefined,
    cursor,
  );

  if (!page.cursorFound) {
    return Response.json(
      { error: "The resource cursor is no longer valid." },
      {
        status: 400,
        headers: { "cache-control": "private, no-store" },
      },
    );
  }

  return Response.json(
    {
      resources: page.resources,
      nextCursor: page.nextCursor,
      hasMore: page.hasMore,
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
