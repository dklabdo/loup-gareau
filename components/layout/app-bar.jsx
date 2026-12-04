"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Timer } from "lucide-react";
import { cn, formatTime } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";
import { ResetMenu } from "./reset-menu";
import { useGame } from "@/context/game-context";
import { useTimerClock } from "@/hooks/use-timer";

function RunningTimerPill() {
  const { state, hydrated } = useGame();
  const remaining = useTimerClock();
  const pathname = usePathname();
  if (!hydrated || state.timer.status !== "running" || pathname === "/chronometre") return null;
  const low = remaining <= 10000;
  return (
    <Link
      href="/chronometre"
      className={cn(
        "animate-fade-in flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-sm tabular-nums",
        low ? "animate-pulse-red border-red-600/60 bg-red-950/60 text-red-300" : "border-violet-700/50 bg-violet-950/50 text-violet-200"
      )}
    >
      <Timer className="size-3.5" />
      {formatTime(remaining)}
    </Link>
  );
}

export function AppBar() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/70 bg-zinc-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-4 sm:px-6 md:h-16">
        <Link href="/joueurs" className="group flex items-center gap-2.5">
          <span className="relative flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-red-800 to-violet-900 ring-1 ring-red-500/30">
            <Moon className="size-4 text-red-100 transition-transform duration-500 group-hover:-rotate-12" />
          </span>
          <span className="font-display text-base font-bold tracking-wider text-zinc-100 sm:text-lg">
            Loup<span className="text-red-500">-</span>Garou
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "relative flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                  active ? "bg-zinc-800/80 text-white" : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                )}
              >
                <Icon className={cn("size-4", active && "text-red-400")} />
                {label}
                {active && <span className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-red-500" />}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <RunningTimerPill />
          <ResetMenu />
        </div>
      </div>
    </header>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-800/80 bg-zinc-950/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
      <div className="grid grid-cols-4">
        {NAV_ITEMS.map(({ href, short, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                active ? "text-white" : "text-zinc-500 active:text-zinc-300"
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-12 items-center justify-center rounded-full transition-all duration-300",
                  active && "bg-red-900/50 ring-1 ring-red-700/50"
                )}
              >
                <Icon className={cn("size-[18px]", active && "text-red-300")} />
              </span>
              {short}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
