"use client";

import { useEffect, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGame } from "@/context/game-context";
import { useToast } from "@/context/toast-context";
import { getRoleIcon, getRoleTone } from "@/lib/role-visuals";
import { cn } from "@/lib/utils";

export function AssignmentRow({ player, roles, used }) {
  const { state, actions } = useGame();
  const toast = useToast();
  const current = state.assignments[player.id] || "";
  const [draft, setDraft] = useState(current);

  // Resynchronise si l'affectation change ailleurs (aléatoire, suppression de rôle…)
  useEffect(() => setDraft(current), [current]);

  const currentRole = roles.find((r) => r.id === current);
  const dirty = draft !== current;
  const Icon = currentRole ? getRoleIcon(currentRole.key) : null;

  const validate = () => {
    const res = actions.assign(player.id, draft || null);
    if (!res.ok) return toast(res.error, "error");
    const role = roles.find((r) => r.id === draft);
    toast(role ? `${player.name} → ${role.name}` : `Rôle retiré à ${player.name}`);
  };

  return (
    <li
      className={cn(
        "animate-fade-up flex flex-col gap-2.5 rounded-xl border p-3 transition-colors sm:flex-row sm:items-center",
        currentRole ? "border-zinc-800 bg-zinc-900/50" : "border-dashed border-zinc-700/70 bg-zinc-950/30",
        dirty && "border-violet-600/60"
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg border",
            currentRole ? getRoleTone(currentRole) : "border-zinc-800 text-zinc-600"
          )}
        >
          {Icon ? <Icon className="size-4" /> : <span className="size-2 rounded-full bg-zinc-600" />}
        </span>
        <div className="min-w-0">
          <p className="truncate font-medium text-zinc-100">{player.name}</p>
          <p className={cn("text-xs", currentRole ? "text-violet-300" : "text-zinc-500")}>
            {currentRole ? currentRole.name : "Aucun rôle"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 sm:w-52 sm:flex-none">
          <select
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label={`Rôle de ${player.name}`}
            className="h-10 w-full appearance-none rounded-xl border border-zinc-700/80 bg-zinc-950/70 pr-9 pl-3 text-sm text-zinc-100 outline-none transition focus:border-violet-500/70 focus:ring-2 focus:ring-violet-500/20"
          >
            <option value="">— Choisir un rôle —</option>
            {roles
              .filter((r) => r.count > 0 || r.id === current)
              .map((r) => {
                const left = r.count - (used[r.id] || 0);
                const mine = r.id === current;
                const disabled = left <= 0 && !mine;
                return (
                  <option key={r.id} value={r.id} disabled={disabled}>
                    {r.name} {mine ? "(actuel)" : disabled ? "(complet)" : `(${left} dispo)`}
                  </option>
                );
              })}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-zinc-500" />
        </div>
        <Button size="icon" variant={dirty ? "violet" : "secondary"} disabled={!dirty} onClick={validate} aria-label="Valider l'affectation">
          <Check />
        </Button>
        {current && (
          <Button
            size="icon"
            variant="ghost"
            onClick={() => {
              actions.assign(player.id, null);
              toast(`Rôle retiré à ${player.name}`, "info");
            }}
            aria-label="Retirer le rôle"
          >
            <X />
          </Button>
        )}
      </div>
    </li>
  );
}
