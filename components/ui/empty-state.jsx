import { cn } from "@/lib/utils";

function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-zinc-800 px-6 py-10 text-center",
        className
      )}
    >
      {Icon && (
        <div className="flex size-14 items-center justify-center rounded-full bg-zinc-900 ring-1 ring-zinc-800">
          <Icon className="size-6 text-zinc-500" />
        </div>
      )}
      <div className="space-y-1">
        <p className="font-display text-base font-semibold text-zinc-200">{title}</p>
        {description && <p className="mx-auto max-w-xs text-sm text-zinc-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export { EmptyState };
