type GitHubRepository = {
  full_name: string;
  fork: boolean;
};

type GitHubRepositoryContributor = {
  login?: string;
  type?: string;
  avatar_url?: string;
  html_url?: string;
  contributions?: number;
};

export type OrganizationContributor = {
  id: string;
  name: string;
  github: string;
  avatar: string;
  role: string;
  contributions: number;
};

const PAGE_SIZE = 100;
const CACHE_SECONDS = 60 * 60;

async function getGitHubPage<T>(url: string): Promise<T[]> {
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    next: { revalidate: CACHE_SECONDS },
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) throw new Error(`GitHub API returned ${response.status} for ${url}`);
  const data: unknown = await response.json();
  if (!Array.isArray(data)) throw new Error(`GitHub API returned an invalid list for ${url}`);
  return data as T[];
}

async function getAllPages<T>(urlForPage: (page: number) => string): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; ; page += 1) {
    const currentPage = await getGitHubPage<T>(urlForPage(page));
    items.push(...currentPage);
    if (currentPage.length < PAGE_SIZE) return items;
  }
}

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  callback: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;

  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, async () => {
      while (nextIndex < items.length) {
        const index = nextIndex++;
        results[index] = await callback(items[index]);
      }
    }),
  );

  return results;
}

export async function getOrganizationContributors(): Promise<OrganizationContributor[]> {
  const organization = process.env.GITHUB_ORGANIZATION || "Tradition-Learning-Community";
  const encodedOrganization = encodeURIComponent(organization);
  const repositories = await getAllPages<GitHubRepository>((page) =>
    `https://api.github.com/orgs/${encodedOrganization}/repos?type=public&sort=updated&per_page=${PAGE_SIZE}&page=${page}`,
  );
  const sourceRepositories = repositories.filter((repository) => !repository.fork);
  const failures: string[] = [];

  const contributorLists = await mapWithConcurrency(sourceRepositories, 4, async (repository) => {
    try {
      const [owner, name] = repository.full_name.split("/");
      if (!owner || !name) return [];
      return await getAllPages<GitHubRepositoryContributor>((page) =>
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/contributors?per_page=${PAGE_SIZE}&page=${page}`,
      );
    } catch (error) {
      failures.push(repository.full_name);
      console.warn(`Could not load GitHub contributors for ${repository.full_name}.`, error);
      return [];
    }
  });

  if (sourceRepositories.length > 0 && failures.length === sourceRepositories.length) {
    throw new Error("Could not load contributors from any public organization repository.");
  }

  const contributors = new Map<string, OrganizationContributor>();
  for (const contributor of contributorLists.flat()) {
    if (!contributor.login || contributor.type === "Bot") continue;
    const login = contributor.login.toLowerCase();
    const current = contributors.get(login);
    contributors.set(login, {
      id: `github-${login}`,
      name: contributor.login,
      github: contributor.html_url || `https://github.com/${contributor.login}`,
      avatar: contributor.avatar_url || `https://github.com/${contributor.login}.png`,
      role: "Contributeur GitHub",
      contributions: (current?.contributions || 0) + (contributor.contributions || 0),
    });
  }

  return Array.from(contributors.values()).sort(
    (left, right) => right.contributions - left.contributions || left.name.localeCompare(right.name),
  );
}
