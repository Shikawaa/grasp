import clsx from "clsx";
import type { Metadata } from "next";
import { LanguageSwitch } from "@/components/carnet/language-switch";
import { Logo } from "@/components/carnet/logo";
import { Note } from "@/components/carnet/note";
import { MemoryJourney } from "@/components/lesson/memory-journey";
import styles from "@/components/lesson/memory-journey.module.css";
import profile from "@/components/profile/profile.module.css";
import { getMemoryLessons, memorySources } from "@/lib/content/memory";
import { getServerDictionary } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { dictionary } = await getServerDictionary();
  return { title: dictionary.demo.pageTitle };
}

export default async function DemoPage() {
  const { dictionary, locale } = await getServerDictionary();
  const { brand, cards, demo, memory, readGuide, paperGuide } = dictionary;
  const { backToCard, fromMemory, read, readDone, reread } = readGuide;

  return (
    <main className={clsx(profile.desk, styles.desk)} lang={locale}>
      <header className={clsx(profile.brand, styles.brand)}>
        <div className={styles.demoBrand}>
          <Logo label={brand} />
          <LanguageSwitch dictionary={dictionary} locale={locale} />
        </div>
        <Note small>{demo.notice}</Note>
      </header>
      <MemoryJourney
        cardsCopy={cards}
        copy={memory}
        demo={demo}
        lessons={getMemoryLessons(locale)}
        locale={locale}
        readingCopy={{ backToCard, fromMemory, read, readDone, reread }}
        sources={memorySources}
        sourcesTitle={paperGuide.sources.title}
      />
    </main>
  );
}
