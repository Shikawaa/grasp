"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition, type ComponentProps, type CSSProperties, type FormEvent, type ReactNode } from "react";
import clsx from "clsx";
import { submitQuestionnaire } from "@/app/actions/profile";
import { CheckMark, MarkerUnderline } from "@/components/carnet/drawings";
import { Highlight } from "@/components/carnet/highlight";
import { Logo } from "@/components/carnet/logo";
import { Page } from "@/components/carnet/page";
import { SecondaryAction } from "@/components/carnet/secondary-action";
import { Spiral } from "@/components/carnet/spiral";
import { TapeButton } from "@/components/carnet/tape-button";
import type { TapeTone } from "@/components/carnet/tape";
import type { Dictionary } from "@/lib/i18n";
import { locales, type Locale } from "@/lib/i18n/config";
import { formatCardinalMessage } from "@/lib/i18n/plural";
import { formatTypography } from "@/lib/i18n/typography";
import { getDeviceTimezone } from "@/lib/profile/preferences";
import {
  canContinue, depths, domains, domainTones, goals, learningStyles, levels, maxFreeText,
  questionnaireSchema, steps, toggleOption, type QuestionnaireDraft,
} from "@/lib/profile/questionnaire";
import styles from "./profile.module.css";

function Choice({
  children, selected, type, name, id, tone = "butter", onChange,
}: {
  children: ReactNode;
  selected: boolean;
  type: "radio" | "checkbox";
  name: string;
  id: string;
  tone?: TapeTone;
  onChange: () => void;
}) {
  return (
    <label className={styles.choice} data-selected={selected}>
      <input checked={selected} name={name} onChange={onChange} type={type} value={id} />
      <span aria-hidden="true" className={styles.choiceMark}>
        {selected && (type === "checkbox"
          ? <CheckMark className={styles.choiceCheck} id={`questionnaire:${name}:${id}:mark`} />
          : <span className={styles.radioDot} />)}
      </span>
      <span className={styles.choiceLabel}>
        <Highlight className={styles.choiceText} tone={tone}>{children}</Highlight>
      </span>
    </label>
  );
}

function Writing({ value, ...props }: Omit<ComponentProps<"textarea">, "value" | "rows"> & { value: string }) {
  return (
    <div className={styles.writingArea}>
      {/* Keep trailing blank lines in the sizing layer. */}
      <span aria-hidden="true" className={styles.writingMeasure}>
        {`${value || props.placeholder || ""}\u200b`}
      </span>
      <textarea {...props} className={styles.writing} rows={1} value={value} />
    </div>
  );
}

