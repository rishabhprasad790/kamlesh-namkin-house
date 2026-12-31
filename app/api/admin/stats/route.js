import { requireAdmin } from "@/lib/admin-auth";
import { adminStats } from "@/lib/storage";

/* GET /api/admin/stats → numbers for the dashboard */
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return Response.json(adminStats());
}
