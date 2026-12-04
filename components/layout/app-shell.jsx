"use client";

import { MoonStar } from "lucide-react";
import { useGame } from "@/context/game-context";
import { AppBar, BottomNav } from "./app-bar";
import { TimerEngine } from "@/components/timer/timer-engine";

export function AppShell({ children }) {
  const { hydrated } = useGame();

  return (
    <div className="flex min-h-dvh flex-col">
      <AppBar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-4 pb-28 sm:px-6 md:pt-8 md:pb-12">
        {hydrated ? (
          children
        ) : (
          <div className="flex h-[60vh] flex-col items-center justify-center gap-3 text-zinc-500">
            <MoonStar className="size-8 animate-pulse text-violet-400" />
            <p className="text-sm">Chargement de la partie…</p>
          </div>
        )}
      </main>
      <BottomNav />
      {hydrated && <TimerEngine />}
    </div>
  );
}
