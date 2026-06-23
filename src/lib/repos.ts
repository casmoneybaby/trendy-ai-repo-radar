import "server-only";

import { demoRepos } from "@/lib/demo-data";
import { filterRepos, repoOfTheDay } from "@/lib/search";
import { sortRepos } from "@/lib/scoring";
import { fetchTrendingRepos } from "@/lib/github";
import { getCachedRepo, getCachedRepos, hasSupabaseConfig, upsertRepos } from "@/lib/supabase";
import type { Repo } from "@/types/repo";

export async function listRepos(): Promise<{ source: "supabase" | "fallback"; repos: Repo[] }> {
  try {
    const cached = await getCachedRepos();
    if (cached && cached.length > 0) return { source: "supabase", repos: sortRepos(cached) };
  } catch {
    // Demo mode keeps the app usable while Supabase is being configured.
  }
  return { source: "fallback", repos: sortRepos(demoRepos) };
}

export async function findRepo(owner: string, repo: string) {
  try {
    const cached = await getCachedRepo(owner, repo);
    if (cached) return { source: "supabase" as const, repo: cached };
  } catch {
    // Fall through to demo data.
  }
  const found = demoRepos.find((item) => item.owner.toLowerCase() === owner.toLowerCase() && item.name.toLowerCase() === repo.toLowerCase());
  return found ? { source: "fallback" as const, repo: found } : null;
}

export async function searchRepos(query: string, filters: string[]) {
  const data = await listRepos();
  return { ...data, repos: filterRepos(data.repos, query, filters) };
}

export async function getRepoOfTheDay() {
  const data = await listRepos();
  return { ...data, repo: repoOfTheDay(data.repos) };
}

export async function refreshRepos(limit: number) {
  if (!process.env.GITHUB_TOKEN) {
    return {
      mode: "fallback" as const,
      repos: sortRepos(demoRepos),
      processed: demoRepos.length,
      saved: 0,
      failed: 0,
      errors: ["GITHUB_TOKEN is missing. Returning demo data; add env vars to enable live refresh."],
    };
  }
  const repos = await fetchTrendingRepos(limit);
  if (!hasSupabaseConfig()) {
    return {
      mode: "live-unpersisted" as const,
      repos,
      processed: repos.length,
      saved: 0,
      failed: 0,
      errors: ["Supabase is not configured; live GitHub repos were fetched but cannot power the dashboard until persistence is enabled."],
    };
  }
  const result = await upsertRepos(repos);
  return {
    mode: "live" as const,
    repos,
    processed: repos.length,
    saved: result.saved,
    failed: 0,
    errors: result.skipped ? ["Supabase is not configured; live repos were fetched but not persisted."] : [],
  };
}
