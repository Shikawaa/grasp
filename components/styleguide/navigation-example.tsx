"use client";

import { useSyncExternalStore } from "react";
import { BottomNav } from "@/components/carnet/bottom-nav";
import { notebookDestinations, type NotebookDestination } from "@/components/carnet/notebook-navigation";
import { Page } from "@/components/carnet/page";
import { Spiral } from "@/components/carnet/spiral";
import { TabDivider } from "@/components/carnet/tab-divider";
import type { TapeTone } from "@/components/carnet/tape";
import type { Dictionary } from "@/lib/i18n";
import headingStyles from "./cards-section.module.css";
import styles from "./navigation-example.module.css";

const panels = {
  today: { id: "carnet-today", tone: "butter" },
  themes: { id: "carnet-themes", tone: "lavender" },
  capture: { id: "carnet-capture", tone: "sky" },
} as const satisfies Record<NotebookDestination, { id: string; tone: TapeTone }>;

function subscribeToHash(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

function getHash() {
  return window.location.hash;
}

function getServerHash() {
  return "";
}

export function NavigationExample({ copy }: { copy: Dictionary["notebookGuide"] }) {
  const hash = useSyncExternalStore(subscribeToHash, getHash, getServerHash);
  const active = notebookDestinations.find((destination) => `#${panels[destination].id}` === hash) ?? "today";
  const panel = copy.sections[active];
  const { id, tone } = panels[active];
  const links = {
    today: { href: `#${panels.today.id}`, label: copy.sections.today.label },
    themes: { href: `#${panels.themes.id}`, label: copy.sections.themes.label },
    capture: { href: `#${panels.capture.id}`, label: copy.sections.capture.label },
  };

  return (
    <section aria-labelledby="styleguide-navigation" className={headingStyles.section}>
      <header className={headingStyles.heading}>
        <h2 id="styleguide-navigation">{copy.title}</h2>
        <p>{copy.description}</p>
      </header>
      <div className={styles.notebook} data-navigation-book>
        <div className={styles.spread} data-navigation-spread>
          <Page className={styles.leaf} color={tone}>
            <div aria-live="polite" id={id} data-navigation-panel={active}>
              <h3>{panel.title}</h3>
              <p>{panel.summary}</p>
            </div>
          </Page>
          <Spiral />
          <Page className={styles.rightLeaf} color={tone}>
            <h3>{panel.companionTitle}</h3>
            <p>{panel.companion}</p>
          </Page>
        </div>
        <BottomNav active={active} label={copy.label} links={links} />
        <TabDivider active={active} label={copy.label} links={links} />
      </div>
    </section>
  );
}
