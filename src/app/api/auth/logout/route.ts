import { NextRequest, NextResponse } from "next/server";
import { isSameOriginRequest } from "@/lib/auth";

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
  const options = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" as const, path: "/", maxAge: 0 };
  response.cookies.set("panel_pure_session", "", options);
  response.cookies.set("panel_pure_staff_session", "", options);
  return response;
}
