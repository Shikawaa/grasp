import Link from "next/link";
import { redirect } from "next/navigation";
import { JourneyFrame } from "@/components/themes/journey-frame";
import { ProposalPicker } from "@/components/themes/proposal-picker";
import styles from "@/components/profile/profile.module.css";
import { requirePageUser } from "@/lib/auth/server";
import { withUserData } from "@/lib/db/server";
import { getDictionary } from "@/lib/i18n";
import { formatCardinalMessage } from "@/lib/i18n/plural";
import { domainSchema, proposalTones } from "@/lib/themes/proposals";
import { dailyLimit, localDay } from "@/lib/usage/local-day";

export default async function ProposalsPage() {
  await requirePageUser();
  const data = await withUserData(async (queries) => {
    const profile = await queries.getProfile();
    if (!profile?.onboardedAt) return null;
    const [batch, themes, used] = await Promise.all([
      queries.getReadyProposalBatch(profile.updatedAt),
      queries.listThemes(),
      queries.getUsageCount(localDay(new Date(), profile.timezone), "proposal_refresh"),
    ]);
    return { profile, batch, themes, canRefresh: used < dailyLimit(process.env.MAX_PROPOSAL_REFRESH_PER_DAY, 3) };
  });
  if (!data) redirect("/onboarding");
  const current = data.themes.find(({ status }) => status === "active" || status === "preparing");
  if (current) redirect(`/themes/${current.id}/prepare`);

  const locale = data.profile.language;
  const dictionary = getDictionary(locale);
  const copy = dictionary.journey;
  const labels = dictionary.profile.onboarding.domains;
  const tones = proposalTones(data.batch?.offers ?? [], data.themes[0]?.colorKey);
  const batch = data.batch && {
    id: data.batch.batch.id,
    offers: data.batch.offers.map((offer, index) => {
      const domain = domainSchema.safeParse(offer.domain);
      return {
        id: offer.id, tone: tones[index], domain: domain.success ? labels[domain.data] : offer.domain,
        title: offer.title, pitch: offer.pitch, reason: offer.why,
        lessonCount: formatCardinalMessage({ one: copy.oneLesson, other: copy.manyLessons }, offer.lessonCount, locale),
      };
    }),
  };
  return (
    <JourneyFrame brand={dictionary.brand} id="journey:proposals" title={copy.title} note={copy.intro}>
      <ProposalPicker batch={batch} copy={copy} selectedLabel={dictionary.paperGuide.proposals.selected} canRefresh={data.canRefresh} />
      <Link className={styles.link} href="/settings">{dictionary.profile.settings.title}</Link>
    </JourneyFrame>
  );
}
