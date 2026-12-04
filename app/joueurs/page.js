"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { PlayerSection } from "@/components/players/player-section";
import { RoleSection } from "@/components/roles/role-section";
import { Button } from "@/components/ui/button";
import { useGame } from "@/context/game-context";

export default function JoueursPage() {
  const { state } = useGame();
  return (
    <>
      <PageHeader
        eyebrow="Préparation"
        title="Joueurs & Rôles"
        description="Constituez le village et choisissez les cartes en jeu."
        actions={
          state.players.length > 0 && (
            <Button asChild variant="secondary">
              <Link href="/affectation">
                Affectation <ArrowRight />
              </Link>
            </Button>
          )
        }
      />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <PlayerSection />
        <RoleSection />
      </div>
    </>
  );
}
