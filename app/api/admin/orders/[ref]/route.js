import { requireAdmin } from "@/lib/admin-auth";
import { updateOrderStatus, deleteOrder } from "@/lib/storage";

const STATUSES = ["new", "confirmed", "dispatched", "delivered"];

/* PUT    /api/admin/orders/KNH-XXXX  { status } → move an order along
   DELETE /api/admin/orders/KNH-XXXX               → remove */

export async function PUT(request, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { ref } = await params;
  const body = await request.json();
  if (!STATUSES.includes(body?.status)) {
    return Response.json({ error: "Status must be new, confirmed, dispatched or delivered." }, { status: 400 });
  }
  updateOrderStatus(ref, body.status);
  return Response.json({ ok: true });
}

export async function DELETE(request, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { ref } = await params;
  deleteOrder(ref);
  return Response.json({ ok: true });
}
