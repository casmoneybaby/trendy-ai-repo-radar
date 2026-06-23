create extension if not exists "pgcrypto";

create table if not exists public.repos (
  id uuid primary key default gen_random_uuid(),
  github_id bigint not null unique,
  name text not null,
  full_name text not null unique,
  owner text not null,
  description text,
  html_url text not null,
  stars integer not null default 0,
  forks integer not null default 0,
  watchers integer not null default 0,
  open_issues integer not null default 0,
  language text,
  topics text[] not null default '{}',
  license text,
  default_branch text,
  readme_text text,
  ai_summary text,
  one_sentence_summary text,
  what_it_does text,
  why_trending text,
  who_should_use_it text,
  setup_difficulty text,
  best_use_cases jsonb not null default '[]',
  build_ideas jsonb not null default '[]',
  risks text[] not null default '{}',
  trendy_verdict text,
  trend_score integer not null default 0 check (trend_score between 0 and 100),
  usefulness_score integer not null default 0 check (usefulness_score between 0 and 100),
  opportunity_score integer not null default 0 check (opportunity_score between 0 and 100),
  badge text,
  tags text[] not null default '{}',
  last_pushed_at timestamptz,
  fetched_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists repos_trend_score_idx on public.repos (trend_score desc);
create index if not exists repos_opportunity_score_idx on public.repos (opportunity_score desc);
create index if not exists repos_last_pushed_at_idx on public.repos (last_pushed_at desc);
create index if not exists repos_language_idx on public.repos (language);
create index if not exists repos_topics_idx on public.repos using gin (topics);
create index if not exists repos_tags_idx on public.repos using gin (tags);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists repos_set_updated_at on public.repos;
create trigger repos_set_updated_at
before update on public.repos
for each row execute function public.set_updated_at();

