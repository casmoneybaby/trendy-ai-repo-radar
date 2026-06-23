# Trendy

Discover trending AI repos before they blow up.

Trendy is a premium, gamified, pixel-inspired AI GitHub repository radar. It scans AI/open-source/LLM/agent repos, reads metadata and README content, generates simple explanations, scores each repo, and shows what builders can create with it.

## What Is Built

- Next.js App Router + TypeScript app
- Premium dark pixel dashboard UI
- Interactive search and category filters
- Ranked repo leaderboard with XP bars and badges
- Repo of the Day, Rising Fast, Beginner Friendly, Buildable Opportunities, and Developer Power Tools sections
- Repo detail pages at `/repos/[owner]/[repo]`
- GitHub REST integration and README fetching
- OpenAI enrichment pipeline with deterministic fallback
- Supabase persistence layer and SQL schema
- API routes:
  - `GET /api/repos`
  - `GET /api/repos/[owner]/[repo]`
  - `GET /api/search`
  - `GET /api/repo-of-the-day`
  - `POST /api/refresh`
- Fallback demo mode when env vars are missing

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

The app works without API keys using demo data.

## Environment Variables

Copy `.env.example` to `.env.local` and fill in:

```bash
GITHUB_TOKEN=
GITHUB_API_VERSION=2022-11-28
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
OPENAI_PRIMARY_MODEL=gpt-4.1-mini
REFRESH_SECRET=
REFRESH_LIMIT=18
```

Only `GITHUB_TOKEN` is required for live GitHub refresh. Supabase is required for persistence. OpenAI is optional because Trendy has deterministic enrichment fallback.

## Connect Supabase

1. Create a Supabase project.
2. Open the SQL editor.
3. Run `supabase/schema.sql`.
4. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local`.
5. Keep the service role key server-only.

## Refresh Repo Data

Development without a refresh secret:

```bash
curl -X POST http://localhost:3000/api/refresh
```

With a refresh secret:

```bash
curl -X POST http://localhost:3000/api/refresh \
  -H "Authorization: Bearer $REFRESH_SECRET"
```

The refresh route fetches GitHub search results, reads README files, enriches repo summaries, scores repos, and upserts Supabase when configured.

## Push To GitHub

```bash
git init
git add .
git commit -m "Make AI repo discovery actionable for builders" \
  -m "Constraint: Product must support live GitHub data and fallback demo mode.
Confidence: high
Scope-risk: moderate
Directive: Keep future data integrations server-only and preserve fallback UX.
Tested: npm run lint; npm run build; local homepage, detail, search, repo-of-day, and refresh smoke checks.
Not-tested: Live Supabase/OpenAI/GitHub credentials in production."
git branch -M main
git remote add origin https://github.com/<your-user>/trendy-ai-repo-radar.git
git push -u origin main
```

## Deploy To Vercel

1. Import the GitHub repo into Vercel.
2. Framework preset: Next.js.
3. Build command: `npm run build`.
4. Start command: `npm run start`.
5. Add the environment variables from `.env.example`.
6. Set `REFRESH_SECRET` in production.
7. Deploy.

## Known Limitations

- Star growth over time is inferred from current GitHub metadata, not historical snapshots.
- Refresh is synchronous and capped to keep the MVP simple.
- AI enrichment quality depends on README quality and available model credentials.
- No user accounts or saved watchlists yet.

## Next Features

- User accounts
- Saved repos and watchlists
- Weekly newsletter
- Chrome extension
- Personalized recommendations
- Founder opportunity dashboard
- Repo comparison
- Product Hunt launch tracker
- Historical star-growth tracking
- Community collections
- Sponsored placements
- Paid Pro plan

## Acceptance Checklist

- App runs locally
- Homepage loads
- Premium pixelated UI is visible
- Real GitHub data integration exists
- README fetching exists
- AI summary pipeline exists
- Supabase schema exists
- Repo cards display scores and summaries
- Repo detail pages work
- Search/filter works
- Refresh API route exists
- Fallback demo data exists
- Mobile layout works
- Build passes
- README is complete
- GitHub repo is ready
- Vercel deployment is ready
