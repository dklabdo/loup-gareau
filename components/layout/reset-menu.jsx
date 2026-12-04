"use client";

import { useState } from "react";
import { RotateCcw, Settings, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm-button";
import { useGame } from "@/context/game-context";
import { useToast } from "@/context/toast-context";
import { useRouter } from "next/navigation";

export function ResetMenu() {
  const { actions } = useGame();
  const toast = useToast();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Paramètres de la partie">
          <Settings className="size-5" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Réinitialiser</DialogTitle>
          <DialogDescription>Les données sont sauvegardées automatiquement dans ce navigateur.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-3">
          <ConfirmDialog
            title="Lancer une nouvelle partie ?"
            description="Les affectations, les nuits et l'historique seront effacés. Les joueurs et les rôles sont conservés."
            confirmLabel="Nouvelle partie"
            onConfirm={() => {
              actions.newGame();
              setOpen(false);
              toast("Nouvelle partie prête : refaites la distribution.");
              router.push("/affectation");
            }}
            trigger={
              <button className="flex items-start gap-3 rounded-xl border border-zinc-800 bg-zinc-950/50 p-4 text-left transition hover:border-violet-700/60 hover:bg-violet-950/20">
                <RotateCcw className="mt-0.5 size-5 text-violet-400" />
                <span>
                  <span className="block font-medium text-zinc-100">Nouvelle partie</span>
                  <span className="text-sm text-zinc-500">Garde les joueurs et les rôles, efface le reste.</span>
                </span>
              </button>
            }
          />
          <ConfirmDialog
            title="Tout réinitialiser ?"
            description="Joueurs, rôles personnalisés, affectations, historique et chronomètre seront définitivement supprimés."
            confirmLabel="Tout effacer"
            onConfirm={() => {
              actions.resetAll();
              setOpen(false);
              toast("Partie entièrement réinitialisée.");
              router.push("/joueurs");
            }}
            trigger={
              <button className="flex items-start gap-3 rounded-xl border border-zinc-800 bg-zinc-950/50 p-4 text-left transition hover:border-red-700/60 hover:bg-red-950/20">
                <Trash2 className="mt-0.5 size-5 text-red-400" />
                <span>
                  <span className="block font-medium text-zinc-100">Tout réinitialiser</span>
                  <span className="text-sm text-zinc-500">Revient à l'état initial de l'application.</span>
                </span>
              </button>
            }
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
