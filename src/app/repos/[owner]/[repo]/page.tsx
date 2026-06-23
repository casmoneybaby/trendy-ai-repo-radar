import { notFound } from "next/navigation";
import Link from "next/link";
import { ExternalLink, GitFork, ShieldAlert, Star } from "lucide-react";
import { findRepo } from "@/lib/repos";
import { compactNumber, dateLabel } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { XpBar } from "@/components/xp-bar";

export default async function RepoDetailPage({
  params,
}: {
  params: Promise<{ owner: string; repo: string }>;
}) {
  const { owner, repo: repoName } = await params;
  const result = await findRepo(owner, repoName);
  if (!result) notFound();
  const repo = result.repo;

  return (
    <main className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-5">
        <Button asChild>
          <Link href="/">Back to radar</Link>
        </Button>
      </div>

      <section className="pixel-card border border-cyan-300/40 bg-slate-950/80 p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-5 lg:flex-row">
          <div>
            <p className="font-mono text-xs uppercase text-cyan-200">{repo.badge} / {result.source}</p>
            <h1 className="mt-3 font-mono text-3xl font-black text-white sm:text-5xl">{repo.full_name}</h1>
            <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-300">{repo.one_sentence_summary}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {[repo.language, repo.license, repo.setup_difficulty, ...repo.tags].filter(Boolean).slice(0, 8).map((tag) => (
                <span key={tag} className="border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-[10px] uppercase text-slate-300">{tag}</span>
              ))}
            </div>
          </div>
          <div className="grid min-w-[260px] gap-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="border border-slate-800 bg-slate-900/70 p-3"><Star className="text-amber-300" size={16} /><p className="mt-2 font-mono text-lg">{compactNumber(repo.stars)}</p></div>
              <div className="border border-slate-800 bg-slate-900/70 p-3"><GitFork className="text-lime-300" size={16} /><p className="mt-2 font-mono text-lg">{compactNumber(repo.forks)}</p></div>
              <div className="border border-slate-800 bg-slate-900/70 p-3"><ShieldAlert className="text-pink-300" size={16} /><p className="mt-2 font-mono text-lg">{repo.open_issues}</p></div>
            </div>
            <Button asChild variant="primary"><a href={repo.html_url} target="_blank" rel="noreferrer">View on GitHub <ExternalLink size={15} /></a></Button>
          </div>
        </div>
      </section>

      <section className="mt-5 grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="pixel-card border border-slate-800 bg-slate-950/80 p-5">
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="works">How it works</TabsTrigger>
              <TabsTrigger value="ideas">Build ideas</TabsTrigger>
              <TabsTrigger value="setup">Setup guide</TabsTrigger>
              <TabsTrigger value="health">Repo health</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="space-y-5 text-slate-300">
              <Info title="What it does" body={repo.what_it_does} />
              <Info title="Why it is trending" body={repo.why_trending} />
              <Info title="Who should use it" body={repo.who_should_use_it} />
              <Info title="Trendy verdict" body={repo.trendy_verdict} />
            </TabsContent>
            <TabsContent value="works" className="space-y-5 text-slate-300">
              <Info title="README summary" body={repo.ai_summary} />
              <Info title="Best use cases" body={repo.best_use_cases.join(", ")} />
            </TabsContent>
            <TabsContent value="ideas" className="grid gap-3">
              {repo.build_ideas.map((idea) => (
                <div key={idea.name} className="border border-slate-800 bg-slate-900/60 p-4">
                  <h3 className="font-mono text-lg font-bold text-white">{idea.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{idea.what_it_does}</p>
                  <p className="mt-3 font-mono text-[11px] uppercase text-cyan-200">{idea.who_uses_it} / {idea.difficulty}</p>
                  <p className="mt-2 text-sm text-slate-400">{idea.why_useful}</p>
                </div>
              ))}
            </TabsContent>
            <TabsContent value="setup">
              <Info title="Setup difficulty" body={`${repo.setup_difficulty}. Start by reading the README, checking the license, cloning the repo, and running its documented install command. Trendy flags this as ${repo.setup_difficulty.toLowerCase()} because of language, README, and maintenance signals.`} />
            </TabsContent>
            <TabsContent value="health" className="space-y-4">
              <Info title="Last updated" body={dateLabel(repo.last_pushed_at)} />
              <Info title="Risks or limitations" body={repo.risks.join(" ")} />
              <Info title="Topics" body={repo.topics.join(", ")} />
            </TabsContent>
          </Tabs>
        </div>

        <aside className="space-y-4">
          <div className="pixel-card border border-slate-800 bg-slate-950/80 p-5">
            <h2 className="font-mono text-lg font-bold text-white">Score board</h2>
            <div className="mt-5 space-y-4">
              <XpBar label="Trend Score" value={repo.trend_score} tone="pink" />
              <XpBar label="Usefulness" value={repo.usefulness_score} tone="cyan" />
              <XpBar label="Opportunity" value={repo.opportunity_score} tone="lime" />
            </div>
          </div>
          <div className="pixel-card border border-slate-800 bg-slate-950/80 p-5">
            <h2 className="font-mono text-lg font-bold text-white">Can I use it?</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">License: {repo.license ?? "Check repo"}. Difficulty: {repo.setup_difficulty}. Default branch: {repo.default_branch ?? "unknown"}.</p>
          </div>
        </aside>
      </section>
    </main>
  );
}

function Info({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h2 className="font-mono text-sm font-bold uppercase text-cyan-100">{title}</h2>
      <p className="mt-2 leading-7 text-slate-300">{body}</p>
    </div>
  );
}
