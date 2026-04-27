import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth-utils";

export default async function DashboardIndex() {
  const session = await requireSession();
  if (session.user.role === "STUDENT") redirect("/dashboard/student");
  if (session.user.role === "GUARDIAN") redirect("/dashboard/guardian");
  redirect("/dashboard/admin");
}
