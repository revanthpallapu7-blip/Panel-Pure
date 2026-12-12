import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  const options = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" as const, path: "/", maxAge: 0 };
  response.cookies.set("panel_pure_session", "", options);
  response.cookies.set("panel_pure_staff_session", "", options);
  return response;
}
