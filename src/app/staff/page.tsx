import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { STAFF_COOKIE, verifyEmployeeSessionToken } from "@/lib/auth";
import StaffDashboard from "@/components/staff-dashboard";

export const dynamic = "force-dynamic";
export const preferredRegion = "bom1";

export default async function StaffPage() {
  const jar = await cookies();
  const employee = verifyEmployeeSessionToken(jar.get(STAFF_COOKIE)?.value);
  if (!employee) redirect("/staff/login");
  return <StaffDashboard employee={employee} />;
}
