import "server-only";

import { createClient } from "@supabase/supabase-js";
import type { BuildIdea, Difficulty, Repo } from "@/types/repo";

const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;

export function hasSupabaseConfig() {
  return Boolean(url && serviceKey);
}

function getSupabase() {
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function asString(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim().length > 0 ? value : fallback;
}

function asNullableString(value: unknown) {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function asNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function asStringArray(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && item.trim().length > 0) : [];
}

function asDifficulty(value: unknown): Difficulty {
  return value === "Beginner" || value === "Intermediate" || value === "Advanced" ? value : "Intermediate";
}

function asBuildIdeas(value: unknown): BuildIdea[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const idea = item as Record<string, unknown>;
    return [{
      name: asString(idea.name, "Builder Launchpad"),
      what_it_does: asString(idea.what_it_does, "Turns the repo into a focused product or workflow."),
      who_uses_it: asString(idea.who_uses_it, "Builders and operators."),
      why_useful: asString(idea.why_useful, "Makes the open-source capability easier to use."),
      difficulty: asDifficulty(idea.difficulty),
    }];
  });
}

function normalizeRepo(row: Record<string, unknown>): Repo {
  const fullName = asString(row.full_name, "unknown/repo");
  const [fallbackOwner = "unknown", fallbackName = "repo"] = fullName.split("/");
  const owner = asString(row.owner, fallbackOwner);
  const name = asString(row.name, fallbackName);
  const topics = asStringArray(row.topics);
  const tags = asStringArray(row.tags);
  const description = asNullableString(row.description);

  return {
    id: asNullableString(row.id) ?? undefined,
    github_id: asNumber(row.github_id),
    name,
    full_name: fullName,
    owner,
    description,
    html_url: asString(row.html_url, `https://github.com/${owner}/${name}`),
    stars: asNumber(row.stars),
    forks: asNumber(row.forks),
    watchers: asNumber(row.watchers),
    open_issues: asNumber(row.open_issues),
    language: asNullableString(row.language),
    topics,
    license: asNullableString(row.license),
    default_branch: asNullableString(row.default_branch),
    readme_text: asNullableString(row.readme_text),
    ai_summary: asString(row.ai_summary, description ?? `${fullName} is an AI/open-source project worth inspecting.`),
    one_sentence_summary: asString(row.one_sentence_summary, description ?? `${fullName} helps builders explore an AI capability.`),
    what_it_does: asString(row.what_it_does, description ?? "This repo provides an AI-oriented open-source capability."),
    why_trending: asString(row.why_trending, "It matches current AI builder demand and has visible GitHub momentum."),
    who_should_use_it: asString(row.who_should_use_it, "Builders, founders, developers, and AI-curious teams."),
    setup_difficulty: asDifficulty(row.setup_difficulty),
    best_use_cases: asStringArray(row.best_use_cases),
    build_ideas: asBuildIdeas(row.build_ideas),
    risks: asStringArray(row.risks),
    trendy_verdict: asString(row.trendy_verdict, "Worth Watching: inspect the README and test the setup before production use."),
    trend_score: Math.max(0, Math.min(100, asNumber(row.trend_score))),
    usefulness_score: Math.max(0, Math.min(100, asNumber(row.usefulness_score))),
    opportunity_score: Math.max(0, Math.min(100, asNumber(row.opportunity_score))),
    badge: asString(row.badge, "Worth Watching"),
    tags,
    last_pushed_at: asString(row.last_pushed_at, new Date(0).toISOString()),
    fetched_at: asString(row.fetched_at, new Date().toISOString()),
    created_at: asNullableString(row.created_at) ?? undefined,
    updated_at: asNullableString(row.updated_at) ?? undefined,
  };
}

export async function getCachedRepos() {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("repos")
    .select("*")
    .order("trend_score", { ascending: false })
    .limit(60);
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => normalizeRepo(row));
}

export async function getCachedRepo(owner: string, repo: string) {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("repos")
    .select("*")
    .eq("owner", owner)
    .eq("name", repo)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? normalizeRepo(data) : null;
}

export async function upsertRepos(repos: Repo[]) {
  const supabase = getSupabase();
  if (!supabase) return { saved: 0, skipped: true };
  const { error } = await supabase.from("repos").upsert(repos, { onConflict: "github_id" });
  if (error) throw new Error(error.message);
  return { saved: repos.length, skipped: false };
}
