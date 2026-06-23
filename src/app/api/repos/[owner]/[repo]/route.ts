import { NextResponse } from "next/server";
import { findRepo } from "@/lib/repos";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ owner: string; repo: string }> },
) {
  const { owner, repo } = await params;
  const result = await findRepo(decodeURIComponent(owner), decodeURIComponent(repo));
  if (!result) {
    return NextResponse.json({ ok: false, error: "Repo not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, source: result.source, repo: result.repo });
}

