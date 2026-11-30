// Hilfsfunktionen für Text (ohne Abhängigkeiten, auch in Node-Skripten nutzbar).

/** Kleinschreibung, ohne Akzente/Umlaute-Punkte, ß→ss, einheitliche Apostrophe. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’‘`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/** Ersetzt {platzhalter} in Vorlagen. */
export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (m, key: string) => (key in values ? values[key] : m));
}

/** Altersband-ID (z. B. "5-6") zu einem Alter. */
export function ageBandId(age: number, bands: { id: string; min: number; max: number }[]): string {
  const band = bands.find((b) => age >= b.min && age <= b.max);
  if (band) return band.id;
  return age < bands[0].min ? bands[0].id : bands[bands.length - 1].id;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

/** Erster Buchstabe groß (für Satzanfänge aus Vorlagen). */
export function capitalize(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}
