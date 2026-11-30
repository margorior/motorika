import type { LucideIcon } from "lucide-react";
import {
  Apple,
  Balloon,
  Bike,
  Bird,
  Bug,
  Bus,
  Cake,
  Car,
  Carrot,
  Castle,
  Cat,
  Cherry,
  Cloud,
  Crown,
  Dog,
  Egg,
  Feather,
  Fish,
  Flower2,
  Footprints,
  Gift,
  Heart,
  House,
  Leaf,
  Moon,
  Mountain,
  Music,
  Panda,
  Puzzle,
  Rabbit,
  Rainbow,
  Rocket,
  Ship,
  Shell,
  Snail,
  Snowflake,
  Squirrel,
  Star,
  Sun,
  Tent,
  TreeDeciduous,
  Turtle,
  Umbrella,
  Volleyball,
  Worm,
} from "lucide-react";
import type { MotifKey } from "@/lib/motifs";

const ICONS: Record<Exclude<MotifKey, "dino">, LucideIcon> = {
  fish: Fish,
  bird: Bird,
  rabbit: Rabbit,
  turtle: Turtle,
  snail: Snail,
  bug: Bug,
  cat: Cat,
  dog: Dog,
  squirrel: Squirrel,
  panda: Panda,
  worm: Worm,
  flower: Flower2,
  tree: TreeDeciduous,
  leaf: Leaf,
  sun: Sun,
  moon: Moon,
  star: Star,
  cloud: Cloud,
  rainbow: Rainbow,
  snowflake: Snowflake,
  umbrella: Umbrella,
  mountain: Mountain,
  rocket: Rocket,
  car: Car,
  bus: Bus,
  ship: Ship,
  bike: Bike,
  apple: Apple,
  carrot: Carrot,
  cherry: Cherry,
  cake: Cake,
  gift: Gift,
  balloon: Balloon,
  heart: Heart,
  crown: Crown,
  music: Music,
  ball: Volleyball,
  house: House,
  castle: Castle,
  tent: Tent,
  footprints: Footprints,
  feather: Feather,
  shell: Shell,
  egg: Egg,
  puzzle: Puzzle,
};

type MotifProps = {
  name: MotifKey;
  /** Position und Größe in den Einheiten des umgebenden SVG (z. B. mm). */
  x?: number;
  y?: number;
  size: number;
  color?: string;
  /** Strichstärke relativ zum 24er-Raster der Icons. */
  strokeWidth?: number;
  /** Optionale Füllfarbe (z. B. helles Gelb im Farbmodus). */
  fill?: string;
};

/**
 * Zeichnet ein Motiv als verschachteltes <svg>. Funktioniert innerhalb eines
 * umgebenden SVG (Arbeitsblatt, Material) und auch frei im HTML.
 */
export function Motif({
  name,
  x = 0,
  y = 0,
  size,
  color = "#14201E",
  strokeWidth = 1.6,
  fill = "none",
}: MotifProps) {
  if (name === "dino") {
    return (
      <svg
        x={x}
        y={y}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={fill}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M2 17c2-.5 3-4 7-4.5l6-1V6.5C15 5 16 4 17.5 4S20 5 20 6s-1 1.5-2.5 1.5H17v5c0 1.5 0 3.5 0 6.5h-1.5v-3H9v3H7.5v-3C5.5 16.5 4 17 2 17Z" />
        <path d="M18 5.6h.01" />
      </svg>
    );
  }
  const Icon = ICONS[name] ?? Star;
  return (
    <Icon
      x={x}
      y={y}
      width={size}
      height={size}
      color={color}
      fill={fill}
      strokeWidth={strokeWidth}
      aria-hidden
    />
  );
}
