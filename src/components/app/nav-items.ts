import { History, LibraryBig, ShieldCheck, Shapes, UsersRound, type LucideIcon } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";

// Navigation des Profi-Bereichs. `path` ohne Sprachpräfix, Bezeichnung aus t.app.nav.
// Drei Ziele: Kinder (Liste + Kinderseite), Bibliothek, freie Werkzeuge (ohne Profil).
type NavKey = keyof Dictionary["app"]["nav"];

export type NavItem = {
  path: string;
  key: NavKey;
  icon: LucideIcon;
  /** nur der Pfad selbst (keine Unterseiten) */
  exact?: boolean;
  /** weitere Pfade, die zu diesem Punkt gehören */
  match?: string[];
};

/** Seiten der freien Werkzeuge (gemeinsame Reiterleiste, siehe ToolTabs). */
export const FREE_TOOL_PATHS = ["/app/arbeitsblatt", "/app/material", "/app/dokumentation", "/app/suche"] as const;

export const TOOL_ITEMS: NavItem[] = [
  { path: "/app", key: "kinder", icon: UsersRound, exact: true, match: ["/app/profil"] },
  { path: "/app/bibliothek", key: "bibliothek", icon: LibraryBig },
  { path: FREE_TOOL_PATHS[0], key: "werkzeuge", icon: Shapes, match: FREE_TOOL_PATHS.slice(1) },
];

export const ACCOUNT_ITEMS: NavItem[] = [
  { path: "/app/verlauf", key: "verlauf", icon: History },
  { path: "/app/datenschutz", key: "datenschutz", icon: ShieldCheck },
];
