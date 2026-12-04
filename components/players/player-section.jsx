"use client";

import { useState } from "react";
import { Check, Pencil, Skull, Trash2, UserPlus, UserCheck, Users, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-button";
import { useGame } from "@/context/game-context";
import { useToast } from "@/context/toast-context";

function AddPlayerForm() {
  const { actions } = useGame();
  const toast = useToast();
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const res = actions.addPlayer(name);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    toast(`${name.trim()} a rejoint le village.`);
    setName("");
    setError("");
  };

  return (
    <form onSubmit={submit} className="space-y-1.5">
      <div className="flex gap-2">
        <Input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError("");
          }}
          placeholder="Nom du joueur"
          maxLength={30}
          aria-invalid={!!error}
          autoComplete="off"
          enterKeyHint="done"
        />
        <Button type="submit" disabled={!name.trim()} className="shrink-0">
          <UserPlus />
          <span className="hidden sm:inline">Ajouter</span>
        </Button>
      </div>
      {error && <p className="animate-fade-in pl-1 text-xs text-red-400">{error}</p>}
    </form>
  );
}

function PlayerRow({ player, index, roleName }) {
  const { actions } = useGame();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(player.name);
  const [error, setError] = useState("");

  const save = () => {
    const res = actions.renamePlayer(player.id, value);
    if (!res.ok) return setError(res.error);
    setEditing(false);
    setError("");
    if (value.trim() !== player.name) toast("Nom modifié.");
  };

  const cancel = () => {
    setValue(player.name);
    setEditing(false);
    setError("");
  };

  return (
    <li className={`animate-fade-up group rounded-xl border border-transparent px-2 py-1.5 transition-colors hover:border-zinc-800 hover:bg-zinc-900/60 ${player.eliminated ? "opacity-60" : ""}`}>
      {editing ? (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Input
              autoFocus
              value={value}
              maxLength={30}
              aria-invalid={!!error}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") save();
                if (e.key === "Escape") cancel();
              }}
              className="h-9"
            />
            <Button size="icon-sm" variant="violet" onClick={save} aria-label="Enregistrer">
              <Check />
            </Button>
            <Button size="icon-sm" variant="ghost" onClick={cancel} aria-label="Annuler">
              <X />
            </Button>
          </div>
          {error && <p className="pl-1 text-xs text-red-400">{error}</p>}
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-zinc-800 font-mono text-xs text-zinc-400">
            {index + 1}
          </span>
          <span className={`min-w-0 flex-1 truncate font-medium text-zinc-100 ${player.eliminated ? "line-through" : ""}`}>{player.name}</span>
          {player.eliminated && <Badge variant="red">Éliminé</Badge>}
          {roleName && (
            <Badge variant="violet" className="hidden sm:inline-flex">
              {roleName}
            </Badge>
          )}
          <div className="flex items-center gap-0.5 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={() => {
                actions.toggleEliminated(player.id);
                toast(player.eliminated ? `${player.name} est de retour.` : `${player.name} est éliminé.`);
              }}
              aria-label={player.eliminated ? `Réactiver ${player.name}` : `Désactiver ${player.name}`}
              title={player.eliminated ? "Réactiver" : "Éliminer / désactiver"}
            >
              {player.eliminated ? <UserCheck /> : <Skull />}
            </Button>
            <Button size="icon-sm" variant="ghost" onClick={() => setEditing(true)} aria-label={`Modifier ${player.name}`}>
              <Pencil />
            </Button>
            <ConfirmDialog
              title={`Supprimer ${player.name} ?`}
              description="Le joueur et son éventuelle affectation de rôle seront supprimés."
              onConfirm={() => {
                actions.removePlayer(player.id);
                toast(`${player.name} a été retiré.`);
              }}
              trigger={
                <Button size="icon-sm" variant="ghost" className="hover:text-red-400" aria-label={`Supprimer ${player.name}`}>
                  <Trash2 />
                </Button>
              }
            />
          </div>
        </div>
      )}
    </li>
  );
}

export function PlayerSection() {
  const { state } = useGame();
  const { players, roles, assignments } = state;
  const roleName = (pid) => roles.find((r) => r.id === assignments[pid])?.name;

  return (
    <Card className="animate-fade-up">
      <CardHeader className="flex-row items-start justify-between gap-3">
        <div className="space-y-1">
          <CardTitle>Joueurs</CardTitle>
          <CardDescription>Les villageois autour de la table.</CardDescription>
        </div>
        <Badge variant="red" className="mt-1 text-sm">
          <Users /> {players.length}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <AddPlayerForm />
        {players.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Aucun joueur"
            description="Ajoutez les participants un par un. Les noms en double sont refusés."
          />
        ) : (
          <ul className="-mx-2 max-h-[28rem] space-y-0.5 overflow-y-auto">
            {players.map((p, i) => (
              <PlayerRow key={p.id} player={p} index={i} roleName={roleName(p.id)} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
