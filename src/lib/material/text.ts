import type { WorksheetFont } from "@/lib/worksheets/types";

// Hilfsfunktionen für Text in SVG-Drucklayouts (Einheiten: mm).
// Rein deterministisch – läuft auf Server und Client.

/** Rundet auf 2 Nachkommastellen (saubere SVG-Koordinaten). */
export function r(n: number): number {
  return Math.round(n * 100) / 100;
}

/** CSS-Schriftfamilie zur Arbeitsblatt-/Material-Schriftoption. */
export function fontFamilyFor(font: WorksheetFont): string {
  switch (font) {
    case "druck":
      return "var(--font-druck)";
    case "grundschrift":
      return "var(--font-grundschrift)";
    default:
      return "var(--font-andika)";
  }
}

/**
 * Geschätzte Anzahl Zeichen pro Zeile für eine Breite (mm) und Schriftgröße (mm).
 * Faktor ≈ mittlere Zeichenbreite relativ zur Schriftgröße (Andika/Lexend eher breit).
 */
export function charsFor(widthMm: number, fontSize: number, factor = 0.56): number {
  return Math.max(4, Math.floor(widthMm / (fontSize * factor)));
}

function splitLongWord(word: string, maxChars: number): string[] {
  if (word.length <= maxChars) return [word];
  // Zuerst an vorhandenen Bindestrichen trennen
  if (word.includes("-")) {
    const parts = word.split("-");
    const out: string[] = [];
    let current = "";
    parts.forEach((p, i) => {
      const piece = i < parts.length - 1 ? `${p}-` : p;
      if ((current + piece).length <= maxChars) {
        current += piece;
      } else {
        if (current) out.push(current);
        current = piece;
      }
    });
    if (current) out.push(current);
    if (out.every((p) => p.length <= maxChars)) return out;
  }
  const out: string[] = [];
  let rest = word;
  while (rest.length > maxChars) {
    out.push(`${rest.slice(0, maxChars - 1)}-`);
    rest = rest.slice(maxChars - 1);
  }
  if (rest) out.push(rest);
  return out;
}

/** Bricht Text gierig in Zeilen mit höchstens `maxChars` Zeichen um. */
export function wrapText(text: string, maxChars: number): string[] {
  const max = Math.max(4, Math.floor(maxChars));
  const words = (text ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .flatMap((w) => splitLongWord(w, max));
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    if (!line) {
      line = w;
    } else if (line.length + 1 + w.length <= max) {
      line = `${line} ${w}`;
    } else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Kürzt einen einzeiligen Text mit Auslassungszeichen. */
export function truncate(text: string, maxChars: number): string {
  const s = (text ?? "").replace(/\s+/g, " ").trim();
  if (s.length <= maxChars) return s;
  return `${s.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`;
}

/**
 * Umbrechen und auf `maxLines` Zeilen begrenzen; die letzte Zeile endet mit
 * „…“, wenn Text abgeschnitten wurde.
 */
export function fitText(text: string, maxChars: number, maxLines: number): string[] {
  const lines = wrapText(text, maxChars);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, Math.max(1, maxLines));
  const last = kept[kept.length - 1];
  kept[kept.length - 1] =
    last.length + 1 <= maxChars ? `${last}…` : truncate(`${last}…`, maxChars);
  return kept;
}

/**
 * Wählt die größte Schriftgröße (zwischen min und max), bei der der Text in
 * höchstens `maxLines` Zeilen in die Breite passt.
 */
export function fitFontSize(
  text: string,
  widthMm: number,
  maxLines: number,
  max: number,
  min: number,
  factor = 0.56,
): { fontSize: number; lines: string[] } {
  const longestWord = (text ?? "")
    .split(/\s+/)
    .reduce((m, w) => Math.max(m, w.length), 0);
  // 1. Durchgang: keine Silbentrennung mitten im Wort nötig
  for (let fs = max; fs >= min; fs = r(fs - 0.25)) {
    const chars = charsFor(widthMm, fs, factor);
    const lines = wrapText(text, chars);
    if (lines.length <= maxLines && longestWord <= chars) return { fontSize: fs, lines };
  }
  // 2. Durchgang: Trennung erlaubt
  for (let fs = max; fs >= min; fs = r(fs - 0.25)) {
    const lines = wrapText(text, charsFor(widthMm, fs, factor));
    if (lines.length <= maxLines) return { fontSize: fs, lines };
  }
  return {
    fontSize: min,
    lines: fitText(text, charsFor(widthMm, min, factor), maxLines),
  };
}
