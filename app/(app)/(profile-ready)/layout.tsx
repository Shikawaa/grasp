import { redirect } from "next/navigation";
import { ProfileUnavailable } from "@/components/profile/profile-unavailable";
import { requirePageUser } from "@/lib/auth/server";
import { getServerDictionary } from "@/lib/i18n/server";
import { getRequestProfile } from "@/lib/profile/server";

export default async function ProfileReadyLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requirePageUser();
  const state = await getRequestProfile();
  if (!state.available) {
    const { dictionary } = await getServerDictionary();
    return <ProfileUnavailable copy={dictionary.profile.error} />;
  }
  if (!state.profile?.onboardedAt) redirect("/onboarding");
  return children;
}
