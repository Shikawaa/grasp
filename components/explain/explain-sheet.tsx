"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Note } from "@/components/carnet/note";
import { Page } from "@/components/carnet/page";
import { SecondaryAction } from "@/components/carnet/secondary-action";
import { Spiral } from "@/components/carnet/spiral";
import { Tape, type TapeTone } from "@/components/carnet/tape";
import { useMediaQuery } from "@/components/carnet/use-media-query";
import paper from "@/components/carnet/paper-content.module.css";
import styles from "./explain-sheet.module.css";

export function ExplainSheet({
  id,
  copy,
  lessonTitle,
  lessonNote,
  question,
  answer,
  explanation,
  tone,
  onAsk,
  reply,
}: {
  id: string;
  copy: { open: string; title: string; back: string; field: string; send: string };
  lessonTitle: string;
  lessonNote: string;
  question: string;
  answer: string;
  explanation: string;
  tone: TapeTone;
  onAsk: (question: string) => void;
  reply?: string;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  const desktop = useMediaQuery("(min-width: 64rem)");
  const headingId = useId();
  const inputId = useId();

  useEffect(() => {
    if (!desktop) return;
    if (open) heading.current?.focus();
    if (!open && returnFocus.current) {
      returnFocus.current = false;
      trigger.current?.focus();
    }
  }, [desktop, open]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onAsk(text);
    setDraft("");
  }

  function closeDesktop() {
    returnFocus.current = true;
    setOpen(false);
  }

  const body = (
    <>
      {desktop && <h4 className={paper.title} data-paper-title id={headingId} ref={heading} tabIndex={-1}>{question}</h4>}
      {desktop
        ? <p className={paper.body}>{explanation}</p>
        : <Dialog.Description className={paper.body}>{explanation}</Dialog.Description>}
      <form className={styles.form} onSubmit={submit}>
        <label className={paper.meta} htmlFor={inputId}>{copy.field}</label>
        <textarea id={inputId} onChange={(event) => setDraft(event.target.value)} required rows={2} value={draft} />
        <SecondaryAction className={paper.action} type="submit">{copy.send}</SecondaryAction>
      </form>
      <div aria-live="polite">
        {reply && <Note className={paper.note}>{reply}</Note>}
      </div>
    </>
  );

  if (desktop) {
    return (
      <div className={styles.spread}>
        <Page className={paper.content} color={tone}>
          <h4 className={paper.title} data-paper-title>{lessonTitle}</h4>
          <Note className={paper.note}>{lessonNote}</Note>
        </Page>
        <Spiral />
        <Page className={paper.content} color={tone}>
          {open ? (
            <section aria-labelledby={headingId} className={styles.panel}>
              <Tape className={paper.tape} id={`${id}:label`} tone={tone}>{copy.title}</Tape>
              {body}
              <SecondaryAction className={paper.action} onClick={closeDesktop}>{copy.back}</SecondaryAction>
            </section>
          ) : (
            <>
              <h4 className={paper.title} data-paper-title>{question}</h4>
              <p className={paper.body}>{answer}</p>
              <SecondaryAction accent={tone} className={paper.action} onClick={() => setOpen(true)} ref={trigger}>
                {copy.open}
              </SecondaryAction>
            </>
          )}
        </Page>
      </div>
    );
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Page className={paper.content} color={tone}>
        <h4 className={paper.title} data-paper-title>{question}</h4>
        <p className={paper.body}>{answer}</p>
        <Dialog.Trigger asChild>
          <SecondaryAction accent={tone} className={paper.action}>{copy.open}</SecondaryAction>
        </Dialog.Trigger>
      </Page>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content
          className={styles.sheet}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            heading.current?.focus({ preventScroll: true });
          }}
        >
          <Page className={paper.content} color={tone}>
            <Dialog.Title className={paper.title} ref={heading} tabIndex={-1}>{copy.title}</Dialog.Title>
            {body}
            <Dialog.Close asChild>
              <SecondaryAction className={paper.action}>{copy.back}</SecondaryAction>
            </Dialog.Close>
          </Page>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
