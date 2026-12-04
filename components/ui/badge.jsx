import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap [&_svg]:size-3",
  {
    variants: {
      variant: {
        default: "border-zinc-700 bg-zinc-800/80 text-zinc-300",
        red: "border-red-800/60 bg-red-950/50 text-red-300",
        violet: "border-violet-700/50 bg-violet-950/50 text-violet-300",
        green: "border-emerald-700/50 bg-emerald-950/40 text-emerald-300",
        amber: "border-amber-700/50 bg-amber-950/40 text-amber-300",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
