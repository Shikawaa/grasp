import { redirect } from "next/navigation";
import { requirePageUser } from "@/lib/auth/server";
import { withUserData } from "@/lib/db/server";

export default async function PrivateHomePage() {
  await requirePageUser();
  const themes = await withUserData((queries) => queries.listThemes());
  const current = themes.find(({ status }) => ["active", "preparing", "failed"].includes(status));
  redirect(current ? `/themes/${current.id}/prepare` : "/themes/new");
}
