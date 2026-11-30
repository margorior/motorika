import { EMPTY_PROFILE, TRAITS, type ChildProfile } from "@/lib/engine";
import { cleanPlan } from "@/lib/parent-plan";
import { isValidKuerzel, maskText } from "@/lib/privacy/pii";
import { getSupabase } from "@/lib/supabase/client";

// Gespeicherte Kinderprofile (pseudonymisiert: nur Kürzel, kein Name).
// Mit Supabase: Tabelle child_profiles (RLS: nur eigene Zeilen).
// Demo-Modus: nur im localStorage dieses Browsers.

export type SavedProfile = {
  id: string;
  pseudonym: string;
  profile: ChildProfile;
  /** zuletzt vorgeschlagene Übungen (werden beim nächsten Mal seltener vorgeschlagen) */
  recentExercises: string[];
  createdAt: string;
  updatedAt: string;
};

export type ProfileResult<T> = { ok: true; data: T } | { ok: false; error: "invalid" | "auth" | "db" };

const LS_KEY = "motorika-child-profiles";
const MAX_RECENT = 30;
const MAX_PROFILES = 200;

type Row = {
  id: string;
  pseudonym: string;
  data: unknown;
  recent_exercises: string[] | null;
  created_at: string;
  updated_at: string;
};

/** Profil aus gespeicherten Daten tolerant wiederherstellen (fehlende Felder = Standard). */
export function normalizeProfile(data: unknown): ChildProfile {
  const d = (data && typeof data === "object" ? data : {}) as Partial<ChildProfile>;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const strArr = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  const num = (v: unknown, min: number, max: number, fb: number) =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fb;
  const homePlan = Array.isArray(d.homePlan) ? cleanPlan(strArr(d.homePlan)) : [];
  return {
    version: 1,
    kuerzel: str(d.kuerzel).slice(0, 8),
    ageYears: num(d.ageYears, 3, 12, EMPTY_PROFILE.ageYears),
    ageMonths: d.ageMonths === null || d.ageMonths === undefined ? null : num(d.ageMonths, 0, 11, 0),
    schoolLevel: (["c1", "c2", "c3", "c4", "sek"] as const).find((s) => s === d.schoolLevel) ?? null,
    problems: strArr(d.problems).slice(0, 12),
    mainProblem: typeof d.mainProblem === "string" ? d.mainProblem : null,
    goals: (Array.isArray(d.goals) ? d.goals : [])
      .filter((g): g is ChildProfile["goals"][number] => Boolean(g && typeof g.domain === "string"))
      .map((g) => ({
        domain: g.domain,
        level: (["deutlich_unter", "etwas_unter", "altersgemaess"] as const).find((l) => l === g.level) ?? "etwas_unter",
      }))
      .slice(0, 3),
    traits: strArr(d.traits).filter((t): t is ChildProfile["traits"][number] => (TRAITS as readonly string[]).includes(t)),
    themeId: typeof d.themeId === "string" ? d.themeId : null,
    duration: num(d.duration, 20, 90, EMPTY_PROFILE.duration),
    setting: d.setting === "gruppe" || d.setting === "partner" ? d.setting : "einzel",
    groupSize: num(d.groupSize, 1, 15, EMPTY_PROFILE.groupSize),
    place: (["turnhalle", "klassenzimmer", "zuhause", "draussen"] as const).find((p) => p === d.place) ?? "turnhalle",
    materials: strArr(d.materials).slice(0, 100),
    onlyNoMaterial: d.onlyNoMaterial === true,
    homePlan: homePlan.length ? homePlan : null,
  };
}

function fromRow(r: Row): SavedProfile {
  return {
    id: r.id,
    pseudonym: r.pseudonym,
    profile: normalizeProfile(r.data),
    recentExercises: r.recent_exercises ?? [],
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

// --- localStorage (Demo) ---

function readLocal(): SavedProfile[] {
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    const list = raw ? (JSON.parse(raw) as SavedProfile[]) : [];
    return Array.isArray(list) ? list.map((p) => ({ ...p, profile: normalizeProfile(p.profile) })) : [];
  } catch {
    return [];
  }
}

function writeLocal(list: SavedProfile[]): boolean {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(list.slice(0, MAX_PROFILES)));
    return true;
  } catch {
    return false;
  }
}

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}

