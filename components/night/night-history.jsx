"use client";

import { useState } from "react";
import { ChevronDown, History } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function NightHistory({ history, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  if (!history.length) return null;
  const sorted = [...history].sort((a, b) => b.night - a.night);

  return (
    <Card className="mt-6">
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-3 p-4 text-left">
        <History className="size-4 text-violet-400" />
        <span className="flex-1 font-display font-semibold text-zinc-200">Historique des nuits</span>
        <span className="text-xs text-zinc-500">{history.length}</span>
        <ChevronDown className={cn("size-4 text-zinc-500 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <ol className="animate-fade-in space-y-3 border-t border-zinc-800 p-4">
          {sorted.map((h) => (
            <li key={h.night} className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-3">
              <div className="mb-2 flex items-baseline justify-between">
                <p className="font-display font-semibold text-zinc-100">Nuit {h.night}</p>
                <p className="text-xs text-zinc-500">
                  {h.endedAt ? new Date(h.endedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : ""}
                </p>
              </div>
              {h.steps?.length ? (
                <ul className="flex flex-wrap gap-1.5">
                  {h.steps.map((s, i) => (
                    <li key={i} className="rounded-lg bg-zinc-900 px-2 py-1 text-xs text-zinc-400">
                      <span className="text-zinc-200">{s.name}</span> · {s.players?.join(", ")}
                      {s.note && <p className="mt-1 whitespace-pre-wrap text-amber-200/80">📝 {s.note}</p>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-zinc-500">Aucun rôle appelé.</p>
              )}
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
