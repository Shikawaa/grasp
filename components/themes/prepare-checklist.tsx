import { CheckMark, LoadingStroke } from "@/components/carnet/drawings";
import { Note } from "@/components/carnet/note";
import { Page } from "@/components/carnet/page";
import { Tape, type TapeTone } from "@/components/carnet/tape";
import paper from "@/components/carnet/paper-content.module.css";
import styles from "./prepare-checklist.module.css";

export const preparationSteps = ["sources", "outline", "lesson", "cards"] as const;
type Step = (typeof preparationSteps)[number];
export type PreparationStatus = Record<Step, "pending" | "active" | "done">;

export function PrepareChecklist({
  id,
  copy,
  status,
  sourceNote,
  tone,
}: {
  id: string;
  copy: {
    title: string;
    labels: Record<Step, string>;
    active: string;
    done: string;
    pending: string;
  };
  status: PreparationStatus;
  sourceNote?: string;
  tone: TapeTone;
}) {
  return (
    <Page className={paper.content} color={tone}>
      <h4 className={paper.ribbonHeading}><Tape className={paper.tape} id={`${id}:title`} tone={tone}>{copy.title}</Tape></h4>
      <ol aria-live="polite" role="list" className={paper.list}>
        {preparationSteps.map((step) => (
          <li className={styles.step} aria-current={status[step] === "active" ? "step" : undefined} key={step}>
            <div className={styles.symbol} aria-hidden="true">
              {status[step] === "done" && <CheckMark id={`${id}:${step}`} />}
              {status[step] === "active" && (
                <LoadingStroke id={`${id}:${step}`} label={copy.active} />
              )}
            </div>
            <div>
              <p className={paper.body} data-paper-title>{copy.labels[step]}</p>
              <span className={styles.status}>{copy[status[step]]}</span>
              {step === "sources" && sourceNote && <Note className={paper.note} small>{sourceNote}</Note>}
            </div>
          </li>
        ))}
      </ol>
    </Page>
  );
}
