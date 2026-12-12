import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { readDashboardData } from "@/lib/data";
import DashboardApp from "@/components/dashboard-app";

export const dynamic = "force-dynamic";
export const preferredRegion = "bom1";

export default async function DashboardPage() {
  const jar = await cookies();
  if (!verifySessionToken(jar.get(SESSION_COOKIE)?.value)) redirect("/login");
  const data = await readDashboardData();
  return <DashboardApp initialData={data} />;
}