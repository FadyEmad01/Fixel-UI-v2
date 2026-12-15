import "server-only";
import { cacheLife } from "next/cache";

type GithubRepositoryResponse = {
  stargazers_count?: number;
};

export async function getGithubStars(
  username: string,
  repo: string,
): Promise<number> {
  "use cache";
  // Keep this cache at the five-minute prerender threshold.
  cacheLife({ revalidate: 300 });

  try {
    const response = await fetch(
      `https://api.github.com/repos/${username}/${repo}`,
    );

    if (!response.ok) {
      return 0;
    }

    const data = (await response.json()) as GithubRepositoryResponse;

    return data.stargazers_count ?? 0;
  } catch {
    return 0;
  }
}
