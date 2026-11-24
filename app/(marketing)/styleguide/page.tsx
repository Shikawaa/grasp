import type { Metadata } from "next";
import Link from "next/link";
import { LanguageSwitch } from "@/components/carnet/language-switch";
import { Logo } from "@/components/carnet/logo";
import { CardsSection } from "@/components/styleguide/cards-section";
import { DrawingsSection } from "@/components/styleguide/drawings-section";
import { NavigationExample } from "@/components/styleguide/navigation-example";
import { PaperGuide } from "@/components/styleguide/paper-guide";
import { PrimitivesSection } from "@/components/styleguide/primitives-section";
import { ReadExample } from "@/components/styleguide/read-example";
import { ThemeColorsSection } from "@/components/styleguide/theme-colors-section";
import { getServerDictionary } from "@/lib/i18n/server";
import styles from "@/app/(marketing)/styleguide/styleguide.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { dictionary } = await getServerDictionary();

  return {
    title: dictionary.styleguide.metadataTitle,
    robots: {
      follow: false,
      index: false,
    },
  };
}

export default async function StyleguidePage() {
  const { dictionary, locale } = await getServerDictionary();

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <Logo label={dictionary.brand} />
        <div className={styles.actions}>
          <LanguageSwitch dictionary={dictionary} locale={locale} />
          <Link href="/">{dictionary.styleguide.backHome}</Link>
        </div>
      </header>

      <div className={styles.introduction}>
        <h1>{dictionary.styleguide.title}</h1>
        <p>{dictionary.styleguide.intro}</p>
      </div>

      <DrawingsSection copy={dictionary.styleguide} />
      <ThemeColorsSection copy={dictionary.styleguide} locale={locale} />
      <PrimitivesSection copy={dictionary.styleguide} locale={locale} />
      <CardsSection dictionary={dictionary} locale={locale} />
      <ReadExample
        cardCopy={dictionary.cardGuide.mcq}
        copy={dictionary.readGuide}
        feedbackCopy={{ correct: dictionary.cards.correct, wrong: dictionary.cards.wrong }}
        themeName={dictionary.cardGuide.theme}
      />
      <NavigationExample copy={dictionary.notebookGuide} />
      <PaperGuide
        copy={dictionary.paperGuide}
        labels={dictionary.styleguide.labels}
        lesson={{
          answer: dictionary.cardGuide.mcq.choices[1],
          note: dictionary.readGuide.fromMemory,
          question: dictionary.cardGuide.mcq.question,
          title: dictionary.readGuide.lessonTitle,
        }}
        locale={locale}
      />
    </main>
  );
}
