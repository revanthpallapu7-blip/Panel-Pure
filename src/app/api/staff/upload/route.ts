import { NextRequest, NextResponse } from "next/server";
import { del, put } from "@vercel/blob";
import { randomUUID } from "node:crypto";
import { employeeFromRequest, isSameOriginRequest } from "@/lib/auth";
import { readDashboardData, writeDashboardData } from "@/lib/data";
import type { DataRow } from "@/lib/types";

export const runtime = "nodejs";
export const preferredRegion = "bom1";

function isAssigned(row: DataRow, employee: string) {
  return String(row.assigned || "").split(/[,;\n]/).map((name) => name.trim().toLowerCase()).includes(employee.trim().toLowerCase());
}
function parsePhotos(value: unknown): string[] {
  try { const parsed = JSON.parse(String(value || "[]")); return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : []; }
  catch { return []; }
}
export async function DELETE(request: NextRequest) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const employee = employeeFromRequest(request);
  if (!employee) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    if (!process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ error: "Photo storage is not configured." }, { status: 503 });
    const body = await request.json();
    const id = String(body?.jobId || "");
    const phase = String(body?.phase || "");
    const pathname = String(body?.pathname || "");
    if (!id || !["before", "after"].includes(phase) || !/^staff-proof\/[A-Za-z0-9_-]+\/(before|after)-[A-Za-z0-9-]+\.(jpg|png|webp)$/.test(pathname)) {
      return NextResponse.json({ error: "Invalid photo removal request." }, { status: 400 });
    }
    if (!pathname.startsWith(`staff-proof/${id}/`) || !pathname.includes(`/${phase}-`)) {
      return NextResponse.json({ error: "This photo does not belong to the selected job and stage." }, { status: 400 });
    }
    const data = await readDashboardData();
    const index = data.work.findIndex((row) => row.id === id && isAssigned(row, employee));
    if (index < 0) return NextResponse.json({ error: "This job is not assigned to your account." }, { status: 403 });
    const key = phase === "before" ? "beforePhotos" : "afterPhotos";
    const current = parsePhotos(data.work[index][key]);
    if (!current.includes(pathname)) return NextResponse.json({ error: "Photo not found on this job." }, { status: 404 });

    const nextPhotos = current.filter((item) => item !== pathname);
    const work = [...data.work];
    work[index] = { ...work[index], [key]: JSON.stringify(nextPhotos), employeeUpdatedAt: new Date().toISOString(), employeeUpdatedBy: employee };
    await writeDashboardData({ ...data, work });
    // Remove the private Blob only after its reference has been removed from the job.
    await del(pathname);
    return NextResponse.json({ ok: true, photos: nextPhotos });
  } catch {
    return NextResponse.json({ error: "Unable to remove photo. Please retry." }, { status: 500 });
  }
}
export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const employee = employeeFromRequest(request);
  if (!employee) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    if (!process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ error: "Photo storage is not configured." }, { status: 503 });
    const form = await request.formData();
    const id = String(form.get("jobId") || "");
    const phase = String(form.get("phase") || "");
    const file = form.get("photo");
    if (!id || !["before", "after"].includes(phase) || !(file instanceof File)) {
      return NextResponse.json({ error: "Choose a job, photo stage and image." }, { status: 400 });
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      return NextResponse.json({ error: "Use a JPG, PNG or WEBP image." }, { status: 415 });
    }
    const signature = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const isJpeg = signature[0] === 0xff && signature[1] === 0xd8 && signature[2] === 0xff;
    const isPng = signature.length >= 8 && [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => signature[index] === byte);
    const isWebp = signature.length >= 12 &&
      String.fromCharCode(...signature.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...signature.slice(8, 12)) === "WEBP";
    if ((file.type === "image/jpeg" && !isJpeg) ||
        (file.type === "image/png" && !isPng) ||
        (file.type === "image/webp" && !isWebp)) {
      return NextResponse.json({ error: "The file contents do not match the selected image type." }, { status: 415 });
    }
    if (file.size > 8 * 1024 * 1024) return NextResponse.json({ error: "Each photo must be 8 MB or smaller." }, { status: 413 });
    const data = await readDashboardData();
    const index = data.work.findIndex((row) => row.id === id && isAssigned(row, employee));
    if (index < 0) return NextResponse.json({ error: "This job is not assigned to your account." }, { status: 403 });
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const uploaded = await put(`staff-proof/${id}/${phase}-${randomUUID()}.${ext}`, file, {
      access: "private",
      addRandomSuffix: true,
      contentType: file.type
    });
    const key = phase === "before" ? "beforePhotos" : "afterPhotos";
    const work = [...data.work];
    const current = parsePhotos(work[index][key]);
    current.push(uploaded.pathname);
    work[index] = { ...work[index], [key]: JSON.stringify(current), employeeUpdatedAt: new Date().toISOString(), employeeUpdatedBy: employee };
    await writeDashboardData({ ...data, work });
    return NextResponse.json({ ok: true, pathname: uploaded.pathname, photos: current });
  } catch {
    return NextResponse.json({ error: "Photo upload failed. Check your connection and try again." }, { status: 500 });
  }
}
