import crypto from "node:crypto";
import { cookies } from "next/headers";

/* Simple admin auth: one password, set via the ADMIN_PASSWORD environment
   variable (required). A correct login stores a
   derived token in an httpOnly cookie for a week. */

const FALLBACK = crypto.randomUUID(); // admin stays locked without ADMIN_PASSWORD
const COOKIE = "knh_admin";
const WEEK = 7 * 24 * 60 * 60;

export function adminPassword() {
  return process.env.ADMIN_PASSWORD || FALLBACK;
}

export function adminToken() {
  return crypto
    .createHash("sha256")
    .update(`${adminPassword()}:knh-admin-session`)
    .digest("hex");
}

export async function isAdmin() {
  const jar = await cookies();
  return jar.get(COOKIE)?.value === adminToken();
}

/* Use inside API route handlers: returns a 401 Response when not logged in,
   or null when allowed.  */
export async function requireAdmin() {
  if (await isAdmin()) return null;
  return Response.json({ error: "Admin login required." }, { status: 401 });
}

export async function login(password) {
  if (String(password) !== adminPassword()) return false;
  const jar = await cookies();
  jar.set(COOKIE, adminToken(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: WEEK,
  });
  return true;
}

export async function logout() {
  const jar = await cookies();
  jar.delete(COOKIE);
}
