import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const username = "ivomahendra";
const output = resolve("src/data/github-repos.json");
const apiHeaders = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "ivomahendra-portfolio-build",
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {})
};

async function fetchAllPages(url) {
  const items = [];
  for (let page = 1; page <= 10; page += 1) {
    const separator = url.includes("?") ? "&" : "?";
    const response = await fetch(`${url}${separator}per_page=100&page=${page}`, {
      headers: apiHeaders
    });
    if (!response.ok) {
      throw new Error(`GitHub API returned ${response.status} for ${url}`);
    }
    const batch = await response.json();
    if (!Array.isArray(batch)) throw new Error("Unexpected GitHub API response.");
    items.push(...batch);
    if (batch.length < 100) return items;
  }
  throw new Error("GitHub pagination limit reached; refusing to publish an incomplete repository list.");
}

try {
  const [repositories, starredRepositories] = await Promise.all([
    fetchAllPages(`https://api.github.com/users/${username}/repos?sort=updated&type=owner`),
    fetchAllPages(`https://api.github.com/users/${username}/starred?sort=created&direction=desc`)
  ]);

  const ownerStarred = new Set(
    starredRepositories
      .filter((repo) => repo.owner?.login?.toLowerCase() === username.toLowerCase())
      .map((repo) => repo.full_name.toLowerCase())
  );

  const normalized = repositories
    .filter((repo) => !repo.fork && !repo.archived)
    .map((repo) => {
      const isOwnerStarred = ownerStarred.has(repo.full_name.toLowerCase());
      const hasProjectMetadata = Boolean(
        repo.description?.trim() || repo.language || (repo.topics || []).length
      );
      const isExcludedRepository = [
        `${username.toLowerCase()}/${username.toLowerCase()}`,
        `${username.toLowerCase()}/${username.toLowerCase()}.github.io`
      ].includes(repo.full_name.toLowerCase());
      const featured = !isExcludedRepository && hasProjectMetadata &&
        (repo.stargazers_count > 0 || isOwnerStarred);

      return {
        id: repo.id,
        fullName: repo.full_name,
        name: repo.name,
        description: repo.description ?? "",
        url: repo.html_url,
        homepage: repo.homepage || "",
        language: repo.language || "",
        stars: repo.stargazers_count,
        ownerStarred: isOwnerStarred,
        featured,
        featuredReason: featured
          ? [repo.stargazers_count > 0 ? "community-stars" : null, isOwnerStarred ? "owner-starred" : null].filter(Boolean)
          : [],
        forks: repo.forks_count,
        updatedAt: repo.updated_at,
        pushedAt: repo.pushed_at,
        createdAt: repo.created_at,
        topics: repo.topics || []
      };
    });

  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, `${JSON.stringify(normalized, null, 2)}\\n`);
  const featuredCount = normalized.filter((repo) => repo.featured).length;
  console.log(`Synced ${normalized.length} public repositories; ${featuredCount} qualify as featured.`);
} catch (error) {
  console.error(`GitHub sync failed: ${error.message}`);
  try {
    await readFile(output, "utf8");
    console.error("Keeping the last known repository snapshot; failing this build to avoid publishing stale data.");
  } catch {
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, "[]\\n");
  }
  process.exitCode = 1;
}