/** Kürzel prüfen: nur Initialen (z. B. „K.M.“), kein Name. */
export function isValidPseudonym(value: string): boolean {
  return isValidKuerzel(value.trim().toUpperCase());
}

/** Wird ein Profil im Browser (Demo) statt in der Datenbank gespeichert? */
export function profilesAreLocal(): boolean {
  return getSupabase() === null;
}

export async function listProfiles(): Promise<ProfileResult<SavedProfile[]>> {
  const supabase = getSupabase();
  if (!supabase) return { ok: true, data: readLocal().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) };
  const { data, error } = await supabase
    .from("child_profiles")
    .select("id, pseudonym, data, recent_exercises, created_at, updated_at")
    .order("updated_at", { ascending: false })
    .limit(MAX_PROFILES);
  if (error) return { ok: false, error: "db" };
  return { ok: true, data: ((data ?? []) as Row[]).map(fromRow) };
}

export async function getProfile(id: string): Promise<SavedProfile | null> {
  if (!id || id.length > 64) return null;
  const supabase = getSupabase();
  if (!supabase) return readLocal().find((p) => p.id === id) ?? null;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await supabase
    .from("child_profiles")
    .select("id, pseudonym, data, recent_exercises, created_at, updated_at")
    .eq("id", id)
    .maybeSingle<Row>();
  return data ? fromRow(data) : null;
}

/** Speichert (neu oder aktualisiert) ein Profil. Das Kürzel muss gültig sein. */
export async function saveProfile(profile: ChildProfile, id?: string | null): Promise<ProfileResult<SavedProfile>> {
  const pseudonym = profile.kuerzel.trim().toUpperCase();
  if (!isValidPseudonym(pseudonym)) return { ok: false, error: "invalid" };
  const clean = normalizeProfile({ ...profile, kuerzel: maskText(pseudonym).text });
  const now = new Date().toISOString();
  const supabase = getSupabase();

  if (!supabase) {
    const list = readLocal();
    const existing = id ? list.find((p) => p.id === id) : undefined;
    const saved: SavedProfile = {
      id: existing?.id ?? newId(),
      pseudonym,
      profile: clean,
      recentExercises: existing?.recentExercises ?? [],
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    const ok = writeLocal([saved, ...list.filter((p) => p.id !== saved.id)]);
    return ok ? { ok: true, data: saved } : { ok: false, error: "db" };
  }

  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) return { ok: false, error: "auth" };
  const row = { pseudonym, data: clean, updated_at: now };
  const query = id
    ? supabase.from("child_profiles").update(row).eq("id", id)
    : supabase.from("child_profiles").insert({ ...row, user_id: userId });
  const { data, error } = await query.select("id, pseudonym, data, recent_exercises, created_at, updated_at").single<Row>();
  if (error || !data) return { ok: false, error: "db" };
  return { ok: true, data: fromRow(data) };
}

export async function deleteProfile(id: string): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return writeLocal(readLocal().filter((p) => p.id !== id));
  const { error } = await supabase.from("child_profiles").delete().eq("id", id);
  return !error;
}

/** Merkt sich vorgeschlagene Übungen, damit sie beim nächsten Mal seltener kommen. */
export async function rememberExercises(id: string, exerciseIds: string[]): Promise<void> {
  const current = await getProfile(id);
  if (!current) return;
  const recent = [...new Set([...exerciseIds, ...current.recentExercises])].slice(0, MAX_RECENT);
  const now = new Date().toISOString();
  const supabase = getSupabase();
  if (!supabase) {
    const list = readLocal();
    writeLocal(list.map((p) => (p.id === id ? { ...p, recentExercises: recent, updatedAt: now } : p)));
    return;
  }
  await supabase.from("child_profiles").update({ recent_exercises: recent, updated_at: now }).eq("id", id);
}
