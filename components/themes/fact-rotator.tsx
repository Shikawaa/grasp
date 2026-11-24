"use client";

import { useEffect, useRef, useState } from "react";
import { Page } from "@/components/carnet/page";
import { SecondaryAction } from "@/components/carnet/secondary-action";
import { Tape, type TapeTone } from "@/components/carnet/tape";
import { useMediaQuery } from "@/components/carnet/use-media-query";
import paper from "@/components/carnet/paper-content.module.css";
import styles from "./fact-rotator.module.css";

type Fact = { id: string; text: string };

export function FactRotator({
  id,
  copy,
  learningFacts,
  themeFacts,
  tone,
}: {
  id: string;
  copy: { title: string; next: string; pause: string; resume: string };
  learningFacts: readonly Fact[];
  themeFacts: readonly Fact[];
  tone: TapeTone;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const paperRef = useRef<HTMLElement>(null);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const facts = [...learningFacts, ...themeFacts];
  const count = facts.length;
  const active = count ? index % count : 0;
  const text = facts[active]?.text;
  const hasFact = Boolean(text);
  const auto = count > 1 && visible && !paused && !reducedMotion;

  useEffect(() => {
    const paper = paperRef.current;
    if (!paper) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)), { threshold: 0.2 });
    observer.observe(paper);
    return () => observer.disconnect();
  }, [hasFact]);

  useEffect(() => {
    if (!auto || !text || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const words = text.trim().split(/\s+/u).length;
    const timeout = window.setTimeout(
      () => setIndex((previous) => (previous + 1) % count),
      6000 + Math.floor(words / 12) * 1000,
    );
    return () => window.clearTimeout(timeout);
  }, [active, auto, count, text]);

  if (!text) return null;

  return (
    <Page className={paper.content} color={tone} ref={paperRef}>
      <h4 className={paper.ribbonHeading}><Tape className={paper.tape} id={`${id}:title`} tone={tone}>{copy.title}</Tape></h4>
      <div aria-live={auto ? "off" : "polite"} className={styles.facts}>
        {facts.map((fact, position) => (
          <p
            aria-hidden={position !== active}
            className={paper.body}
            data-current={position === active}
            key={fact.id}
          >
            {fact.text}
          </p>
        ))}
      </div>
      {count > 1 && (
        <div className={styles.actions}>
          <SecondaryAction className={paper.action} onClick={() => setIndex((active + 1) % count)}>{copy.next}</SecondaryAction>
          {!reducedMotion && (
            <SecondaryAction className={paper.action} onClick={() => setPaused(!paused)}>{paused ? copy.resume : copy.pause}</SecondaryAction>
          )}
        </div>
      )}
    </Page>
  );
}
