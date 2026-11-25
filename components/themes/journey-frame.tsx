import type { ReactNode } from "react";
import clsx from "clsx";
import { Logo } from "@/components/carnet/logo";
import { MarkerUnderline } from "@/components/carnet/drawings";
import { Page } from "@/components/carnet/page";
import { Spiral } from "@/components/carnet/spiral";
import type { TapeTone } from "@/components/carnet/tape";
import profile from "@/components/profile/profile.module.css";
import styles from "./journey.module.css";

export function JourneyFrame({ brand, title, id, note, children, tone }: {
  brand: string;
  title: string;
  id: string;
  note?: string;
  children: ReactNode;
  tone?: TapeTone;
}) {
  return (
    <main className={profile.desk}>
      <header className={profile.brand}><Logo label={brand} /></header>
      <div className={profile.notebook}>
        <Page className={clsx(profile.leaf, profile.question)} color={tone}>
          <div className={profile.heading}>
            <h1>{title}</h1>
            <MarkerUnderline id={id} />
          </div>
          {note && <p className={profile.note}>{note}</p>}
        </Page>
        <Spiral />
        <div className={styles.column}>{children}</div>
      </div>
    </main>
  );
}
