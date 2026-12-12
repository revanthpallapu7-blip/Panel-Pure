import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";

export default async function HomePage() {
  const jar = await cookies();
  const valid = verifySessionToken(jar.get(SESSION_COOKIE)?.value);
  redirect(valid ? "/dashboard" : "/login");
}