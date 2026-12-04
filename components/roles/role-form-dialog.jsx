"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const TEAMS = [
  { value: "village", label: "Village" },
  { value: "loup", label: "Loup" },
  { value: "special", label: "Spécial" },
];

/**
 * Formulaire d'ajout / de modification d'un rôle.
 * `onSubmit(values)` doit renvoyer { ok, error }.
 */
export function RoleFormDialog({ open, onOpenChange, role, onSubmit }) {
  const isEdit = !!role;
  const [name, setName] = useState("");
  const [count, setCount] = useState(1);
  const [team, setTeam] = useState("village");
  const [instruction, setInstruction] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(role?.name ?? "");
    setCount(role?.count ?? 1);
    setTeam(role?.team ?? "village");
    setInstruction(role?.instruction ?? "");
    setError("");
  }, [open, role]);

  const submit = (e) => {
    e.preventDefault();
    const values = { name, count: Number(count), instruction };
    if (!role?.isDefault) values.team = team;
    const res = onSubmit(values);
    if (!res.ok) return setError(res.error);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={submit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{isEdit ? "Modifier le rôle" : "Nouveau rôle"}</DialogTitle>
            <DialogDescription>
              {role?.isDefault
                ? "Rôle par défaut : sa place dans l'ordre de la nuit est conservée même s'il est renommé."
                : "Les rôles personnalisés ne sont pas appelés pendant la nuit."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-1.5">
            <Label htmlFor="role-name">Nom</Label>
            <Input id="role-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} autoFocus aria-invalid={!!error} />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="role-count">Nombre d'exemplaires</Label>
            <Input id="role-count" type="number" inputMode="numeric" min={0} max={99} value={count} onChange={(e) => setCount(e.target.value)} />
          </div>

          {!role?.isDefault && (
            <div className="grid gap-1.5">
              <Label>Camp</Label>
              <div className="grid grid-cols-3 gap-2">
                {TEAMS.map((t) => (
                  <button
                    type="button"
                    key={t.value}
                    onClick={() => setTeam(t.value)}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-sm transition",
                      team === t.value
                        ? "border-red-600/70 bg-red-950/50 text-red-200"
                        : "border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-1.5">
            <Label htmlFor="role-instruction">Instruction pour l'animateur</Label>
            <Textarea
              id="role-instruction"
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="Ce que l'animateur doit dire ou faire…"
              maxLength={300}
            />
          </div>

          {error && <p className="animate-fade-in text-sm text-red-400">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit">{isEdit ? "Enregistrer" : "Ajouter le rôle"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