export function Questionnaire({
  brand, copy, initial, locale, revisiting,
}: {
  brand: string;
  copy: Record<Locale, Dictionary["profile"]>;
  initial: QuestionnaireDraft;
  locale: Locale;
  revisiting: boolean;
}) {
  const [draft, setDraft] = useState(initial);
  const [index, setIndex] = useState(0);
  const [error, setError] = useState<"invalid" | "unavailable">();
  const [saving, startSaving] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);

  const step = steps[index];
  const shownLocale = step === "language" ? locale : draft.language || locale;
  const labels = copy[shownLocale].onboarding;
  const errors = copy[shownLocale].error;
  const valid = canContinue(step, draft);
  const last = index === steps.length - 1;
  const progress = formatTypography(labels.progress
    .replace("{step}", String(index + 1)).replace("{total}", String(steps.length)), shownLocale);

  useEffect(() => {
    if (!focusHeading.current) return;
    focusHeading.current = false;
    heading.current?.focus();
  }, [index]);

  function moveTo(nextIndex: number) {
    focusHeading.current = true;
    setIndex(nextIndex);
    setError(undefined);
  }

  function change<Field extends keyof QuestionnaireDraft>(field: Field, value: QuestionnaireDraft[Field]) {
    setDraft((current) => ({ ...current, [field]: value }));
    setError(undefined);
  }

  function save() {
    if (saving) return;
    const final = questionnaireSchema.safeParse(draft);
    if (!final.success) {
      const firstInvalid = steps.findIndex((candidate) => !canContinue(candidate, draft));
      if (firstInvalid >= 0 && firstInvalid !== index) moveTo(firstInvalid);
      setError("invalid");
      return;
    }

    setError(undefined);
    startSaving(async () => {
      try {
        setError(await submitQuestionnaire({ answers: final.data, timezone: getDeviceTimezone() }));
      } catch {
        setError("unavailable");
      }
    });
  }

  function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid || saving) return;
    if (last) save();
    else moveTo(index + 1);
  }

  function radios<T extends string>(values: readonly T[], captions: Record<T, string>, selected: T | "", choose: (value: T) => void) {
    return values.map((value) => (
      <Choice id={value} key={value} name={step} onChange={() => choose(value)} selected={selected === value} type="radio">
        {captions[value]}
      </Choice>
    ));
  }

  function checks<T extends string>(
    values: readonly T[], captions: Record<T, string>, selected: readonly T[],
    choose: (value: T) => void, tones?: Record<T, TapeTone>,
  ) {
    return values.map((value) => (
      <Choice id={value} key={value} name={step} onChange={() => choose(value)} selected={selected.includes(value)}
        tone={tones?.[value]} type="checkbox">
        {captions[value]}
      </Choice>
    ));
  }

  const multi = step === "interests" || step === "goals" || step === "avoid";
  const count = step === "interests" ? draft.interests.length
    : step === "goals" ? draft.goals.length : draft.avoided.length;
  const missing = step === "avoid" ? labels.avoidRequired
    : step === "curiosity" ? labels.invalidText : multi ? labels.many : labels.one;

  const response = {
    language: () => radios(locales, labels.languages, draft.language, (value) => change("language", value)),
    interests: () => checks(domains, labels.domains, draft.interests,
      (value) => change("interests", toggleOption(draft.interests, value)), domainTones),
    curiosity: () => (
      <>
        <Writing
          aria-labelledby="question-title"
          disabled={draft.curiosityUnknown}
          maxLength={maxFreeText}
          onChange={(event) => change("curiousText", event.target.value)}
          placeholder={labels.curiosityExample}
          value={draft.curiousText}
        />
        <Choice id="unknown" name="curiosity" onChange={() => {
          setDraft((current) => ({ ...current, curiousText: "", curiosityUnknown: !current.curiosityUnknown }));
          setError(undefined);
        }} selected={draft.curiosityUnknown} type="checkbox">
          {labels.unknown}
        </Choice>
      </>
    ),
    style: () => radios(learningStyles, labels.styles, draft.style, (value) => change("style", value)),
    depth: () => radios(depths, labels.depths, draft.depth, (value) => change("depth", value)),
    level: () => radios(levels, labels.levels, draft.level, (value) => change("level", value)),
    goals: () => checks(goals, labels.goals, draft.goals, (value) => change("goals", toggleOption(draft.goals, value))),
    avoid: () => (
      <>
        {checks(domains, labels.domains, draft.avoided, (value) => {
          setDraft((current) => ({ ...current, avoidNone: false, avoided: toggleOption(current.avoided, value) }));
          setError(undefined);
        }, domainTones)}
        <Choice id="none" name="avoid" onChange={() => {
          setDraft((current) => ({ ...current, avoided: [], avoidNone: !current.avoidNone }));
          setError(undefined);
        }} selected={draft.avoidNone} type="checkbox">
          {labels.none}
        </Choice>
      </>
    ),
  };

  return (
    <main className={styles.desk} lang={shownLocale}>
      <header className={styles.brand}><Logo label={brand} /></header>
      <form className={styles.notebook} noValidate onSubmit={advance}>
        <Page className={clsx(styles.leaf, styles.question)}>
          <div className={styles.progress}>
            <p className={styles.meta} id="question-progress">{progress}</p>
            <div className={styles.progressTrack}
              style={{ "--progress-remaining": `${100 * (steps.length - index - 1) / steps.length}%` } as CSSProperties}>
              <MarkerUnderline className={styles.progressGuide} id="questionnaire:progress" />
              <MarkerUnderline className={styles.progressStroke} id="questionnaire:progress" tone="lavender" />
            </div>
          </div>
          <div className={styles.heading}>
            <h1 aria-describedby="question-progress" id="question-title" tabIndex={-1} ref={heading}>{labels.questions[step]}</h1>
            <MarkerUnderline id={`questionnaire:${step}`} />
          </div>
          {multi && <p className={styles.note}>{labels.chooseMany}</p>}
          {step === "curiosity" && <p className={styles.note}>{labels.optional}</p>}
          {revisiting && index === 0 && <Link className={styles.link} href="/settings">{labels.cancel}</Link>}
        </Page>
        <Spiral />
        <Page className={clsx(styles.leaf, styles.responses)}>
          <fieldset aria-labelledby="question-title" className={styles.fieldset} disabled={saving}>
            <div className={clsx(styles.choices, !multi && styles.single)}>{response[step]()}</div>
            {step === "interests" && (
              <div className={styles.writingGroup}>
                <label className={styles.note} htmlFor="questionnaire-details">{labels.details} <span className={styles.meta}>({labels.optional})</span></label>
                <Writing id="questionnaire-details" maxLength={maxFreeText}
                  onChange={(event) => change("likesText", event.target.value)} placeholder={labels.detailsExample}
                  value={draft.likesText} />
              </div>
            )}
          </fieldset>
          {multi && !(step === "avoid" && draft.avoidNone) && (
            <p aria-live="polite" className={styles.note}>
              {formatCardinalMessage({ one: labels.selectedOne, other: labels.selectedOther }, count, shownLocale)}
            </p>
          )}
          {error && <p className={styles.note} role="alert">{error === "invalid" ? errors.invalid : errors.save}</p>}
          <div className={styles.actions}>
            {index > 0 && <SecondaryAction disabled={saving} onClick={() => moveTo(index - 1)}>{labels.back}</SecondaryAction>}
            {error === "unavailable" ? (
              <SecondaryAction accent="butter" onClick={save}>{errors.retry}</SecondaryAction>
            ) : (
              <TapeButton disabled={!valid} disabledReason={missing} id="questionnaire:continue" loadingLabel={labels.saving}
                state={saving ? "loading" : "rest"} type="submit">
                {last ? labels.finish : labels.next}
              </TapeButton>
            )}
          </div>
        </Page>
      </form>
    </main>
  );
}
