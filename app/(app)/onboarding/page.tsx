import { redirect } from "next/navigation";
import { ProfileUnavailable } from "@/components/profile/profile-unavailable";
import { Questionnaire } from "@/components/profile/questionnaire";
import { requirePageUser } from "@/lib/auth/server";
import { dictionaries } from "@/lib/i18n";
import { getServerDictionary } from "@/lib/i18n/server";
import { emptyQuestionnaire, restoreQuestionnaire } from "@/lib/profile/questionnaire";
import { getRequestProfile } from "@/lib/profile/server";

export default async function OnboardingPage({ searchParams }: {
  searchParams: Promise<{ refaire?: string | string[] }>;
}) {
  await requirePageUser();
  const [{ dictionary, locale }, state, params] = await Promise.all([
    getServerDictionary(), getRequestProfile(), searchParams,
  ]);
  if (!state.available) return <ProfileUnavailable copy={dictionary.profile.error} />;

  const complete = Boolean(state.profile?.onboardedAt);
  const revisiting = complete && params.refaire === "1";
  if (complete && !revisiting) redirect("/");

  return (
    <Questionnaire
      brand={dictionary.brand}
      copy={{ fr: dictionaries.fr.profile, en: dictionaries.en.profile }}
      initial={revisiting && state.profile ? restoreQuestionnaire(state.profile) : emptyQuestionnaire()}
      locale={locale}
      revisiting={revisiting}
    />
  );
}
