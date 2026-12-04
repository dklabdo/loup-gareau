"use client";

import { useCallback, useEffect, useState } from "react";
import { useGame } from "@/context/game-context";
import { unlockAudio } from "@/lib/sound";

/**
 * Le temps restant est toujours recalculé à partir d'un timestamp de fin (`endAt`).
 * setInterval ne sert qu'à rafraîchir l'affichage : une actualisation de la page,
 * un onglet en arrière-plan ou un téléphone en veille n'introduisent aucune dérive.
 */
export function useTimerClock() {
  const { state } = useGame();
  const { status, endAt, remainingMs } = state.timer;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (status !== "running") return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 200);
    const onVisible = () => setNow(Date.now());
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [status, endAt]);

  // `now` ne sert qu'à déclencher le rendu : on relit l'horloge pour éviter une valeur périmée.
  if (status === "running" && endAt) return Math.max(0, endAt - Math.max(now, Date.now()));
  if (status === "finished") return 0;
  return remainingMs;
}

export function useTimer() {
  const { state, actions } = useGame();
  const timer = state.timer;
  const remaining = useTimerClock();
  const totalMs = timer.duration * 1000;

  const start = useCallback(() => {
    unlockAudio();
    actions.setTimer({ status: "running", endAt: Date.now() + totalMs, remainingMs: totalMs });
  }, [actions, totalMs]);

  const pause = useCallback(() => {
    if (timer.status !== "running") return;
    actions.setTimer({ status: "paused", endAt: null, remainingMs: Math.max(0, timer.endAt - Date.now()) });
  }, [actions, timer.status, timer.endAt]);

  const resume = useCallback(() => {
    unlockAudio();
    actions.setTimer({ status: "running", endAt: Date.now() + timer.remainingMs });
  }, [actions, timer.remainingMs]);

  const reset = useCallback(() => {
    actions.setTimer({ status: "idle", endAt: null, remainingMs: totalMs });
  }, [actions, totalMs]);

  const setDuration = useCallback(
    (seconds) => {
      const d = Math.max(5, Math.min(3600, Math.round(seconds)));
      actions.setTimer({ duration: d, status: "idle", endAt: null, remainingMs: d * 1000 });
    },
    [actions]
  );

  return {
    status: timer.status,
    duration: timer.duration,
    remaining,
    progress: totalMs ? remaining / totalMs : 0,
    start,
    pause,
    resume,
    reset,
    setDuration,
  };
}
