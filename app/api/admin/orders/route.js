import { requireAdmin } from "@/lib/admin-auth";
import { getOrders } from "@/lib/storage";

/* GET /api/admin/orders → the order book (admin only) */
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const orders = getOrders();
  return Response.json({ count: orders.length, orders });
}
