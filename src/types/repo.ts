export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export type BuildIdea = {
  name: string;
  what_it_does: string;
  who_uses_it: string;
  why_useful: string;
  difficulty: Difficulty;
};

export type Repo = {
  id?: string;
  github_id: number;
  name: string;
  full_name: string;
  owner: string;
  description: string | null;
  html_url: string;
  stars: number;
  forks: number;
  watchers: number;
  open_issues: number;
  language: string | null;
  topics: string[];
  license: string | null;
  default_branch: string | null;
  readme_text?: string | null;
  ai_summary: string;
  one_sentence_summary: string;
  what_it_does: string;
  why_trending: string;
  who_should_use_it: string;
  setup_difficulty: Difficulty;
  best_use_cases: string[];
  build_ideas: BuildIdea[];
  risks: string[];
  trendy_verdict: string;
  trend_score: number;
  usefulness_score: number;
  opportunity_score: number;
  badge: string;
  tags: string[];
  last_pushed_at: string;
  fetched_at: string;
  created_at?: string;
  updated_at?: string;
};

export type RepoListResponse = {
  ok: true;
  source: "supabase" | "fallback";
  repos: Repo[];
  count: number;
};

export type RefreshMode = "fallback" | "live" | "live-unpersisted";

export type ApiErrorResponse = {
  ok: false;
  error: string;
  required?: string[];
};
