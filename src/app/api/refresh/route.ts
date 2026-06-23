import { NextResponse } from "next/server";
import { refreshRepos } from "@/lib/repos";

function unauthorized(error: string) {
  return NextResponse.json({ ok: false, error, required: ["REFRESH_SECRET", "Authorization: Bearer <REFRESH_SECRET>"] }, { status: 401 });
}

export async function POST(request: Request) {
  const secret = process.env.REFRESH_SECRET;
  const isProduction = process.env.NODE_ENV === "production";
  const auth = request.headers.get("authorization") ?? "";
  if (secret && auth !== `Bearer ${secret}`) {
    return unauthorized("Invalid refresh secret.");
  }
  if (!secret && isProduction) {
    return unauthorized("REFRESH_SECRET is required for production refresh runs.");
  }

  const url = new URL(request.url);
  const requested = Number(url.searchParams.get("limit") ?? process.env.REFRESH_LIMIT ?? 18);
  const limit = Math.min(30, Math.max(1, Number.isFinite(requested) ? requested : 18));

  try {
    const result = await refreshRepos(limit);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        mode: "failed",
        saved: 0,
        processed: 0,
        failed: 1,
        errors: [error instanceof Error ? error.message : "Refresh failed"],
        repos: [],
      },
      { status: 502 },
    );
  }
}

export async function GET() {
  return NextResponse.json({ ok: false, error: "Use POST /api/refresh to refresh repo data." }, { status: 405 });
}
