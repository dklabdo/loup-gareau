"use client";

import { Minus, Pause, Play, Plus, RotateCcw, BellRing } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTimer } from "@/hooks/use-timer";
import { TIMER_PRESETS } from "@/lib/defaults";
import { cn, formatTime } from "@/lib/utils";

const RADIUS = 120;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function presetLabel(s) {
  return s < 60 ? `${s} s` : s % 60 ? `${Math.floor(s / 60)} min ${s % 60}` : `${s / 60} min`;
}

export default function ChronometrePage() {
  const { status, duration, remaining, progress, start, pause, resume, reset, setDuration } = useTimer();

  const finished = status === "finished";
  const running = status === "running";
  const seconds = Math.ceil(remaining / 1000);
  const critical = !finished && seconds <= 10 && status !== "idle";
  const warning = !finished && !critical && progress <= 0.3 && status !== "idle";
  const canConfigure = status === "idle" || finished;

  const tone = finished
    ? { stroke: "stroke-red-600", text: "text-red-400", glow: "bg-red-600/30" }
    : critical
      ? { stroke: "stroke-red-500", text: "text-red-400", glow: "bg-red-600/30" }
      : warning
        ? { stroke: "stroke-amber-400", text: "text-amber-300", glow: "bg-amber-500/20" }
        : { stroke: "stroke-violet-500", text: "text-zinc-50", glow: "bg-violet-600/20" };

  return (
    <>
      <PageHeader eyebrow="Jour" title="Chronomètre des débats" description="Le village débat avant de voter." />

      <Card className="animate-fade-up mx-auto flex max-w-xl flex-col items-center px-4 py-8 sm:py-10">
        {/* Cadran */}
        <div className="relative aspect-square w-full max-w-[19rem]">
          <div
            className={cn(
              "absolute inset-8 rounded-full blur-3xl transition-colors duration-700",
              tone.glow,
              running && "animate-glow"
            )}
          />
          <svg viewBox="0 0 280 280" className="relative size-full -rotate-90">
            <circle cx="140" cy="140" r={RADIUS} className="fill-none stroke-zinc-800" strokeWidth="10" />
            <circle
              cx="140"
              cy="140"
              r={RADIUS}
              className={cn("fill-none transition-[stroke] duration-500", tone.stroke)}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
              style={{ transition: running ? "stroke-dashoffset 0.25s linear" : "stroke-dashoffset 0.5s ease" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {finished ? (
              <div className="animate-fade-up flex flex-col items-center">
                <BellRing className="animate-pulse-red mb-2 size-10 text-red-400" />
                <p className="font-display text-3xl font-bold text-red-400 sm:text-4xl">Temps écoulé !</p>
              </div>
            ) : (
              <>
                <p
                  className={cn(
                    "font-mono text-6xl font-bold tabular-nums tracking-tight transition-colors duration-500 sm:text-7xl",
                    tone.text,
                    critical && "animate-pulse-red"
                  )}
                >
                  {formatTime(remaining)}
                </p>
                <p className="mt-2 text-xs uppercase tracking-[0.25em] text-zinc-500">
                  {running ? "En cours" : status === "paused" ? "En pause" : `Durée : ${presetLabel(duration)}`}
                </p>
              </>
            )}
          </div>
        </div>

        {/* Commandes */}
        <div className="mt-8 grid w-full max-w-sm grid-cols-2 gap-3">
          {status === "idle" && (
            <Button size="xl" className="col-span-2" onClick={start}>
              <Play className="size-5" /> Démarrer
            </Button>
          )}
          {running && (
            <Button size="xl" variant="violet" onClick={pause}>
              <Pause className="size-5" /> Pause
            </Button>
          )}
          {status === "paused" && (
            <Button size="xl" onClick={resume}>
              <Play className="size-5" /> Reprendre
            </Button>
          )}
          {(running || status === "paused") && (
            <Button size="xl" variant="secondary" onClick={reset}>
              <RotateCcw className="size-5" /> Réinitialiser
            </Button>
          )}
          {finished && (
            <>
              <Button size="xl" variant="secondary" onClick={reset}>
                <RotateCcw className="size-5" /> Réinitialiser
              </Button>
              <Button size="xl" onClick={start}>
                <Play className="size-5" /> Relancer
              </Button>
            </>
          )}
        </div>

        {/* Configuration */}
        <div className={cn("mt-8 w-full max-w-sm transition-opacity", !canConfigure && "pointer-events-none opacity-40")}>
          <p className="mb-2 text-center text-xs uppercase tracking-widest text-zinc-500">Durée du débat</p>
          <div className="flex items-center justify-center gap-2">
            <Button size="icon" variant="outline" onClick={() => setDuration(duration - 15)} disabled={duration <= 15} aria-label="Moins 15 secondes">
              <Minus />
            </Button>
            <div className="flex flex-1 flex-wrap justify-center gap-1.5">
              {TIMER_PRESETS.map((s) => (
                <button
                  key={s}
                  onClick={() => setDuration(s)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition",
                    duration === s
                      ? "border-violet-500/70 bg-violet-950/60 text-violet-200"
                      : "border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                  )}
                >
                  {presetLabel(s)}
                </button>
              ))}
            </div>
            <Button size="icon" variant="outline" onClick={() => setDuration(duration + 15)} disabled={duration >= 3600} aria-label="Plus 15 secondes">
              <Plus />
            </Button>
          </div>
        </div>
      </Card>
    </>
  );
}
