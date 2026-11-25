import Link from "next/link";
import clsx from "clsx";
import { redirect } from "next/navigation";
import { signOut } from "@/app/actions/auth";
import { Logo } from "@/components/carnet/logo";
import { MarkerUnderline } from "@/components/carnet/drawings";
import { Page } from "@/components/carnet/page";
import { SecondaryAction } from "@/components/carnet/secondary-action";
import { Spiral } from "@/components/carnet/spiral";
import { ProfileUnavailable } from "@/components/profile/profile-unavailable";
import { SettingsForm } from "@/components/profile/settings-form";
import styles from "@/components/profile/profile.module.css";
import { requirePageUser } from "@/lib/auth/server";
import { getServerDictionary } from "@/lib/i18n/server";
import { getRequestProfile } from "@/lib/profile/server";

export default async function SettingsPage() {
  await requirePageUser();
  const [{ dictionary }, state] = await Promise.all([getServerDictionary(), getRequestProfile()]);
  const copy = dictionary.profile;
  if (!state.available) return <ProfileUnavailable copy={copy.error} />;
  if (!state.profile?.onboardedAt) redirect("/onboarding");

  return (
    <main className={styles.desk}>
      <header className={styles.brand}><Logo label={dictionary.brand} /></header>
      <div className={styles.notebook}>
        <Page className={clsx(styles.leaf, styles.question)}>
          <div className={styles.heading}>
            <h1>{copy.settings.title}</h1>
            <MarkerUnderline id="profile:settings" />
          </div>
          <Link className={styles.link} href="/">{copy.settings.home}</Link>
        </Page>
        <Spiral />
        <Page className={styles.leaf}>
          <SettingsForm copy={copy} language={state.profile.language} timezone={state.profile.timezone}
            timezones={["UTC", ...Intl.supportedValuesOf("timeZone")]} />
          <div>
            <Link className={styles.link} href="/onboarding?refaire=1">{copy.settings.redo}</Link>
            <p className={styles.note}>{copy.settings.redoHint}</p>
          </div>
          <form action={signOut}>
            <SecondaryAction type="submit">{dictionary.navigation.signOut}</SecondaryAction>
          </form>
        </Page>
      </div>
    </main>
  );
}
