import Link from "next/link";
import { ExternalLink, GitFork, Star, TerminalSquare } from "lucide-react";
import type { Repo } from "@/types/repo";
import { compactNumber, dateLabel } from "@/lib/utils";
import { XpBar } from "@/components/xp-bar";
import { Button } from "@/components/ui/button";

export function RepoCard({ repo, rank }: { repo: Repo; rank: number }) {
  return (
    <article className="pixel-card group relative overflow-hidden border border-slate-800 bg-slate-950/70 p-4 shadow-[0_0_0_1px_rgba(55,245,255,.05)] transition duration-200 hover:-translate-y-1 hover:border-cyan-300/70 hover:shadow-[0_0_32px_rgba(55,245,255,.12)]">
      <div className="absolute right-0 top-0 h-10 w-10 border-l border-b border-cyan-300/30 bg-cyan-300/5" />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-cyan-300/60 bg-cyan-300/10 font-mono text-sm font-black text-cyan-100">
            #{rank}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate font-mono text-base font-bold text-white">{repo.name}</h3>
              <span className="border border-pink-400/50 bg-pink-400/10 px-2 py-1 font-mono text-[10px] uppercase text-pink-100">{repo.badge}</span>
            </div>
            <p className="font-mono text-xs text-slate-400">{repo.owner}</p>
          </div>
        </div>
        <div className="flex gap-3 font-mono text-xs text-slate-300">
          <span className="inline-flex items-center gap-1"><Star size={14} className="text-amber-300" />{compactNumber(repo.stars)}</span>
          <span className="inline-flex items-center gap-1"><GitFork size={14} className="text-lime-300" />{compactNumber(repo.forks)}</span>
        </div>
      </div>

      <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-300">{repo.one_sentence_summary}</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <XpBar label="Trend" value={repo.trend_score} tone="pink" />
        <XpBar label="Useful" value={repo.usefulness_score} tone="cyan" />
        <XpBar label="Opp" value={repo.opportunity_score} tone="lime" />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {[repo.language, repo.setup_difficulty, ...repo.tags.slice(0, 4)].filter(Boolean).map((tag) => (
          <span key={tag} className="border border-slate-700 bg-slate-900/80 px-2 py-1 font-mono text-[10px] uppercase text-slate-300">
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase text-slate-500">
          <TerminalSquare size={14} /> Updated {dateLabel(repo.last_pushed_at)}
        </span>
        <div className="flex gap-2">
          <Button asChild variant="primary" className="h-9 px-3">
            <Link href={`/repos/${repo.owner}/${repo.name}`}>Details</Link>
          </Button>
          <Button asChild className="h-9 px-3">
            <a href={repo.html_url} target="_blank" rel="noreferrer">GitHub <ExternalLink size={13} /></a>
          </Button>
        </div>
      </div>
    </article>
  );
}

