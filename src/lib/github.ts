import "server-only";

import { TRENDING_QUERIES } from "@/lib/constants";
import { enrichRepo } from "@/lib/ai";
import { scoreRepo, inferDifficulty } from "@/lib/scoring";
import type { Repo } from "@/types/repo";

type GitHubRepo = {
  id: number;
  name: string;
  full_name: string;
  owner: { login: string };
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  open_issues_count: number;
  language: string | null;
  topics?: string[];
  license?: { spdx_id?: string; name?: string } | null;
  default_branch: string;
  pushed_at: string;
};

const headers = () => ({
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": process.env.GITHUB_API_VERSION ?? "2022-11-28",
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
});

async function githubJson<T>(path: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const res = await fetch(`https://api.github.com${path}`, {
      headers: headers(),
      signal: controller.signal,
      next: { revalidate: 900 },
    });
    if (!res.ok) throw new Error(`GitHub ${res.status}: ${await res.text()}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchReadme(owner: string, repo: string) {
  try {
    const data = await githubJson<{ content?: string; encoding?: string }>(`/repos/${owner}/${repo}/readme`);
    if (!data.content) return "";
    return Buffer.from(data.content, "base64").toString("utf8").slice(0, 18_000);
  } catch {
    return "";
  }
}

function fallbackTags(repo: GitHubRepo) {
  const text = `${repo.name} ${repo.description ?? ""} ${(repo.topics ?? []).join(" ")}`.toLowerCase();
  return [
    text.includes("agent") ? "AI Agents" : "",
    text.includes("rag") ? "RAG" : "",
    text.includes("local") ? "Local AI" : "",
    text.includes("coding") || text.includes("code") ? "Coding" : "",
    text.includes("automation") || text.includes("workflow") ? "Automation" : "",
    text.includes("image") ? "Image AI" : "",
    text.includes("voice") ? "Voice AI" : "",
    text.includes("video") ? "Video AI" : "",
    repo.language ? repo.language : "",
    "LLM",
  ].filter(Boolean);
}

export async function normalizeGitHubRepo(repo: GitHubRepo): Promise<Repo> {
  const readme = await fetchReadme(repo.owner.login, repo.name);
  const base = {
    github_id: repo.id,
    name: repo.name,
    full_name: repo.full_name,
    owner: repo.owner.login,
    description: repo.description,
    html_url: repo.html_url,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    watchers: repo.watchers_count,
    open_issues: repo.open_issues_count,
    language: repo.language,
    topics: repo.topics ?? [],
    license: repo.license?.spdx_id || repo.license?.name || null,
    default_branch: repo.default_branch,
    readme_text: readme,
    last_pushed_at: repo.pushed_at,
    fetched_at: new Date().toISOString(),
  };
  const scores = scoreRepo(base);
  const difficulty = inferDifficulty(base);
  const enrichment = await enrichRepo({ ...base, ...scores, setup_difficulty: difficulty, tags: fallbackTags(repo) });
  return {
    ...base,
    ...scores,
    ai_summary: enrichment.ai_summary,
    one_sentence_summary: enrichment.one_sentence_summary,
    what_it_does: enrichment.what_it_does,
    why_trending: enrichment.why_trending,
    who_should_use_it: enrichment.who_should_use_it,
    setup_difficulty: enrichment.setup_difficulty ?? difficulty,
    best_use_cases: enrichment.best_use_cases,
    build_ideas: enrichment.build_ideas,
    risks: enrichment.risks,
    trendy_verdict: enrichment.trendy_verdict,
    badge: enrichment.badge,
    tags: enrichment.tags,
  };
}

export async function fetchTrendingRepos(limit = 18) {
  if (!process.env.GITHUB_TOKEN) throw new Error("GITHUB_TOKEN is required for live refresh");
  const perQuery = Math.max(3, Math.ceil(limit / 3));
  const seen = new Set<number>();
  const found: GitHubRepo[] = [];
  for (const query of TRENDING_QUERIES) {
    if (found.length >= limit) break;
    const params = new URLSearchParams({ q: query, sort: "stars", order: "desc", per_page: String(perQuery) });
    const data = await githubJson<{ items: GitHubRepo[] }>(`/search/repositories?${params.toString()}`);
    for (const repo of data.items ?? []) {
      if (!seen.has(repo.id)) {
        seen.add(repo.id);
        found.push(repo);
      }
      if (found.length >= limit) break;
    }
  }
  const normalized = await Promise.all(found.map(normalizeGitHubRepo));
  return normalized;
}

