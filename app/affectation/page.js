"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eraser, MoonStar, Shuffle, Users, UserX } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { AssignmentRow } from "@/components/assignment/assignment-row";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-button";
import { useGame } from "@/context/game-context";
import { useToast } from "@/context/toast-context";
import { countAssigned, totalRoleCards } from "@/lib/game-logic";
import { getRoleIcon, getRoleTone } from "@/lib/role-visuals";
import { cn } from "@/lib/utils";

export default function AffectationPage() {
  const { state, actions } = useGame();
  const toast = useToast();
  const router = useRouter();
  const { players, roles, assignments, distributionValidated } = state;

  if (players.length === 0) {
    return (
      <>
        <PageHeader eyebrow="Distribution" title="Affectation des rôles" />
        <EmptyState
          icon={Users}
          title="Aucun joueur à affecter"
          description="Commencez par ajouter les joueurs et choisir les rôles."
          action={
            <Button asChild variant="secondary">
              <Link href="/joueurs">Aller à Joueurs & Rôles</Link>
            </Button>
          }
        />
      </>
    );
  }

  const used = countAssigned(assignments);
  const assignedCount = players.filter((p) => assignments[p.id]).length;
  const unassigned = players.filter((p) => !assignments[p.id]);
  const percent = (assignedCount / players.length) * 100;
  const complete = assignedCount === players.length;
  const cardsLeft = totalRoleCards(roles) - Object.keys(assignments).length;
  const rolesInUse = roles.filter((r) => used[r.id]);

  const validate = () => {
    const res = actions.validateDistribution();
    if (!res.ok) return toast(res.error, "error");
    toast("Distribution validée. Que la nuit commence !");
    router.push("/deroulement");
  };

  return (
    <>
      <PageHeader
        eyebrow="Distribution"
        title="Affectation des rôles"
        description="Associez chaque joueur à une carte, puis validez la distribution."
      />

      {/* Progression */}
      <Card className="animate-fade-up mb-5">
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex-1 space-y-2">
            <div className="flex items-baseline justify-between">
              <p className="text-sm text-zinc-400">Progression</p>
              <p className="font-display text-xl font-bold text-zinc-100">
                {assignedCount}
                <span className="text-zinc-500">/{players.length}</span>
                <span className="ml-1.5 font-sans text-sm font-normal text-zinc-500">joueurs</span>
              </p>
            </div>
            <Progress value={percent} indicatorClassName={complete ? "from-emerald-600 to-emerald-500" : undefined} />
            <p className="text-xs text-zinc-500">
              {cardsLeft >= 0 ? `${cardsLeft} carte(s) encore disponible(s)` : ""}
              {distributionValidated && (
                <span className="ml-2 inline-flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="size-3" /> Distribution validée
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                if (cardsLeft <= 0) return toast("Plus aucune carte disponible.", "error");
                actions.randomAssign();
                toast("Rôles restants distribués au hasard.");
              }}
              disabled={complete}
            >
              <Shuffle /> Aléatoire
            </Button>
            <ConfirmDialog
              title="Retirer toutes les affectations ?"
              description="Tous les joueurs se retrouveront sans rôle."
              confirmLabel="Tout retirer"
              onConfirm={() => {
                actions.clearAssignments();
                toast("Affectations retirées.", "info");
              }}
              trigger={
                <Button variant="ghost" disabled={assignedCount === 0}>
                  <Eraser /> Vider
                </Button>
              }
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_18rem]">
        <ul className="space-y-2">
          {players.map((p) => (
            <AssignmentRow key={p.id} player={p} roles={roles} used={used} />
          ))}
        </ul>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Rôles attribués</CardTitle>
            </CardHeader>
            <CardContent>
              {rolesInUse.length === 0 ? (
                <p className="text-sm text-zinc-500">Aucun rôle attribué pour l'instant.</p>
              ) : (
                <ul className="space-y-1.5">
                  {rolesInUse.map((r) => {
                    const Icon = getRoleIcon(r.key);
                    const full = used[r.id] >= r.count;
                    return (
                      <li key={r.id} className="flex items-center gap-2 text-sm">
                        <span className={cn("flex size-6 items-center justify-center rounded-md border", getRoleTone(r))}>
                          <Icon className="size-3" />
                        </span>
                        <span className="flex-1 truncate text-zinc-200">{r.name}</span>
                        <Badge variant={full ? "green" : "default"} className="font-mono">
                          {used[r.id]}/{r.count}
                        </Badge>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                Sans rôle <Badge variant={unassigned.length ? "amber" : "green"}>{unassigned.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {unassigned.length === 0 ? (
                <p className="flex items-center gap-2 text-sm text-emerald-400">
                  <CheckCircle2 className="size-4" /> Tous les joueurs ont un rôle.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {unassigned.map((p) => (
                    <Badge key={p.id}>
                      <UserX /> {p.name}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {distributionValidated ? (
            <Button asChild size="lg" variant="violet" className="w-full">
              <Link href="/deroulement">
                <MoonStar /> Continuer la partie
              </Link>
            </Button>
          ) : (
            <Button size="lg" className="w-full" disabled={!complete} onClick={validate}>
              <MoonStar /> Valider la distribution
            </Button>
          )}
          {!complete && (
            <p className="text-center text-xs text-zinc-500">Tous les joueurs doivent avoir un rôle.</p>
          )}
        </aside>
      </div>
    </>
  );
}
