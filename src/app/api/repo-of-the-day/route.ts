import { NextResponse } from "next/server";
import { getRepoOfTheDay } from "@/lib/repos";

export async function GET() {
  const { source, repo } = await getRepoOfTheDay();
  return NextResponse.json({ ok: true, source, repo });
}

