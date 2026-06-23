import type { Repo } from "@/types/repo";
import { sortRepos } from "./scoring";

export function filterRepos(repos: Repo[], query = "", filters: string[] = []) {
  const q = query.trim().toLowerCase();
  const active = filters.map((filter) => filter.toLowerCase());
  return sortRepos(
    repos.filter((repo) => {
      const text = [
        repo.name,
        repo.owner,
        repo.full_name,
        repo.description,
        repo.language,
        repo.ai_summary,
        repo.one_sentence_summary,
        repo.what_it_does,
        repo.why_trending,
        ...repo.tags,
        ...repo.topics,
        ...repo.best_use_cases,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const queryMatch = !q || text.includes(q);
      const filterMatch = active.length === 0 || active.every((filter) => {
        if (filter === "recently updated") {
          return Date.now() - Date.parse(repo.last_pushed_at) < 1000 * 60 * 60 * 24 * 30;
        }
        if (filter === "high opportunity") return repo.opportunity_score >= 85;
        return text.includes(filter);
      });
      return queryMatch && filterMatch;
    }),
  );
}

export function repoOfTheDay(repos: Repo[]) {
  return sortRepos(repos)[0];
}

