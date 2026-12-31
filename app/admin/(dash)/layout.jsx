import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { storageStatus } from "@/lib/storage";
import AdminShell from "@/components/AdminShell";

/* Everything under /admin except /admin/login goes through this layout,
   which checks the admin cookie on every request. */

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin | Kamlesh Namkin House",
};

export default async function AdminLayout({ children }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const status = storageStatus();
  return (
    <AdminShell readonly={status.readonly}>{children}</AdminShell>
  );
}
