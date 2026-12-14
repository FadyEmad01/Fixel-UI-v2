import "server-only";

type GithubRepositoryResponse = {
  stargazers_count?: number;
};

export async function getGithubStars(
  username: string,
  repo: string,
): Promise<number> {
  // The navbar reads this during prerender; without a cache entry Next treats
  // the fetch as runtime data and blocks the static shell (every route).
  "use cache";
  try {
    const response = await fetch(
      `https://api.github.com/repos/${username}/${repo}`,
      {
        next: {
          revalidate: 60,
        },
      },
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
