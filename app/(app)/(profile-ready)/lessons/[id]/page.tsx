import Link from "next/link";
import { notFound } from "next/navigation";
import clsx from "clsx";
import { z } from "zod";
import { Highlight } from "@/components/carnet/highlight";
import { MarkerUnderline } from "@/components/carnet/drawings";
import { Logo } from "@/components/carnet/logo";
import { Page } from "@/components/carnet/page";
import profile from "@/components/profile/profile.module.css";
import { ContinueGeneration } from "@/components/themes/continue-generation";
import styles from "@/components/themes/journey.module.css";
import { SourcesList } from "@/components/themes/sources-list";
import { requirePageUser } from "@/lib/auth/server";
import { withUserData } from "@/lib/db/server";
import { getServerDictionary } from "@/lib/i18n/server";
import { themeProgress } from "@/lib/themes/journey-server";

export default async function JourneyLessonPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePageUser();
  const parsed = z.uuid().safeParse((await params).id);
  if (!parsed.success) notFound();
  const data = await withUserData(async (queries) => {
    const lesson = await queries.getLesson(parsed.data);
    if (!lesson || lesson.status !== "ready" || !lesson.unlockedAt || !lesson.body) return null;
    const theme = await queries.getTheme(lesson.themeId);
    if (!theme) return null;
    const progress = await themeProgress(queries, theme);
    return { lesson, theme, progress };
  });
  if (!data?.lesson.body) notFound();
  const { dictionary } = await getServerDictionary();
  const { lesson, theme, progress } = data;

  return (
    <main className={profile.desk} lang={theme.language}>
      <header className={profile.brand}><Logo label={dictionary.brand} /></header>
      <div className={clsx(profile.singleSheet, styles.column)}>
        <Page className={clsx(profile.leaf, styles.lesson)} color={theme.colorKey}>
          <div className={profile.heading}>
            <h1>{lesson.title}</h1>
            <MarkerUnderline id={lesson.id} />
          </div>
          {lesson.body?.map((paragraph, index) => (
            <p key={index}>{paragraph.map(({ text, highlight }, index) => highlight
              ? <Highlight key={index} tone={theme.colorKey}>{text}</Highlight> : text)}</p>
          ))}
          <ContinueGeneration id={theme.id} initial={progress} copy={dictionary.journey} />
        </Page>
        <SourcesList id={theme.id} title={dictionary.paperGuide.sources.title} tone={theme.colorKey}
          sources={progress.sources} />
        <Link className={profile.link} href="/settings">{dictionary.profile.settings.title}</Link>
      </div>
    </main>
  );
}
