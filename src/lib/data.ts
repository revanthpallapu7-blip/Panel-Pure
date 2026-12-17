import { get, put } from "@vercel/blob";
import { AppData, emptyData } from "@/lib/types";

const DATABASE_PATH = "dashboard-v2/database.json";

function normalizeData(value: unknown): AppData {
  if (!value || typeof value !== "object") return emptyData;
  const input = value as Partial<AppData>;
  const safeArray = (candidate: unknown) => Array.isArray(candidate) ? candidate : [];
  return {
    leads: safeArray(input.leads) as AppData["leads"],
    clients: safeArray(input.clients) as AppData["clients"],
    work: safeArray(input.work) as AppData["work"],
    inspections: safeArray(input.inspections) as AppData["inspections"],
    quotations: safeArray(input.quotations) as AppData["quotations"],
    contracts: safeArray(input.contracts) as AppData["contracts"],
    operations: safeArray(input.operations) as AppData["operations"],
    finance: safeArray(input.finance) as AppData["finance"],
    tasks: safeArray(input.tasks) as AppData["tasks"],
    suppliers: safeArray(input.suppliers) as AppData["suppliers"],
    notes: safeArray(input.notes) as AppData["notes"],
    settings: {
      ...emptyData.settings,
      ...(input.settings || {}),
      teamMembers: Array.isArray(input.settings?.teamMembers)
        ? input.settings.teamMembers
        : emptyData.settings.teamMembers
    }
  };
}

export async function readDashboardData(): Promise<AppData> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return emptyData;
  try {
    const blob = await get(DATABASE_PATH, { access: "private", useCache: false });
    if (!blob || blob.statusCode !== 200 || !blob.stream) return emptyData;
    const payload = await new Response(blob.stream).json();
    return normalizeData(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (/not found|does not exist|404/i.test(message)) return emptyData;
    throw error;
  }
}

export async function writeDashboardData(value: unknown): Promise<AppData> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("Private storage is not connected. Check BLOB_READ_WRITE_TOKEN in Vercel.");
  }
  const normalized = normalizeData(value);
  await put(DATABASE_PATH, JSON.stringify(normalized), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60
  });
  return normalized;
}