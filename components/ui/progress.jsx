import { cn } from "@/lib/utils";

function Progress({ value = 0, className, indicatorClassName }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(v)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("relative h-2 w-full overflow-hidden rounded-full bg-zinc-800", className)}
    >
      <div
        className={cn(
          "h-full rounded-full bg-gradient-to-r from-red-700 via-red-600 to-violet-600 transition-[width] duration-500 ease-out",
          indicatorClassName
        )}
        style={{ width: `${v}%` }}
      />
    </div>
  );
}

export { Progress };
