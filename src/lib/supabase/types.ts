// Handgeschriebene Zeilentypen passend zu supabase/migrations/0001_init.sql.
// (Alternativ: `supabase gen types typescript` nach Einrichtung des Projekts.)

export type Profession = "psychomotorik" | "ergotherapie" | "andere";
export type Plan = "free" | "pro";

export type Profile = {
  id: string;
  display_name: string | null;
  profession: Profession;
  locale: string;
  plan: Plan;
  retention_days: 30 | 90 | 365;
  created_at: string;
  updated_at: string;
};

export const GENERATION_KINDS = [
  "stunde",
  "arbeitsblatt",
  "material",
  "foerderziel",
  "diagnose",
  "bericht",
  "frei",
] as const;
export type GenerationKind = (typeof GENERATION_KINDS)[number];

export type GenerationRow = {
  id: string;
  user_id: string;
  kind: GenerationKind;
  title: string;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  is_template: boolean;
  created_at: string;
  expires_at: string | null;
};

export type ConsentEvent = {
  id: string;
  user_id: string;
  kind: string;
  version: string;
  created_at: string;
};

export function isGenerationKind(v: unknown): v is GenerationKind {
  return typeof v === "string" && (GENERATION_KINDS as readonly string[]).includes(v);
}
