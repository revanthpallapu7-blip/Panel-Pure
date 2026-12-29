import { NextRequest, NextResponse } from "next/server";
import { isAuthorized, isSameOriginRequest } from "@/lib/auth";
import { readDashboardData, writeDashboardData } from "@/lib/data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const preferredRegion = "bom1";

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const data = await readDashboardData();
    return NextResponse.json({ data }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "Unable to load dashboard data" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  if (!isAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const length = Number(request.headers.get("content-length") || 0);
    if (length > 5_000_000) return NextResponse.json({ error: "Data payload is too large" }, { status: 413 });
    const body = await request.json();
    const data = await writeDashboardData(body?.data);
    return NextResponse.json({ ok: true, data }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save dashboard data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}