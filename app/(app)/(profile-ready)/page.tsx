import Link from "next/link";
import clsx from "clsx";
import { signOut } from "@/app/actions/auth";
import { Logo } from "@/components/carnet/logo";
import { MarkerUnderline } from "@/components/carnet/drawings";
import { Page } from "@/components/carnet/page";
import { SecondaryAction } from "@/components/carnet/secondary-action";
import { requirePageUser } from "@/lib/auth/server";
import { getServerDictionary } from "@/lib/i18n/server";
import styles from "@/components/profile/profile.module.css";

export default async function PrivateHomePage() {
  await requirePageUser();
  const { dictionary } = await getServerDictionary();
  const copy = dictionary.profile;
  return (
    <main className={styles.desk}>
      <header className={styles.brand}><Logo label={dictionary.brand} /></header>
      <Page className={clsx(styles.leaf, styles.singleSheet)}>
        <div className={styles.heading}>
          <h1>{copy.ready.title}</h1>
          <MarkerUnderline id="profile:ready" />
        </div>
        <p className={styles.body}>{copy.ready.description}</p>
        <div className={styles.actions}>
          <Link className={styles.link} href="/settings">{copy.settings.title}</Link>
          <form action={signOut}>
            <SecondaryAction type="submit">{dictionary.navigation.signOut}</SecondaryAction>
          </form>
        </div>
      </Page>
    </main>
  );
}
