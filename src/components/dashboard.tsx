"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, Radar, Search, Sparkles, Zap } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";
import { filterRepos, repoOfTheDay } from "@/lib/search";
import type { Repo } from "@/types/repo";
import { Button } from "@/components/ui/button";
import { RepoCard } from "@/components/repo-card";
import { XpBar } from "@/components/xp-bar";
import { compactNumber } from "@/lib/utils";

export function Dashboard({ repos, source }: { repos: Repo[]; source: string }) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<string[]>([]);
  const filtered = useMemo(() => filterRepos(repos, query, filters), [repos, query, filters]);
  const top = repoOfTheDay(repos);
  const rising = filtered.slice(1, 4);

  const toggleFilter = (filter: string) => {
    setFilters((current) => current.includes(filter) ? current.filter((item) => item !== filter) : [...current, filter]);
  };

  return (
    <main className="relative mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-5 sm:px-6 lg:px-8">
      <nav className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center border border-cyan-300 bg-cyan-300/10 text-cyan-100 shadow-[0_0_24px_rgba(55,245,255,.2)]">
            <Radar size={21} />
          </div>
          <div>
            <p className="font-display text-sm text-white">Trendy</p>
            <p className="font-mono text-[11px] uppercase text-slate-500">AI repo radar</p>
          </div>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase text-slate-400">
          <span className="h-2 w-2 bg-lime-300 shadow-[0_0_16px_rgba(163,255,18,.7)]" />
          {source === "fallback" ? "Demo fallback live" : "Supabase cache live"}
        </div>
      </nav>

      <section className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <motion.div initial={false} whileHover={{ y: -2 }} className="pixel-card border border-slate-800 bg-slate-950/80 p-5 sm:p-7">
          <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
            <div>
              <h1 className="font-display text-4xl leading-tight text-white sm:text-6xl">Trendy</h1>
              <p className="mt-4 text-2xl font-semibold text-cyan-100 sm:text-3xl">The daily AI repo radar for builders.</p>
              <p className="mt-3 max-w-2xl text-base leading-7 text-slate-300">
                Discover what&apos;s blowing up, understand why it matters, and find what you can build next.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button variant="primary" onClick={() => document.getElementById("leaderboard")?.scrollIntoView({ behavior: "smooth" })}>
                  Explore Today&apos;s Repos
                </Button>
                <Button variant="hot" onClick={() => document.getElementById("repo-of-day")?.scrollIntoView({ behavior: "smooth" })}>
                  View Repo of the Day
                </Button>
              </div>
            </div>
            <div className="grid gap-3">
              {[
                ["Repos scanned", repos.length.toString()],
                ["AI heat index", `${Math.round(repos.reduce((sum, repo) => sum + repo.trend_score, 0) / repos.length)} XP`],
                ["Stars tracked", compactNumber(repos.reduce((sum, repo) => sum + repo.stars, 0))],
              ].map(([label, value]) => (
                <div key={label} className="border border-slate-800 bg-slate-900/70 p-4">
                  <p className="font-mono text-[11px] uppercase text-slate-500">{label}</p>
                  <p className="mt-2 font-mono text-2xl font-bold text-white">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <aside id="repo-of-day" className="pixel-card border border-amber-300/50 bg-amber-300/10 p-5">
          <div className="flex items-center gap-2 font-mono text-xs uppercase text-amber-100"><Sparkles size={15} /> Repo of the Day</div>
          <h2 className="mt-4 font-mono text-2xl font-bold text-white">{top.full_name}</h2>
          <p className="mt-3 text-sm leading-6 text-slate-200">{top.trendy_verdict}</p>
          <div className="mt-5 space-y-3">
            <XpBar label="Trend" value={top.trend_score} tone="pink" />
            <XpBar label="Opportunity" value={top.opportunity_score} tone="lime" />
          </div>
          <Button asChild variant="primary" className="mt-5 w-full">
            <Link href={`/repos/${top.owner}/${top.name}`}>Open Intelligence File</Link>
          </Button>
        </aside>
      </section>

      <section className="grid gap-5 lg:grid-cols-[240px_1fr_320px]">
        <aside className="space-y-4">
          <div className="pixel-card border border-slate-800 bg-slate-950/70 p-4">
            <p className="mb-3 font-mono text-xs uppercase text-slate-400">Category filters</p>
            <div className="flex flex-wrap gap-2 lg:flex-col">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => toggleFilter(category)}
                  className={`border px-3 py-2 text-left font-mono text-[11px] uppercase transition ${filters.includes(category) ? "border-cyan-300 bg-cyan-300/10 text-cyan-100" : "border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-600"}`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section id="leaderboard" className="space-y-4">
          <div className="pixel-card flex flex-col gap-3 border border-slate-800 bg-slate-950/80 p-4 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-3 border border-slate-800 bg-black/40 px-3 py-3">
              <Search size={18} className="text-cyan-200" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search agents, RAG, local AI, coding tools..."
                className="w-full bg-transparent font-mono text-sm text-white outline-none placeholder:text-slate-600"
              />
            </div>
            <Button onClick={() => { setQuery(""); setFilters([]); }}>Clear</Button>
          </div>

          <div className="flex items-center justify-between">
            <h2 className="font-mono text-xl font-bold text-white">Today&apos;s Trending AI Repos</h2>
            <span className="font-mono text-xs uppercase text-slate-500">{filtered.length} results</span>
          </div>

          {filtered.length === 0 ? (
            <div className="pixel-card border border-slate-800 bg-slate-950/70 p-10 text-center text-slate-300">
              No repos match this scan. Clear filters or search another build signal.
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((repo, index) => <RepoCard key={repo.full_name} repo={repo} rank={index + 1} />)}
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <div className="pixel-card border border-slate-800 bg-slate-950/70 p-4">
            <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase text-slate-400"><Zap size={15} /> Rising Fast</div>
            <div className="space-y-3">
              {rising.map((repo) => (
                <Link key={repo.full_name} href={`/repos/${repo.owner}/${repo.name}`} className="block border border-slate-800 bg-slate-900/50 p-3 hover:border-cyan-300/60">
                  <p className="font-mono text-sm text-white">{repo.full_name}</p>
                  <p className="mt-1 font-mono text-[11px] text-lime-300">{repo.trend_score} trend XP</p>
                </Link>
              ))}
            </div>
          </div>
          <div className="pixel-card border border-slate-800 bg-slate-950/70 p-4">
            <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase text-slate-400"><Activity size={15} /> Buildable Opportunities</div>
            <p className="text-sm leading-6 text-slate-300">{top.build_ideas[0]?.name}: {top.build_ideas[0]?.what_it_does}</p>
          </div>
          <div className="pixel-card border border-slate-800 bg-slate-950/70 p-4">
            <p className="font-mono text-xs uppercase text-slate-400">Developer Power Tools</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {repos.filter((repo) => repo.tags.includes("Developer Tools")).slice(0, 4).map((repo) => (
                <span key={repo.full_name} className="border border-slate-700 px-2 py-1 font-mono text-[10px] uppercase text-cyan-100">{repo.name}</span>
              ))}
            </div>
          </div>
        </aside>
      </section>

      <footer className="border-t border-slate-800 py-6 text-center font-mono text-[11px] uppercase text-slate-500">
        Trendy scans GitHub metadata, README content, AI summaries, and builder opportunity signals.
      </footer>
    </main>
  );
}
