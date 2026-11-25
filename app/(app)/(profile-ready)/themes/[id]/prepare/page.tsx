import { notFound } from "next/navigation";
import { z } from "zod";
import { JourneyFrame } from "@/components/themes/journey-frame";
import { JourneyPreparation } from "@/components/themes/journey-preparation";
import { requirePageUser } from "@/lib/auth/server";
import { withUserData } from "@/lib/db/server";
import { getServerDictionary } from "@/lib/i18n/server";
import { themeProgress } from "@/lib/themes/journey-server";

export default async function PrepareJourneyPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePageUser();
  const parsed = z.uuid().safeParse((await params).id);
  if (!parsed.success) notFound();
  const { dictionary, locale } = await getServerDictionary();
  const data = await withUserData(async (queries) => {
    const theme = await queries.getTheme(parsed.data);
    if (!theme || theme.status === "abandoned") return null;
    return { theme, progress: await themeProgress(queries, theme) };
  });
  if (!data) notFound();
  const { theme, progress } = data;
  return (
    <JourneyFrame brand={dictionary.brand} id={`${theme.id}:prepare`} title={dictionary.paperGuide.prepare.title}
      note={theme.title} tone={theme.colorKey}>
      <JourneyPreparation key={theme.id} themeId={theme.id} tone={theme.colorKey} initial={progress} locale={locale}
        copy={dictionary.journey} checklist={dictionary.paperGuide.prepare} facts={dictionary.paperGuide.facts}
        settings={dictionary.profile.settings.title} sourcesTitle={dictionary.paperGuide.sources.title} />
    </JourneyFrame>
  );
}
