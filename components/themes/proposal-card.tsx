import { useId } from "react";
import clsx from "clsx";
import { CheckMark } from "@/components/carnet/drawings";
import { Note } from "@/components/carnet/note";
import { Page } from "@/components/carnet/page";
import { Tape, type TapeTone } from "@/components/carnet/tape";
import paper from "@/components/carnet/paper-content.module.css";
import styles from "./proposal-card.module.css";

export type ThemeProposal = {
  id: string;
  tone: TapeTone;
  domain: string;
  title: string;
  pitch: string;
  reason: string;
  lessonCount: string;
};

export function ProposalCard({
  proposal,
  selected,
  muted,
  selectedLabel,
  onSelect,
}: {
  proposal: ThemeProposal;
  selected: boolean;
  muted: boolean;
  selectedLabel: string;
  onSelect: () => void;
}) {
  const titleId = useId();
  const detailsId = useId();
  const { id, tone, domain, title, pitch, reason, lessonCount } = proposal;

  return (
    <div className={styles.card} data-muted={muted} data-selected={selected}>
      <Page className={clsx(paper.content, styles.page)} color={tone} id={id}>
        <Tape className={clsx(paper.tape, styles.tape)} id={`${id}:domain`} tone={tone}>{domain}</Tape>
        <h4 className={clsx(paper.title, styles.title)} data-paper-title id={titleId}>{title}</h4>
        <div className={styles.details} id={detailsId}>
          <p className={paper.meta}>{pitch}</p>
          <Note className={paper.note} small>{reason}</Note>
          <p className={paper.meta}>{lessonCount}</p>
        </div>
        <div aria-hidden="true" className={styles.selection}>
          {selected && <>
            <CheckMark className={styles.mark} id={`${id}:selected`} />
            <Note className={paper.note} small><span data-proposal-choice>{selectedLabel}</span></Note>
          </>}
        </div>
      </Page>
      <button
        aria-describedby={detailsId}
        aria-labelledby={titleId}
        aria-pressed={selected}
        className={styles.control}
        onClick={onSelect}
        type="button"
      />
    </div>
  );
}
