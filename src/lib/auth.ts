import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "panel_pure_session";
export const STAFF_COOKIE = "panel_pure_staff_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 24) throw new Error("AUTH_SECRET is missing or too short. Configure it in Vercel.");
  return secret;
}
function sign(value: string) {
  return createHmac("sha256", getSecret()).update(value).digest("hex");
}
function safeEqual(value: unknown, expected: string | undefined) {
  if (typeof value !== "string" || !expected) return false;
  const supplied = Buffer.from(value, "utf8");
  const configured = Buffer.from(expected, "utf8");
  return supplied.length === configured.length && timingSafeEqual(supplied, configured);
}
export function createSessionToken() {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const payload = String(expiresAt);
  return payload + "." + sign("panel-pure:" + payload);
}
export function verifySessionToken(token?: string | null) {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const expiresAt = Number(parts[0]);
  if (!Number.isFinite(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000)) return false;
  try {
    const expected = Buffer.from(sign("panel-pure:" + parts[0]), "hex");
    const actual = Buffer.from(parts[1], "hex");
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch { return false; }
}
export function passwordMatches(value: unknown) {
  return safeEqual(value, process.env.ADMIN_PASSWORD);
}
export function employeePasswordMatches(value: unknown) {
  return safeEqual(value, process.env.EMPLOYEE_PASSWORD);
}
export function createEmployeeSessionToken(employeeName: string) {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const name = Buffer.from(employeeName, "utf8").toString("base64url");
  const payload = expiresAt + "." + name;
  return payload + "." + sign("panel-pure-staff:" + payload);
}
export function verifyEmployeeSessionToken(token?: string | null): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const expiresAt = Number(parts[0]);
  if (!Number.isFinite(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000)) return null;
  try {
    const payload = parts[0] + "." + parts[1];
    const expected = Buffer.from(sign("panel-pure-staff:" + payload), "hex");
    const actual = Buffer.from(parts[2], "hex");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const name = Buffer.from(parts[1], "base64url").toString("utf8").trim();
    return name || null;
  } catch { return null; }
}
function readCookie(request: Request, name: string) {
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(name + "="));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}
export function isAuthorized(request: Request) {
  return verifySessionToken(readCookie(request, SESSION_COOKIE));
}
export function employeeFromRequest(request: Request) {
  return verifyEmployeeSessionToken(readCookie(request, STAFF_COOKIE));
}
export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: SESSION_SECONDS
};
export const staffCookieOptions = { ...sessionCookieOptions };
