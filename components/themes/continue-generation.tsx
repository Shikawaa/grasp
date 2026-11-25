"use client";

import { Note } from "@/components/carnet/note";
import { SecondaryAction } from "@/components/carnet/secondary-action";
import type { Dictionary } from "@/lib/i18n";
import type { ThemeProgress } from "@/lib/themes/journey";
import { useGeneration } from "./use-generation";

export function ContinueGeneration({ id, initial, copy }: {
  id: string;
  initial: ThemeProgress;
  copy: Dictionary["journey"];
}) {
  const { progress, retry } = useGeneration(id, initial);
  if (!progress.error) return null;
  return (
    <>
      <div role="alert"><Note>{copy.errors[progress.error]}</Note></div>
      <SecondaryAction accent="butter" onClick={retry}>{copy.retry}</SecondaryAction>
    </>
  );
}
