import { NextRequest, NextResponse } from "next/server";
import { get } from "@vercel/blob";
import { employeeFromRequest, isAuthorized } from "@/lib/auth";
import { readDashboardData } from "@/lib/data";
import type { DataRow } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const preferredRegion = "bom1";

function isAssigned(row: DataRow, employee: string) {
  return String(row.assigned || "").split(/[,;\n]/).map((name) => name.trim().toLowerCase()).includes(employee.trim().toLowerCase());
}
function includesPath(value: unknown, pathname: string) {
  try { return (JSON.parse(String(value || "[]")) as string[]).includes(pathname); } catch { return false; }
}
export async function GET(request: NextRequest) {
  const employee = employeeFromRequest(request);
  const admin = isAuthorized(request);
  if (!employee && !admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const pathname = request.nextUrl.searchParams.get("pathname") || "";
  if (!pathname.startsWith("staff-proof/")) return NextResponse.json({ error: "Invalid photo path." }, { status: 400 });
  try {
    const data = await readDashboardData();
    const job = data.work.find((row) => includesPath(row.beforePhotos, pathname) || includesPath(row.afterPhotos, pathname));
    if (!job || (!admin && employee && !isAssigned(job, employee))) return NextResponse.json({ error: "Photo not found." }, { status: 404 });
    const result = await get(pathname, { access: "private", useCache: false });
    if (!result || result.statusCode !== 200 || !result.stream) return NextResponse.json({ error: "Photo not found." }, { status: 404 });
    const contentType = pathname.endsWith(".png") ? "image/png" : pathname.endsWith(".webp") ? "image/webp" : "image/jpeg";
    return new Response(result.stream, { headers: { "Cache-Control": "private, no-store", "Content-Type": contentType } });
  } catch {
    return NextResponse.json({ error: "Unable to load photo." }, { status: 500 });
  }
}
