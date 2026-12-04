export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="animate-fade-up mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-400/80">{eyebrow}</p>}
        <h1 className="font-display text-2xl font-bold tracking-wide text-zinc-50 sm:text-3xl">{title}</h1>
        {description && <p className="max-w-xl text-sm text-zinc-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
