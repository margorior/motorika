import { Brain, Footprints, Hand, Leaf, PersonStanding } from "lucide-react";
import type { Category } from "@/lib/taxonomy";
import { cn } from "@/lib/cn";

const ICONS = {
  bewegungsspiele: Footprints,
  feinmotorik: Hand,
  grobmotorik: PersonStanding,
  konzentration: Brain,
  entspannung: Leaf,
} as const;

export function CategoryIcon({ category, className }: { category: Category; className?: string }) {
  const Icon = ICONS[category] ?? Footprints;
  return <Icon aria-hidden className={cn("size-5", className)} />;
}
