import type { Difficulty, Repo } from "@/types/repo";

const aiKeywords = [
  "ai",
  "llm",
  "agent",
  "rag",
  "openai",
  "model",
  "automation",
  "local-ai",
  "generative",
  "inference",
  "coding",
];

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

const freshness = (date: string | null | undefined) => {
  if (!date) return 25;
  const days = (Date.now() - Date.parse(date)) / 86_400_000;
  if (!Number.isFinite(days)) return 25;
  if (days <= 3) return 100;
  if (days <= 14) return 85;
  if (days <= 45) return 65;
  if (days <= 120) return 45;
  return 20;
};

export function keywordRelevance(repo: Pick<Repo, "name" | "description" | "topics">) {
  const haystack = `${repo.name} ${repo.description ?? ""} ${repo.topics.join(" ")}`.toLowerCase();
  return clamp((aiKeywords.filter((keyword) => haystack.includes(keyword)).length / 5) * 100);
}

export function inferDifficulty(repo: Pick<Repo, "language" | "readme_text" | "topics">): Difficulty {
  const text = `${repo.language ?? ""} ${repo.readme_text ?? ""} ${repo.topics.join(" ")}`.toLowerCase();
  if (text.includes("docker") || text.includes("kubernetes") || text.includes("c++") || text.includes("cuda")) return "Advanced";
  if (text.includes("python") || text.includes("self-host") || text.includes("workflow")) return "Intermediate";
  return "Beginner";
}

export function scoreRepo(repo: Pick<Repo, "stars" | "forks" | "watchers" | "open_issues" | "topics" | "description" | "name" | "license" | "default_branch" | "readme_text" | "last_pushed_at">) {
  const starScore = clamp(Math.log10(Math.max(repo.stars, 1)) * 22);
  const forkScore = clamp(Math.log10(Math.max(repo.forks, 1)) * 25);
  const freshScore = freshness(repo.last_pushed_at);
  const relevance = keywordRelevance(repo);
  const activity = clamp(Math.log10(Math.max(repo.watchers + repo.open_issues, 1)) * 18);
  const readmeQuality = clamp(((repo.readme_text?.length ?? 0) / 2500) * 100);
  const docsSignals = clamp((repo.topics.length * 9) + (repo.license ? 25 : 0) + (repo.default_branch ? 15 : 0));
  const clarity = repo.description && repo.description.length > 40 ? 85 : 45;
  const trend_score = clamp(starScore * 0.3 + forkScore * 0.15 + freshScore * 0.2 + relevance * 0.25 + activity * 0.1);
  const usefulness_score = clamp(readmeQuality * 0.25 + docsSignals * 0.25 + freshScore * 0.2 + clarity * 0.2 + starScore * 0.1);
  const opportunity_score = clamp(relevance * 0.3 + clarity * 0.25 + (100 - Math.abs(65 - usefulness_score)) * 0.15 + trend_score * 0.2 + docsSignals * 0.1);
  return { trend_score, usefulness_score, opportunity_score };
}

export function sortRepos(repos: Repo[]) {
  return [...repos].sort((a, b) =>
    b.trend_score - a.trend_score ||
    b.opportunity_score - a.opportunity_score ||
    b.stars - a.stars ||
    Date.parse(b.last_pushed_at) - Date.parse(a.last_pushed_at),
  );
}

