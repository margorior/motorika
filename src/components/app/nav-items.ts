import {
  ClipboardList,
  Dices,
  FileText,
  History,
  LayoutDashboard,
  PenLine,
  ShieldCheck,
  Stethoscope,
  Target,
  type LucideIcon,
} from "lucide-react";
import { t } from "@/lib/i18n";

const N = t.app.nav;

export type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };

export const TOOL_ITEMS: NavItem[] = [
  { href: "/app", label: N.dashboard, icon: LayoutDashboard, exact: true },
  { href: "/app/stunde", label: N.stunde, icon: ClipboardList },
  { href: "/app/arbeitsblatt", label: N.arbeitsblatt, icon: PenLine },
  { href: "/app/material", label: N.material, icon: Dices },
  { href: "/app/foerderziele", label: N.foerderziele, icon: Target },
  { href: "/app/diagnosen", label: N.diagnosen, icon: Stethoscope },
  { href: "/app/dokumentation", label: N.dokumentation, icon: FileText },
];

export const ACCOUNT_ITEMS: NavItem[] = [
  { href: "/app/verlauf", label: N.verlauf, icon: History },
  { href: "/app/datenschutz", label: N.datenschutz, icon: ShieldCheck },
];
