import { cn } from "@/lib/utils";

export function NightProgress({ steps, current, onSelect }) {
  const total = steps.length;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {steps.map((s, i) => (
          <button
            key={s.key}
            onClick={() => onSelect(i)}
            title={s.name}
            aria-label={`Aller à ${s.name}`}
            className={cn(
              "h-1.5 rounded-full transition-all duration-500",
              i === current ? "w-8 bg-red-500" : i < current ? "w-3 bg-violet-500/70" : "w-3 bg-zinc-700 hover:bg-zinc-500"
            )}
          />
        ))}
        <span
          className={cn(
            "h-1.5 w-3 rounded-full transition-all duration-500",
            current >= total ? "w-8 bg-amber-400" : "bg-zinc-800"
          )}
        />
      </div>
      <p className="font-mono text-xs text-zinc-500">
        {current < total ? `Étape ${current + 1} / ${total}` : "Fin de la nuit"}
      </p>
    </div>
  );
}
