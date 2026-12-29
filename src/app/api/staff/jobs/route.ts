import { NextRequest, NextResponse } from "next/server";
import { employeeFromRequest, isSameOriginRequest } from "@/lib/auth";
import { readDashboardData, writeDashboardData } from "@/lib/data";
import type { DataRow } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const preferredRegion = "bom1";

function isAssigned(row: DataRow, employee: string) {
  return String(row.assigned || "").split(/[,;\n]/).map((name) => name.trim().toLowerCase()).includes(employee.trim().toLowerCase());
}
export async function GET(request: NextRequest) {
  const employee = employeeFromRequest(request);
  if (!employee) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const data = await readDashboardData();
    const jobs = data.work.filter((row) => isAssigned(row, employee));
    const wages = data.finance.filter((row) =>
      row.category === "Employee wage" &&
      String(row.employee || "").trim().toLowerCase() === employee.trim().toLowerCase()
    ).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    return NextResponse.json({ employee, jobs, wages }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "Unable to load assigned jobs." }, { status: 500 });
  }
}
export async function DELETE(request: NextRequest) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const employee = employeeFromRequest(request);
  if (!employee) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const id = String(body?.id || "");
    if (!id) return NextResponse.json({ error: "Missing job ID." }, { status: 400 });
    const data = await readDashboardData();
    const target = data.work.find((row) => row.id === id);
    if (!target) return NextResponse.json({ error: "Job not found." }, { status: 404 });
    if (!isAssigned(target, employee)) return NextResponse.json({ error: "You can only delete jobs assigned to your account." }, { status: 403 });
    const work = data.work.filter((row) => row.id !== id);
    await writeDashboardData({ ...data, work });
    return NextResponse.json({ ok: true, deletedId: id });
  } catch {
    return NextResponse.json({ error: "Unable to delete assigned job." }, { status: 500 });
  }
}
export async function PATCH(request: NextRequest) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const employee = employeeFromRequest(request);
  if (!employee) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const id = String(body?.id || "");
    const status = String(body?.status || "");
    if (!id || !["Scheduled", "In Progress", "Completed"].includes(status)) {
      return NextResponse.json({ error: "Invalid job update." }, { status: 400 });
    }
    const data = await readDashboardData();
    const index = data.work.findIndex((row) => row.id === id && isAssigned(row, employee));
    if (index < 0) return NextResponse.json({ error: "This job is not assigned to your account." }, { status: 403 });
    const work = [...data.work];
    if (status === "Completed") {
      const hasBefore = (() => { try { return JSON.parse(String(work[index].beforePhotos || "[]")).length > 0; } catch { return false; } })();
      const hasAfter = (() => { try { return JSON.parse(String(work[index].afterPhotos || "[]")).length > 0; } catch { return false; } })();
      if (!hasBefore || !hasAfter) return NextResponse.json({ error: "Upload at least one before and one after photo before completing this job." }, { status: 400 });
    }
    work[index] = { ...work[index], status, employeeUpdatedAt: new Date().toISOString(), employeeUpdatedBy: employee };
    const saved = await writeDashboardData({ ...data, work });
    return NextResponse.json({ ok: true, job: saved.work.find((row) => row.id === id) });
  } catch {
    return NextResponse.json({ error: "Unable to update job status." }, { status: 500 });
  }
}
