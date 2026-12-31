import { login } from "@/lib/admin-auth";

/* POST /api/admin/login  { password } → sets the admin cookie */
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be JSON." }, { status: 400 });
  }
  const ok = await login(body?.password);
  if (!ok) {
    return Response.json({ error: "Wrong password." }, { status: 401 });
  }
  return Response.json({ ok: true });
}
