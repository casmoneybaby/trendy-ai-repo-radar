import "server-only";

import OpenAI from "openai";
import type { BuildIdea, Difficulty, Repo } from "@/types/repo";

type EnrichmentInput = Partial<Repo> & {
  github_id: number;
  name: string;
  full_name: string;
  owner: string;
  description: string | null;
  topics: string[];
  language: string | null;
};

type Enrichment = {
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
  badge: string;
  tags: string[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function cleanString(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : fallback;
}

function cleanStringArray(value: unknown, fallback: string[]) {
  if (!Array.isArray(value)) return fallback;
  const cleaned = value.filter((item): item is string => typeof item === "string" && item.trim().length > 0).map((item) => item.trim());
  return cleaned.length > 0 ? cleaned.slice(0, 8) : fallback;
}

function cleanDifficulty(value: unknown, fallback: Difficulty): Difficulty {
  return value === "Beginner" || value === "Intermediate" || value === "Advanced" ? value : fallback;
}

function cleanBuildIdeas(value: unknown, fallback: BuildIdea[]) {
  if (!Array.isArray(value)) return fallback;
  const ideas = value.flatMap((item) => {
    if (!isRecord(item)) return [];
    return [{
      name: cleanString(item.name, "Builder Launchpad"),
      what_it_does: cleanString(item.what_it_does, "Turns this repo into a focused product workflow."),
      who_uses_it: cleanString(item.who_uses_it, "Builders and operators."),
      why_useful: cleanString(item.why_useful, "Makes the repo easier to apply in a real workflow."),
      difficulty: cleanDifficulty(item.difficulty, "Intermediate"),
    }];
  });
  return ideas.length > 0 ? ideas.slice(0, 5) : fallback;
}

function mergeEnrichment(defaults: Enrichment, parsed: unknown): Enrichment {
  if (!isRecord(parsed)) return defaults;
  return {
    ai_summary: cleanString(parsed.ai_summary, defaults.ai_summary),
    one_sentence_summary: cleanString(parsed.one_sentence_summary, defaults.one_sentence_summary),
    what_it_does: cleanString(parsed.what_it_does, defaults.what_it_does),
    why_trending: cleanString(parsed.why_trending, defaults.why_trending),
    who_should_use_it: cleanString(parsed.who_should_use_it, defaults.who_should_use_it),
    setup_difficulty: cleanDifficulty(parsed.setup_difficulty, defaults.setup_difficulty),
    best_use_cases: cleanStringArray(parsed.best_use_cases, defaults.best_use_cases),
    build_ideas: cleanBuildIdeas(parsed.build_ideas, defaults.build_ideas),
    risks: cleanStringArray(parsed.risks, defaults.risks),
    trendy_verdict: cleanString(parsed.trendy_verdict, defaults.trendy_verdict),
    badge: cleanString(parsed.badge, defaults.badge),
    tags: cleanStringArray(parsed.tags, defaults.tags),
  };
}

function deterministic(repo: EnrichmentInput): Enrichment {
  const topicText = repo.topics.slice(0, 4).join(", ") || "AI development";
  const description = repo.description || `${repo.full_name} is an AI/open-source project builders may want to inspect.`;
  const agentish = `${repo.name} ${topicText}`.toLowerCase().includes("agent");
  const badge = agentish ? "AI Agent" : repo.opportunity_score && repo.opportunity_score >= 88 ? "Builder Pick" : "Worth Watching";
  return {
    ai_summary: `${description} Trendy reads it as a ${topicText} tool with practical builder potential.`,
    one_sentence_summary: `${repo.full_name} helps builders explore ${topicText.toLowerCase()} without starting from zero.`,
    what_it_does: description,
    why_trending: "It matches current AI builder demand, has visible GitHub momentum, and appears recently maintained.",
    who_should_use_it: "Builders, founders, developers, students, and AI agencies looking for useful open-source leverage.",
    setup_difficulty: repo.setup_difficulty ?? "Intermediate",
    best_use_cases: [`Build with ${topicText}`, "Prototype an AI workflow", "Create a content demo", "Package an agency service"],
    build_ideas: [
      {
        name: `${repo.name} Launchpad`,
        what_it_does: `Turns ${repo.name} into a guided SaaS-style workflow for a narrow user niche.`,
        who_uses_it: "Indie hackers and AI agencies.",
        why_useful: "It productizes an open-source capability into something easier to buy and use.",
        difficulty: repo.setup_difficulty ?? "Intermediate",
      },
      {
        name: "Content Demo Engine",
        what_it_does: "Creates short tutorials, templates, and demos around the repo's strongest use case.",
        who_uses_it: "Creators and developer educators.",
        why_useful: "Trending repos make timely, high-intent content.",
        difficulty: "Beginner",
      },
    ],
    risks: ["README quality and setup complexity should be checked before production use", "Open-source momentum can cool quickly"],
    trendy_verdict: `${badge}: useful enough to inspect and likely worth a builder experiment.`,
    badge,
    tags: [...new Set([...(repo.tags ?? []), ...repo.topics, repo.language ?? "AI"].filter(Boolean))].slice(0, 8),
  };
}

export async function enrichRepo(repo: EnrichmentInput): Promise<Enrichment> {
  const defaults = deterministic(repo);
  if (!process.env.OPENAI_API_KEY) return defaults;
  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await openai.responses.create({
      model: process.env.OPENAI_PRIMARY_MODEL ?? "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content: "Return concise JSON only. Explain GitHub AI repos for builders and beginners. Never invent stars, forks, owner, language, or dates.",
        },
        {
          role: "user",
          content: JSON.stringify({
            repo: {
              full_name: repo.full_name,
              description: repo.description,
              topics: repo.topics,
              language: repo.language,
              readme_excerpt: repo.readme_text?.slice(0, 6000),
              scores: {
                trend: repo.trend_score,
                usefulness: repo.usefulness_score,
                opportunity: repo.opportunity_score,
              },
            },
            schema: {
              ai_summary: "string",
              one_sentence_summary: "string",
              what_it_does: "string",
              why_trending: "string",
              who_should_use_it: "string",
              setup_difficulty: "Beginner|Intermediate|Advanced",
              best_use_cases: ["string"],
              build_ideas: [{ name: "string", what_it_does: "string", who_uses_it: "string", why_useful: "string", difficulty: "Beginner|Intermediate|Advanced" }],
              risks: ["string"],
              trendy_verdict: "string",
              badge: "string",
              tags: ["string"],
            },
          }),
        },
      ],
    });
    const text = response.output_text;
    return mergeEnrichment(defaults, JSON.parse(text));
  } catch {
    return defaults;
  }
}
