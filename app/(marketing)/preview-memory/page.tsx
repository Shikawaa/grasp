import { notFound } from "next/navigation";
import clsx from "clsx";
import { Logo } from "@/components/carnet/logo";
import { MemoryJourney } from "@/components/lesson/memory-journey";
import styles from "@/components/lesson/memory-journey.module.css";
import profile from "@/components/profile/profile.module.css";
import { getMemoryLessons, memorySources } from "@/lib/content/memory";
import { getDictionary } from "@/lib/i18n";
import { defaultLocale, isLocale } from "@/lib/i18n/config";

export default async function MemoryPreview({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  if (process.env.GRASP_LOT6_PREVIEW !== "1") notFound();

  const { lang } = await searchParams;
  const locale = typeof lang === "string" && isLocale(lang) ? lang : defaultLocale;
  const { brand, cards, memory, readGuide, paperGuide } = getDictionary(locale);
  const { backToCard, fromMemory, read, readDone, reread } = readGuide;

  return (
    <main className={clsx(profile.desk, styles.desk)} lang={locale}>
      <header className={clsx(profile.brand, styles.brand)}><Logo label={brand} /></header>
      <MemoryJourney
        cardsCopy={cards}
        copy={memory}
        lessons={getMemoryLessons(locale)}
        locale={locale}
        readingCopy={{ backToCard, fromMemory, read, readDone, reread }}
        sources={memorySources}
        sourcesTitle={paperGuide.sources.title}
      />
    </main>
  );
}
