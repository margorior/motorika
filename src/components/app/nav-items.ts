import {
  Dices,
  FileText,
  History,
  LayoutDashboard,
  LibraryBig,
  PenLine,
  Search,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { Dictionary } from "@/lib/i18n";

// Navigation des Profi-Bereichs. `path` ohne Sprachpräfix, Bezeichnung aus t.app.nav.
type NavKey = keyof Dictionary["app"]["nav"];

export type NavItem = { path: string; key: NavKey; icon: LucideIcon; exact?: boolean };

export const TOOL_ITEMS: NavItem[] = [
  { path: "/app", key: "dashboard", icon: LayoutDashboard, exact: true },
  { path: "/app/profil", key: "profil", icon: UserRound },
  { path: "/app/arbeitsblatt", key: "arbeitsblatt", icon: PenLine },
  { path: "/app/material", key: "material", icon: Dices },
  { path: "/app/bibliothek", key: "bibliothek", icon: LibraryBig },
  { path: "/app/suche", key: "suche", icon: Search },
  { path: "/app/dokumentation", key: "dokumentation", icon: FileText },
];

export const ACCOUNT_ITEMS: NavItem[] = [
  { path: "/app/verlauf", key: "verlauf", icon: History },
  { path: "/app/datenschutz", key: "datenschutz", icon: ShieldCheck },
];
