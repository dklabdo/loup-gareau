import { cn } from "@/lib/utils";

function Input({ className, type = "text", ...props }) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-xl border border-zinc-700/80 bg-zinc-950/60 px-3.5 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors focus:border-violet-500/70 focus:ring-2 focus:ring-violet-500/20 aria-invalid:border-red-500/70 aria-invalid:ring-red-500/20",
        className
      )}
      {...props}
    />
  );
}

function Textarea({ className, ...props }) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-20 w-full rounded-xl border border-zinc-700/80 bg-zinc-950/60 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors focus:border-violet-500/70 focus:ring-2 focus:ring-violet-500/20",
        className
      )}
      {...props}
    />
  );
}

function Label({ className, ...props }) {
  return <label className={cn("text-xs font-medium uppercase tracking-wider text-zinc-400", className)} {...props} />;
}

export { Input, Textarea, Label };
