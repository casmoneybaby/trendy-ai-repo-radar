import { NextResponse } from "next/server";
import { searchRepos } from "@/lib/repos";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get("q") ?? "";
  const filters = url.searchParams.getAll("filter").flatMap((item) => item.split(",")).map((item) => item.trim()).filter(Boolean);
  const { source, repos } = await searchRepos(query, filters);
  return NextResponse.json({ ok: true, source, query, filters, repos, count: repos.length });
}

