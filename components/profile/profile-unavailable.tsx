"use client";

import { useRouter } from "next/navigation";
import { ErrorPage } from "@/components/carnet/content-states";
import type { Dictionary } from "@/lib/i18n";
import styles from "./profile.module.css";

export function ProfileUnavailable({ copy }: { copy: Dictionary["profile"]["error"] }) {
  const router = useRouter();
  return (
    <main className={styles.desk}>
      <div className={styles.singleSheet}>
        <ErrorPage explanation={copy.load} onRetry={() => router.refresh()} retry={copy.retry} title={copy.title} />
      </div>
    </main>
  );
}
