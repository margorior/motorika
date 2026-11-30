// Helfer zum Auslesen von URL-Parametern (Vorbelegung der Formulare im Browser).

type Params = { get(name: string): string | null };

export function spString(sp: Params, key: string, max = 400): string {
  return (sp.get(key) ?? "").slice(0, max);
}

export function spInt(sp: Params, key: string, min: number, max: number, fallback: number): number {
  const n = Number.parseInt(spString(sp, key, 10), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function spIntOrNull(sp: Params, key: string, min: number, max: number): number | null {
  const n = Number.parseInt(spString(sp, key, 10), 10);
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, n));
}

export function spFlag(sp: Params, key: string): boolean {
  return spString(sp, key, 5) === "1";
}
