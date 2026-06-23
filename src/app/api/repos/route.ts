import { NextResponse } from "next/server";
import { listRepos } from "@/lib/repos";

export async function GET() {
  const { source, repos } = await listRepos();
  return NextResponse.json({ ok: true, source, repos, count: repos.length });
}

