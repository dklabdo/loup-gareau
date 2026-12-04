"use client";

import { getRoleIcon } from "@/lib/role-visuals";
import { cn } from "@/lib/utils";

const TEAM_STYLES = {
  loup: { glow: "bg-red-700/40", ring: "ring-red-700/50", icon: "text-red-300", label: "text-red-400" },
  special: { glow: "bg-violet-700/40", ring: "ring-violet-600/50", icon: "text-violet-200", label: "text-violet-400" },
  village: { glow: "bg-indigo-800/35", ring: "ring-indigo-500/40", icon: "text-indigo-100", label: "text-indigo-300" },
};

const VARIANT_DOT = {
  "loup-noir": "bg-zinc-300",
  "loup-bleu": "bg-sky-400",
  "loup-rouge": "bg-red-500",
  "loup-simple": "bg-red-800",
};

export function NightStage({ step, direction, hideNames, onReveal, note, onNoteChange, previousNotes = [] }) {
  const styles = TEAM_STYLES[step.team] || TEAM_STYLES.village;
  const Icon = getRoleIcon(step.key);
  const isWolves = step.key === "loups";

  return (
    <div className={cn("flex flex-col items-center text-center", direction === "prev" ? "animate-step-prev" : "animate-step-next")}>
      {/* Emblème */}
      <div className="relative mb-6 flex size-28 items-center justify-center sm:size-32">
        <div className={cn("animate-glow absolute inset-0 rounded-full blur-2xl", styles.glow)} />
        <div className={cn("relative flex size-full items-center justify-center rounded-full bg-zinc-950/80 ring-2", styles.ring)}>
          <Icon className={cn("size-12 sm:size-14", styles.icon)} strokeWidth={1.4} />
        </div>
      </div>

      <p className={cn("mb-1 text-xs font-semibold uppercase tracking-[0.3em]", styles.label)}>
        {isWolves ? "La meute se réveille" : "Se réveille"}
      </p>
      <h2 className="font-display text-4xl font-bold tracking-wide text-zinc-50 sm:text-5xl">{step.name}</h2>

      {/* Joueurs concernés (visible animateur uniquement) */}
      <div className="mt-6 w-full max-w-md">
        <p className="mb-2 text-[11px] uppercase tracking-widest text-zinc-600">Animateur seulement</p>
        <button
          type="button"
          onClick={onReveal}
          className={cn(
            "w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 p-3 transition",
            hideNames && "cursor-pointer hover:border-zinc-700"
          )}
          aria-label={hideNames ? "Afficher les noms" : undefined}
        >
          <div className={cn("flex flex-wrap justify-center gap-2 transition-[filter] duration-300", hideNames && "blur-md select-none")}>
            {step.groups.map(({ role, players }) =>
              players.map((p) => (
                <span
                  key={p.id}
                  className="inline-flex items-center gap-2 rounded-full border border-zinc-700/80 bg-zinc-900 px-3.5 py-1.5 text-sm font-medium text-zinc-100"
                >
                  {isWolves && <span className={cn("size-2 rounded-full", VARIANT_DOT[role.key])} />}
                  {p.name}
                  {isWolves && <span className="text-xs font-normal text-zinc-500">{role.name}</span>}
                </span>
              ))
            )}
          </div>
          {hideNames && <p className="mt-2 text-xs text-zinc-500">Touchez pour révéler</p>}
        </button>
      </div>

      {/* Instruction */}
      <div className="mt-5 w-full max-w-md rounded-2xl border border-amber-900/30 bg-amber-950/10 px-5 py-4">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-500/70">À dire / à faire</p>
        <p className="mt-1.5 text-base leading-relaxed text-amber-50/90">
          {step.instruction || "Appelez ce rôle, laissez-le agir, puis demandez-lui de se rendormir."}
        </p>
      </div>

      {/* Notes de l'animateur */}
      <div className="mt-3 w-full max-w-md text-left">
        <label htmlFor="night-note" className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
          Notes
        </label>
        <textarea
          id="night-note"
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          rows={3}
          placeholder={`Notes pour ${step.name} (cible, choix, événement…)`}
          className="mt-1.5 w-full resize-y rounded-2xl border border-zinc-800 bg-zinc-950/60 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-violet-500/60 focus:outline-none"
        />
        {previousNotes.length > 0 && (
          <ul className="mt-2 space-y-1">
            {previousNotes.map((n) => (
              <li key={n.night} className="rounded-lg bg-zinc-900/70 px-3 py-1.5 text-xs text-zinc-400">
                <span className="font-semibold text-zinc-300">Nuit {n.night} :</span> {n.text}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
