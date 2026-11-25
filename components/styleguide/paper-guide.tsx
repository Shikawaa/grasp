"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { EmptyState, ErrorPage, LoadingPage } from "@/components/carnet/content-states";
import { Note } from "@/components/carnet/note";
import { Tape, type TapeTone } from "@/components/carnet/tape";
import { ExplainSheet } from "@/components/explain/explain-sheet";
import { TomorrowCard } from "@/components/lesson/tomorrow-card";
import { FactRotator } from "@/components/themes/fact-rotator";
import { PrepareChecklist } from "@/components/themes/prepare-checklist";
import { ProposalCard } from "@/components/themes/proposal-card";
import { SourcesList } from "@/components/themes/sources-list";
import { ObjectiveList } from "@/components/today/objective-list";
import { ComponentSheet } from "@/components/styleguide/component-sheet";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n";
import headingStyles from "./cards-section.module.css";
import styles from "./paper-guide.module.css";

const proposalTones = {
  history: "lavender",
  psychology: "sage",
  science: "sky",
} as const satisfies Record<string, TapeTone>;

const taskIds = ["read", "review"] as const;
const previewStates = ["normal", "loading", "empty", "error"] as const;
type PreviewState = (typeof previewStates)[number];

function DataPreview({
  children,
  copy,
  initial = "normal",
  labels,
  name,
}: {
  children: ReactNode;
  copy: Dictionary["paperGuide"];
  initial?: PreviewState;
  labels: Dictionary["styleguide"]["labels"];
  name: string;
}) {
  const id = useId();
  const select = useRef<HTMLSelectElement>(null);
  const [state, setState] = useState(initial);

  function reset() {
    setState("normal");
    select.current?.focus();
  }

  return (
    <div className={styles.example}>
      <label className={styles.state}>
        <span>{copy.status}</span>
        <select
          aria-label={`${name} — ${copy.status}`}
          onChange={(event) => {
            const next = previewStates.find((option) => option === event.target.value);
            if (next) setState(next);
          }}
          ref={select}
          value={state}
        >
          {previewStates.map((option) => <option key={option} value={option}>{labels[option]}</option>)}
        </select>
      </label>
      {state === "normal" && children}
      {state === "loading" && <LoadingPage id={`${id}:loading`} label={copy.loading} />}
      {state === "empty" && <EmptyState action={copy.returnToExample} id={`${id}:empty`} invite={copy.invite} onAction={reset} />}
      {state === "error" && <ErrorPage explanation={copy.error} onRetry={reset} retry={copy.retry} title={copy.errorTitle} />}
    </div>
  );
}

