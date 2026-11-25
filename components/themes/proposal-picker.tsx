"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { beginTheme } from "@/app/actions/themes";
import { ErrorPage, LoadingPage } from "@/components/carnet/content-states";
import { Note } from "@/components/carnet/note";
import { SecondaryAction } from "@/components/carnet/secondary-action";
import { TapeButton } from "@/components/carnet/tape-button";
import type { Dictionary } from "@/lib/i18n";
import { ProposalCard, type ThemeProposal } from "./proposal-card";
import styles from "./journey.module.css";

const response = z.object({
  state: z.enum(["ready", "unavailable", "invalid_content", "profile", "stale", "limit"]),
  id: z.uuid().optional(),
});
type Failure = Exclude<z.infer<typeof response>["state"], "ready">;

export function ProposalPicker({ batch, copy, selectedLabel, canRefresh }: {
  batch: { id: string; offers: ThemeProposal[] } | null;
  copy: Dictionary["journey"];
  selectedLabel: string;
  canRefresh: boolean;
}) {
  const router = useRouter();
  const [picked, setPicked] = useState<string>();
  const [failure, setFailure] = useState<Failure>();
  const [pending, start] = useTransition();
  const requested = useRef(false);
  const [requesting, setRequesting] = useState(false);
  const busy = requesting || pending;
  const active = batch?.offers.find(({ id }) => id === picked);

  const load = useCallback(async (refreshBatchId: string | null) => {
    setFailure(undefined);
    setRequesting(true);
    try {
      const request = await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshBatchId }),
      });
      if (request.status === 401) return router.replace("/sign-in");
      const parsed = response.parse(await request.json());
      if (parsed.state === "ready") {
        setPicked(undefined);
        start(() => router.refresh());
      } else {
        setFailure(parsed.state);
      }
    } catch {
      setFailure("unavailable");
    } finally {
      setRequesting(false);
    }
  }, [router]);

  useEffect(() => {
    if (batch || requested.current) return;
    requested.current = true;
    queueMicrotask(() => { void load(null); });
  }, [batch, load]);

  function choose(proposalId: string, batchId: string) {
    setFailure(undefined);
    start(async () => { setFailure(await beginTheme({ proposalId, batchId })); });
  }

  if (!batch) return failure ? (
    <ErrorPage title={copy.title} explanation={copy.errors[failure]} retry={copy.retry}
      onRetry={() => failure === "profile" ? router.push("/onboarding") : void load(null)} />
  ) : <LoadingPage id="proposals:loading" label={copy.loading} />;

  return (
    <>
      <div className={styles.options}>
        {batch.offers.map((offer) => (
          <ProposalCard key={offer.id} proposal={offer} selected={active?.id === offer.id}
            muted={Boolean(active && active.id !== offer.id)} selectedLabel={selectedLabel} onSelect={() => setPicked(offer.id)} />
        ))}
      </div>
      {failure && <div role="alert"><Note>{copy.errors[failure]}</Note></div>}
      {requesting && <div role="status"><Note>{copy.loading}</Note></div>}
      <div className={styles.actions}>
        <TapeButton id="proposals:choose" loadingLabel={copy.starting} state={pending ? "loading" : "rest"}
          disabled={!active || busy} disabledReason={requesting ? copy.loading : copy.choose}
          onClick={() => { if (active) choose(active.id, batch.id); }}>{copy.start}</TapeButton>
        {canRefresh && <SecondaryAction disabled={busy} onClick={() => void load(batch.id)}>{copy.more}</SecondaryAction>}
      </div>
    </>
  );
}
