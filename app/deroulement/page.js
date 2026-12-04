"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Eye, EyeOff, MoonStar, RotateCcw, Shuffle, Sunrise, Timer, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-button";
import { NightStage } from "@/components/night/night-stage";
import { NightProgress } from "@/components/night/night-progress";
import { NightHistory } from "@/components/night/night-history";
import { useGame } from "@/context/game-context";
import { useToast } from "@/context/toast-context";
import { useWakeLock } from "@/hooks/use-wake-lock";
import { buildNightSteps } from "@/lib/game-logic";

export default function DeroulementPage() {
  const { state, actions } = useGame();
  const toast = useToast();
  const { players, roles, assignments, night, history, notes, distributionValidated } = state;
  const [hideNames, setHideNames] = useState(false);
  const [direction, setDirection] = useState("next");

  const steps = useMemo(() => buildNightSteps(players, roles, assignments), [players, roles, assignments]);
  const index = Math.min(night.stepIndex, steps.length);
  const isEnd = index >= steps.length;
  const isDay = night.phase === "day";

  useWakeLock(distributionValidated);

  const go = useCallback(
    (to) => {
      const target = Math.max(0, Math.min(to, steps.length));
      if (target === index) return;
      setDirection(target > index ? "next" : "prev");
      actions.goToStep(target);
    },
    [actions, index, steps.length]
  );

  // Navigation clavier (ordinateur)
  const keyRef = useRef();
  keyRef.current = (e) => {
    if (isDay || e.target.closest("input, textarea, select, [role=dialog]")) return;
    if (e.key === "ArrowRight" || e.key === " ") {
      e.preventDefault();
      if (!isEnd) go(index + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(index - 1);
    }
  };
  useEffect(() => {
    const handler = (e) => keyRef.current(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  if (!distributionValidated) {
    return (
      <EmptyState
        icon={Shuffle}
        title="Distribution non validée"
        description="Affectez un rôle à chaque joueur puis validez la distribution pour lancer la première nuit."
        className="mt-8"
        action={
          <Button asChild variant="secondary">
            <Link href="/affectation">Aller à l'affectation</Link>
          </Button>
        }
      />
    );
  }

  /* ---------- Phase de jour ---------- */
  if (isDay) {
    return (
      <div className="mx-auto max-w-xl">
        <Card className="animate-fade-up relative overflow-hidden p-8 text-center sm:p-10">
          <div className="animate-glow absolute -top-24 left-1/2 size-56 -translate-x-1/2 rounded-full bg-amber-500/20 blur-3xl" />
          <Sunrise className="relative mx-auto mb-4 size-12 text-amber-300" strokeWidth={1.4} />
          <p className="relative text-xs font-semibold uppercase tracking-[0.3em] text-amber-400/80">Le village se réveille</p>
          <h1 className="relative mt-1 font-display text-4xl font-bold text-zinc-50">Jour {night.number}</h1>
          <p className="relative mx-auto mt-3 max-w-sm text-sm text-zinc-400">
            Annoncez les événements de la nuit, puis lancez le débat et le vote.
          </p>
          <div className="relative mt-8 grid gap-3">
            <Button asChild size="lg" variant="secondary">
              <Link href="/chronometre">
                <Timer /> Ouvrir le chronomètre
              </Link>
            </Button>
            <Button
              size="lg"
              onClick={() => {
                setDirection("next");
                actions.startNextNight();
                toast(`Nuit ${night.number + 1} : le village s'endort.`, "info");
              }}
            >
              <MoonStar /> Commencer la nuit {night.number + 1}
            </Button>
            <Button variant="ghost" size="sm" onClick={actions.backToNight}>
              <ChevronLeft /> Revenir à la nuit {night.number}
            </Button>
          </div>
        </Card>
        <NightHistory history={history} />
      </div>
    );
  }

  /* ---------- Phase de nuit ---------- */
  return (
    <div className="mx-auto max-w-2xl">
      {/* En-tête de nuit */}
      <div className="animate-fade-up mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Moon className="size-6 text-violet-300" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-zinc-500">Déroulement</p>
            <h1 className="font-display text-2xl font-bold text-zinc-50">Nuit {night.number}</h1>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setHideNames((h) => !h)}
            aria-label={hideNames ? "Afficher les noms" : "Masquer les noms"}
            title={hideNames ? "Afficher les noms" : "Masquer les noms"}
          >
            {hideNames ? <EyeOff /> : <Eye />}
          </Button>
          <ConfirmDialog
            title={`Recommencer la nuit ${night.number} ?`}
            description="La séquence reprend depuis le premier rôle appelé."
            confirmLabel="Recommencer"
            onConfirm={() => {
              setDirection("prev");
              actions.restartNight();
              toast("Nuit recommencée.", "info");
            }}
            trigger={
              <Button variant="ghost" size="icon" aria-label="Recommencer la nuit" title="Recommencer la nuit">
                <RotateCcw />
              </Button>
            }
          />
        </div>
      </div>

      <Card className="relative overflow-hidden border-zinc-800/60 bg-gradient-to-b from-zinc-900/80 via-zinc-950/90 to-black/90 px-4 py-8 sm:px-8 sm:py-10">
        {/* Étoiles discrètes */}
        <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(1px_1px_at_20%_30%,white,transparent),radial-gradient(1px_1px_at_70%_15%,white,transparent),radial-gradient(1px_1px_at_85%_60%,white,transparent),radial-gradient(1px_1px_at_35%_80%,white,transparent),radial-gradient(1px_1px_at_55%_45%,white,transparent)]" />

        <div className="relative mb-8">
          <NightProgress steps={steps} current={index} onSelect={go} />
        </div>

        <div className="relative min-h-[26rem]">
          {isEnd ? (
            <div key={`end-${night.number}`} className="animate-step-next flex flex-col items-center py-6 text-center">
              <div className="relative mb-6 flex size-28 items-center justify-center">
                <div className="animate-glow absolute inset-0 rounded-full bg-amber-500/25 blur-2xl" />
                <Sunrise className="relative size-14 text-amber-300" strokeWidth={1.3} />
              </div>
              <h2 className="font-display text-3xl font-bold text-zinc-50 sm:text-4xl">La nuit est terminée</h2>
              <p className="mt-3 max-w-sm text-sm text-zinc-400">
                {steps.length === 0
                  ? "Aucun rôle n'est appelé la nuit avec la distribution actuelle."
                  : `${steps.length} rôle${steps.length > 1 ? "s" : ""} appelé${steps.length > 1 ? "s" : ""} cette nuit.`}
              </p>
              <Button
                size="xl"
                className="mt-8"
                onClick={() => {
                  actions.endNight(steps);
                  toast(`Nuit ${night.number} enregistrée dans l'historique.`);
                }}
              >
                <Sunrise /> Passer au jour
              </Button>
            </div>
          ) : (
            <NightStage
              key={`${night.number}-${steps[index].key}`}
              step={steps[index]}
              direction={direction}
              hideNames={hideNames}
              onReveal={() => hideNames && setHideNames(false)}
              note={(notes[night.number] || {})[steps[index].key] || ""}
              onNoteChange={(text) => actions.setNote(steps[index].key, text)}
              previousNotes={history
                .filter((h) => h.night < night.number)
                .sort((a, b) => a.night - b.night)
                .flatMap((h) => {
                  const s = h.steps?.find((x) => x.key === steps[index].key);
                  return s?.note ? [{ night: h.night, text: s.note }] : [];
                })}
            />
          )}
        </div>
      </Card>

      {/* Navigation */}
      <div className="sticky bottom-20 z-10 mt-4 grid grid-cols-2 gap-3 md:bottom-4">
        <Button size="xl" variant="secondary" onClick={() => go(index - 1)} disabled={index === 0} className="backdrop-blur">
          <ChevronLeft className="size-5" /> Précédent
        </Button>
        <Button size="xl" variant="violet" onClick={() => go(index + 1)} disabled={isEnd}>
          Suivant <ChevronRight className="size-5" />
        </Button>
      </div>
      <p className="mt-3 hidden text-center text-xs text-zinc-600 md:block">Astuce : flèches ← → du clavier</p>

      <NightHistory history={history} defaultOpen={night.number > 1} />
    </div>
  );
}