export function PaperGuide({
  copy,
  labels,
  lesson,
  locale,
}: {
  copy: Dictionary["paperGuide"];
  labels: Dictionary["styleguide"]["labels"];
  lesson: { answer: string; note: string; question: string; title: string };
  locale: Locale;
}) {
  const [selected, setSelected] = useState<keyof typeof proposalTones>("history");
  const [completed, setCompleted] = useState({ read: false, review: false });
  const [reply, setReply] = useState<string>();

  const proposals = (Object.keys(proposalTones) as (keyof typeof proposalTones)[]).map((id) => ({
    ...copy.proposals[id],
    id,
    tone: proposalTones[id],
    lessonCount: copy.proposals.lessonCount,
  }));

  const sources = [{
    id: "silk-road-wikipedia",
    title: copy.sources.silk,
    site: copy.sources.website,
    license: copy.sources.license,
    url: locale === "fr"
      ? "https://fr.wikipedia.org/wiki/Route_de_la_soie"
      : "https://en.wikipedia.org/wiki/Silk_Road",
  }];

  return (
    <section aria-labelledby="styleguide-paper" className={headingStyles.section}>
      <header className={headingStyles.heading}>
        <h2 id="styleguide-paper">{copy.title}</h2>
        <p>{copy.intro}</p>
      </header>

      <ComponentSheet {...copy.proposals} codeName="ProposalCard" labels={labels} previewSurface="desk" name={copy.proposals.title}>
        <DataPreview copy={copy} labels={labels} name={copy.proposals.title}>
          <div className={styles.proposals}>
            {proposals.map((proposal) => (
              <ProposalCard
                key={proposal.id}
                muted={proposal.id !== selected}
                onSelect={() => setSelected(proposal.id)}
                proposal={proposal}
                selected={proposal.id === selected}
                selectedLabel={copy.proposals.selected}
              />
            ))}
          </div>
          <div className={styles.limit}>
            <p>{copy.limitLabel}</p>
            <Tape className={styles.longRibbon} id="long-theme-label" tone="lavender">
              <span data-long-ribbon>{copy.longRibbon}</span>
            </Tape>
          </div>
        </DataPreview>
      </ComponentSheet>

      <div className={styles.paired}>
        <ComponentSheet {...copy.objective} codeName="ObjectiveList" labels={labels} previewSurface="desk" name={copy.objective.title}>
          <DataPreview copy={copy} labels={labels} name={copy.objective.title}>
            <ObjectiveList
              completedNote={copy.objective.done}
              duration={copy.objective.duration}
              id="guide-objective"
              onToggle={(id) => {
                if (id === "read" || id === "review") {
                  setCompleted((previous) => ({ ...previous, [id]: !previous[id] }));
                }
              }}
              tasks={taskIds.map((id) => ({ completed: completed[id], id, label: copy.objective[id] }))}
              title={copy.objective.title}
              tone="butter"
            />
          </DataPreview>
        </ComponentSheet>
        <ComponentSheet {...copy.tomorrow} codeName="TomorrowCard" labels={labels} previewSurface="desk" name={copy.tomorrow.title}>
          <DataPreview copy={copy} labels={labels} name={copy.tomorrow.title}>
            <TomorrowCard
              id="guide-tomorrow"
              label={copy.tomorrow.title}
              position={copy.tomorrow.position}
              title={copy.tomorrow.lesson}
              tone="lavender"
            />
          </DataPreview>
        </ComponentSheet>
      </div>

      <div className={styles.paired}>
        <ComponentSheet {...copy.prepare} codeName="PrepareChecklist" labels={labels} previewSurface="desk" name={copy.prepare.name}>
          <DataPreview copy={copy} labels={labels} name={copy.prepare.name}>
            <PrepareChecklist
              copy={copy.prepare}
              id="guide-preparation"
              sourceNote={copy.prepare.sourceNote}
              status={{ sources: "done", outline: "done", lesson: "active", cards: "pending" }}
              tone="lavender"
            />
          </DataPreview>
        </ComponentSheet>
        <ComponentSheet {...copy.facts} codeName="FactRotator" labels={labels} previewSurface="desk" name={copy.facts.title}>
          <DataPreview copy={copy} labels={labels} name={copy.facts.title}>
            <FactRotator
              copy={copy.facts}
              id="guide-facts"
              learningFacts={[
                { id: "recall", text: copy.facts.learning },
                { id: "spacing", text: copy.facts.learningExtra },
              ]}
              themeFacts={[{ id: "silk", text: copy.facts.theme }]}
              tone="butter"
            />
          </DataPreview>
        </ComponentSheet>
      </div>

      <ComponentSheet {...copy.explain} codeName="ExplainSheet" labels={labels} previewSurface="desk" name={copy.explain.open}>
        <DataPreview copy={copy} labels={labels} name={copy.explain.open}>
          <ExplainSheet
            answer={lesson.answer}
            copy={copy.explain}
            explanation={copy.explain.explanation}
            id="guide-explain"
            lessonNote={lesson.note}
            lessonTitle={lesson.title}
            onAsk={() => setReply(copy.explain.reply)}
            question={lesson.question}
            reply={reply}
            tone="lavender"
          />
        </DataPreview>
      </ComponentSheet>

      <ComponentSheet {...copy.sources} codeName="SourcesList" labels={labels} previewSurface="desk" name={copy.sources.title}>
        <DataPreview copy={copy} labels={labels} name={copy.sources.title}>
          <SourcesList id="guide-sources" sources={sources} title={copy.sources.title} tone="lavender" />
        </DataPreview>
      </ComponentSheet>

      <div className={styles.paired}>
        <ComponentSheet {...copy.errorSheet} codeName="ErrorPage" labels={labels} previewSurface="desk" name={copy.errorSheet.title}>
          <DataPreview copy={copy} initial="error" labels={labels} name={copy.errorSheet.title}>
            <Note>{copy.ready}</Note>
          </DataPreview>
        </ComponentSheet>
        <ComponentSheet {...copy.emptySheet} codeName="EmptyState" labels={labels} previewSurface="desk" name={copy.emptySheet.title}>
          <DataPreview copy={copy} initial="empty" labels={labels} name={copy.emptySheet.title}>
            <Note>{copy.ready}</Note>
          </DataPreview>
        </ComponentSheet>
      </div>
    </section>
  );
}
