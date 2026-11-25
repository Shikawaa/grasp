"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { themeProgressSchema, type ThemeProgress } from "@/lib/themes/journey";

export function useGeneration(themeId: string, initial: ThemeProgress) {
  const router = useRouter();
  const [progress, setProgress] = useState(initial);
  const [attempt, setAttempt] = useState(0);
  const retryPending = useRef(false);

  const retry = useCallback(() => {
    retryPending.current = true;
    setAttempt((value) => value + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const startRetry = retryPending.current;
    retryPending.current = false;
    let timer: ReturnType<typeof setTimeout>;

    async function run(retry: boolean) {
      try {
        const reply = await fetch(`/api/themes/${themeId}/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ retry }),
          signal: controller.signal,
        });
        if (reply.status === 401) return router.replace("/sign-in");
        if (!reply.ok) throw new Error("Generation request failed");
        const state = themeProgressSchema.parse(await reply.json());
        if (controller.signal.aborted) return;
        setProgress(state);
        if (!state.error && state.cursor !== "done") timer = setTimeout(() => { void run(false); }, 800);
      } catch {
        if (!controller.signal.aborted) setProgress((last) => ({ ...last, error: "unavailable" }));
      }
    }

    if ((startRetry || !initial.error) && initial.cursor !== "done") {
      timer = setTimeout(() => { void run(startRetry); }, 0);
    }
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [themeId, initial.cursor, initial.error, attempt, router]);

  return { progress, retry };
}
