"use client";

import { useEffect, useRef } from "react";
import { useGame } from "@/context/game-context";
import { useToast } from "@/context/toast-context";
import { playAlarm } from "@/lib/sound";

/**
 * Surveille le chronomètre depuis la racine de l'application :
 * la fin est détectée (et sonne) quelle que soit la page affichée.
 */
export function TimerEngine() {
  const { state, actions } = useGame();
  const toast = useToast();
  const { status, endAt } = state.timer;
  const firedFor = useRef(null);
  const mountedAt = useRef(Date.now());

  useEffect(() => {
    if (status !== "running" || !endAt) return;
    const finish = () => {
      if (firedFor.current === endAt) return;
      firedFor.current = endAt;
      actions.setTimer({ status: "finished", endAt: null, remainingMs: 0 });
      // Pas d'alarme si le temps s'est écoulé pendant que l'application était fermée.
      if (endAt > mountedAt.current) {
        playAlarm();
        toast("Temps écoulé !", "info");
      }
    };
    const delay = endAt - Date.now();
    if (delay <= 0) {
      finish();
      return;
    }
    const id = setTimeout(finish, delay);
    // Filet de sécurité si le setTimeout est ralenti (onglet en arrière-plan)
    const onVisible = () => document.visibilityState === "visible" && Date.now() >= endAt && finish();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [status, endAt, actions, toast]);

  return null;
}
