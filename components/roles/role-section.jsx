"use client";

import { useState } from "react";
import { Minus, Pencil, Plus, RotateCcw, Trash2, VenetianMask } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-button";
import { RoleFormDialog } from "./role-form-dialog";
import { useGame } from "@/context/game-context";
import { useToast } from "@/context/toast-context";
import { countAssigned, totalRoleCards } from "@/lib/game-logic";
import { DEFAULT_ROLES } from "@/lib/defaults";
import { getRoleIcon, getRoleTone } from "@/lib/role-visuals";
import { cn } from "@/lib/utils";

function RoleRow({ role, used, onEdit }) {
  const { actions } = useGame();
  const toast = useToast();
  const Icon = getRoleIcon(role.key);

  const changeCount = (delta) => {
    const res = actions.updateRole(role.id, { count: role.count + delta });
    if (!res.ok) toast(res.error, "error");
  };

  return (
    <li
      className={cn(
        "animate-fade-up group flex items-center gap-3 rounded-xl border border-zinc-800/70 bg-zinc-950/40 p-2.5 transition-colors hover:border-zinc-700",
        role.count === 0 && "opacity-50"
      )}
    >
      <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg border", getRoleTone(role))}>
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-zinc-100">{role.name}</p>
        <p className="text-xs text-zinc-500">
          {role.isDefault ? "Par défaut" : "Personnalisé"}
          {used > 0 && <span className="text-violet-400"> · {used} attribué{used > 1 ? "s" : ""}</span>}
        </p>
      </div>

      <div className="flex items-center rounded-lg border border-zinc-800 bg-zinc-900">
        <button
          onClick={() => changeCount(-1)}
          disabled={role.count <= 0}
          className="flex size-8 items-center justify-center text-zinc-400 transition hover:text-white disabled:opacity-30"
          aria-label={`Retirer un exemplaire de ${role.name}`}
        >
          <Minus className="size-3.5" />
        </button>
        <span className="w-6 text-center font-mono text-sm tabular-nums text-zinc-100">{role.count}</span>
        <button
          onClick={() => changeCount(1)}
          disabled={role.count >= 99}
          className="flex size-8 items-center justify-center text-zinc-400 transition hover:text-white disabled:opacity-30"
          aria-label={`Ajouter un exemplaire de ${role.name}`}
        >
          <Plus className="size-3.5" />
        </button>
      </div>

      <div className="flex items-center">
        <Button size="icon-sm" variant="ghost" onClick={() => onEdit(role)} aria-label={`Modifier ${role.name}`}>
          <Pencil />
        </Button>
        <ConfirmDialog
          title={`Supprimer le rôle « ${role.name} » ?`}
          description={
            used > 0
              ? `${used} joueur(s) possèdent ce rôle : leur affectation sera retirée.`
              : "Ce rôle ne sera plus disponible pour la distribution."
          }
          onConfirm={() => {
            actions.removeRole(role.id);
            toast(`Rôle « ${role.name} » supprimé.`);
          }}
          trigger={
            <Button size="icon-sm" variant="ghost" className="hover:text-red-400" aria-label={`Supprimer ${role.name}`}>
              <Trash2 />
            </Button>
          }
        />
      </div>
    </li>
  );
}

export function RoleSection() {
  const { state, actions } = useGame();
  const toast = useToast();
  const { roles, players, assignments } = state;
  const [dialog, setDialog] = useState({ open: false, role: null });
  const used = countAssigned(assignments);
  const total = totalRoleCards(roles);
  const missingDefaults = DEFAULT_ROLES.length - roles.filter((r) => r.isDefault).length;

  const diff = total - players.length;
  const balance =
    players.length === 0
      ? null
      : diff === 0
        ? { variant: "green", text: "Cartes = joueurs" }
        : diff > 0
          ? { variant: "amber", text: `${diff} carte${diff > 1 ? "s" : ""} en trop` }
          : { variant: "red", text: `${-diff} carte${diff < -1 ? "s" : ""} manquante${diff < -1 ? "s" : ""}` };

  const handleSubmit = (values) => {
    const res = dialog.role ? actions.updateRole(dialog.role.id, values) : actions.addRole(values);
    if (res.ok) toast(dialog.role ? "Rôle modifié." : `Rôle « ${values.name.trim()} » ajouté.`);
    return res;
  };

  return (
    <Card className="animate-fade-up [animation-delay:80ms]">
      <CardHeader className="gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle>Rôles</CardTitle>
            <CardDescription>Définissez combien d'exemplaires de chaque carte.</CardDescription>
          </div>
          <Button size="sm" variant="violet" onClick={() => setDialog({ open: true, role: null })}>
            <Plus /> Rôle
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            {total} carte{total > 1 ? "s" : ""} · {players.length} joueur{players.length > 1 ? "s" : ""}
          </Badge>
          {balance && <Badge variant={balance.variant}>{balance.text}</Badge>}
          {missingDefaults > 0 && (
            <Button
              size="sm"
              variant="ghost"
              className="ml-auto h-7"
              onClick={() => {
                actions.restoreDefaultRoles();
                toast("Rôles par défaut restaurés.");
              }}
            >
              <RotateCcw /> Restaurer ({missingDefaults})
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {roles.length === 0 ? (
          <EmptyState icon={VenetianMask} title="Aucun rôle" description="Ajoutez un rôle ou restaurez les rôles par défaut." />
        ) : (
          <ul className="grid max-h-[34rem] gap-2 overflow-y-auto pr-1">
            {roles.map((r) => (
              <RoleRow key={r.id} role={r} used={used[r.id] || 0} onEdit={(role) => setDialog({ open: true, role })} />
            ))}
          </ul>
        )}
      </CardContent>
      <RoleFormDialog
        open={dialog.open}
        role={dialog.role}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
        onSubmit={handleSubmit}
      />
    </Card>
  );
}
