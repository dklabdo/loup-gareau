import {
  Shield,
  Eye,
  PawPrint,
  Orbit,
  Crosshair,
  Bird,
  Scale,
  Sun,
  Package,
  Hourglass,
  Sparkles,
  Siren,
  VenetianMask,
} from "lucide-react";

const ICONS = {
  salvateur: Shield,
  chouafa: Eye,
  loups: PawPrint,
  "loup-noir": PawPrint,
  "loup-bleu": PawPrint,
  "loup-rouge": PawPrint,
  "loup-simple": PawPrint,
  alien: Orbit,
  chasseur: Crosshair,
  corbeau: Bird,
  juge: Scale,
  sahara: Sun,
  livreur: Package,
  ancien: Hourglass,
  "petite-fille": Sparkles,
  commissaire: Siren,
};

export function getRoleIcon(key) {
  return ICONS[key] || VenetianMask;
}

/** Couleur d'accent pour chaque rôle (classes Tailwind). */
export function getRoleTone(role) {
  const key = role?.key;
  if (key === "loup-noir") return "text-zinc-200 bg-zinc-700/40 border-zinc-500/40";
  if (key === "loup-bleu") return "text-sky-300 bg-sky-500/10 border-sky-500/30";
  if (key === "loup-rouge") return "text-red-300 bg-red-500/10 border-red-500/30";
  if (role?.team === "loup" || key === "loups" || key === "loup-simple")
    return "text-red-300 bg-red-900/20 border-red-800/40";
  if (role?.team === "special") return "text-violet-300 bg-violet-500/10 border-violet-500/30";
  return "text-amber-200/90 bg-amber-500/5 border-amber-500/20";
}
