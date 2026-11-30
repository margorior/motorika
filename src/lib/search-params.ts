// Kleine Helfer zum Auslesen von searchParams (Vorbelegung der Formulare).

export type SP = Record<string, string | string[] | undefined>;

export function spString(sp: SP, key: string, max = 400): string {
  const v = sp[key];
  const s = Array.isArray(v) ? v[0] : v;
  return (s ?? "").slice(0, max);
}

export function spInt(sp: SP, key: string, min: number, max: number, fallback: number): number {
  const n = Number.parseInt(spString(sp, key, 10), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function spIntOrNull(sp: SP, key: string, min: number, max: number): number | null {
  const n = Number.parseInt(spString(sp, key, 10), 10);
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, n));
}

export function spFlag(sp: SP, key: string): boolean {
  return spString(sp, key, 5) === "1";
}
