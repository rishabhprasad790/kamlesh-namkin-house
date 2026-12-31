import { logout } from "@/lib/admin-auth";

/* POST /api/admin/logout → clears the admin cookie */
export async function POST() {
  await logout();
  return Response.json({ ok: true });
}
