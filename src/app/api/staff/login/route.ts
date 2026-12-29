import { NextRequest, NextResponse } from "next/server";
import { createEmployeeSessionToken, employeePasswordMatchesFor, isSameOriginRequest, staffCookieOptions } from "@/lib/auth";
import { readDashboardData } from "@/lib/data";

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    if (!process.env.EMPLOYEE_PASSWORDS_JSON) return NextResponse.json({ error: "Employee sign-in is paused until individual employee passwords are configured by the administrator." }, { status: 503 });
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    if (!name || !employeePasswordMatchesFor(name, body?.password)) {
      return NextResponse.json({ error: "Employee name or password is incorrect." }, { status: 401 });
    }
    const data = await readDashboardData();
    const employee = data.settings.teamMembers.find((member) => member.trim().toLowerCase() === name.toLowerCase());
    if (!employee) return NextResponse.json({ error: "Your name is not in the Panel Pure team list. Ask the administrator to add it." }, { status: 403 });
    const response = NextResponse.json({ ok: true, employee });
    response.cookies.set("panel_pure_staff_session", createEmployeeSessionToken(employee), staffCookieOptions);
    return response;
  } catch {
    return NextResponse.json({ error: "Unable to sign in. Please try again." }, { status: 500 });
  }
}
