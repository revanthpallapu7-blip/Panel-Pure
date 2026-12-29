import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, isSameOriginRequest, passwordMatches, sessionCookieOptions } from "@/lib/auth";

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const body = await request.json();
    if (!passwordMatches(body?.password)) {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }
    const response = NextResponse.json({ ok: true });
    response.cookies.set("panel_pure_session", createSessionToken(), sessionCookieOptions);
    return response;
  } catch {
    return NextResponse.json({ error: "Unable to sign in" }, { status: 500 });
  }
}