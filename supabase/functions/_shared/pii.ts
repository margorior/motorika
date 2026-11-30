// GENERIERT aus src/lib/privacy/pii.ts – nicht von Hand ändern.
// Aktualisieren: node scripts/sync-edge-shared.mjs

// Serverseitiger PII-Filter: läuft vor JEDER KI-Anfrage.
// Erkennt und maskiert E-Mail-Adressen, Telefonnummern, Datumsangaben
// (mögliche Geburtsdaten), luxemburgische Matrikelnummern (13 Ziffern),
// IBANs und typische Namensnennungen („heißt Lea“, „Name: …“).
// Die Funktion protokolliert nichts.

export type PiiType = "email" | "phone" | "date" | "matricule" | "iban" | "name";

export type PiiFinding = { type: PiiType; count: number };

type Rule = { type: PiiType; re: RegExp; replacement: string | ((m: string, ...g: string[]) => string) };

const MONTHS =
  "januar|jänner|februar|märz|maerz|april|mai|juni|juli|august|september|oktober|november|dezember|janvier|février|fevrier|mars|avril|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre";

const RULES: Rule[] = [
  {
    type: "email",
    re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
    replacement: "[E-Mail entfernt]",
  },
  {
    type: "iban",
    re: /\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){3,7}(?:\s?[A-Z0-9]{1,4})?\b/g,
    replacement: "[IBAN entfernt]",
  },
  {
    // Luxemburgische Matrikelnummer: JJJJMMTTXXXCC (13 Ziffern, ggf. mit Leerzeichen)
    type: "matricule",
    re: /\b(?:19|20)\d{2}\s?(?:0[1-9]|1[0-2])\s?(?:0[1-9]|[12]\d|3[01])\s?\d{3}\s?\d{2}\b/g,
    replacement: "[Matrikelnummer entfernt]",
  },
  {
    type: "matricule",
    re: /\b\d{13}\b/g,
    replacement: "[Matrikelnummer entfernt]",
  },
  {
    // Datumsangaben mit Jahr: 03.05.2019, 3/5/19, 2019-05-03
    type: "date",
    re: /\b(?:0?[1-9]|[12]\d|3[01])[./-](?:0?[1-9]|1[0-2])[./-](?:19|20)?\d{2}\b|\b(?:19|20)\d{2}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])\b/g,
    replacement: "[Datum entfernt]",
  },
  {
    // „3. Mai 2019“, „12 mars 2018“
    type: "date",
    re: new RegExp(`\\b(?:0?[1-9]|[12]\\d|3[01])\\.?\\s+(?:${MONTHS})\\s+(?:19|20)\\d{2}\\b`, "giu"),
    replacement: "[Datum entfernt]",
  },
  {
    // Telefonnummern: +352 621 123 456, 00352…, 0621/123456, 621 123 456
    type: "phone",
    re: /(?:\+|\b00)\d{2,3}[\s./-]?(?:\(?\d{1,4}\)?[\s./-]?){2,5}\d{2,4}\b|\b0?\d{3}[\s./-]\d{2,3}[\s./-]?\d{2,3}(?:[\s./-]?\d{2,3})?\b/g,
    replacement: "[Telefonnummer entfernt]",
  },
  {
    // Namensnennungen: „heißt Lea“, „namens Tom“, „Name: Lea Muster“, „appelé Paul“
    type: "name",
    re: /\b(heißt|heisst|namens|genannt|appel[ée]e?|s'appelle|Name|Vorname|Nachname|Kind)\s*[:=]?\s+([A-ZÄÖÜ][a-zäöüßéèëê]{2,}(?:\s+[A-ZÄÖÜ][a-zäöüßéèëê]{2,})?)/g,
    replacement: (_m: string, lead: string) => `${lead} [Name entfernt]`,
  },
];

// Wörter, die nach „Kind“ o. Ä. großgeschrieben stehen, aber keine Namen sind.
const NAME_ALLOWLIST = new Set([
  "Mit",
  "Hat",
  "Ist",
  "Kann",
  "Zeigt",
  "Arbeitet",
  "Wirkt",
  "Braucht",
  "Und",
  "Der",
  "Die",
  "Das",
  "Beim",
  "Im",
  "In",
  "Bei",
]);

export function maskText(text: string): { text: string; findings: Map<PiiType, number> } {
  const findings = new Map<PiiType, number>();
  let out = text;
  for (const rule of RULES) {
    out = out.replace(rule.re, (...args: string[]) => {
      const match = args[0];
      if (rule.type === "name") {
        const candidate = (args[2] ?? "").split(/\s+/)[0];
        if (NAME_ALLOWLIST.has(candidate)) return match;
      }
      findings.set(rule.type, (findings.get(rule.type) ?? 0) + 1);
      return typeof rule.replacement === "function"
        ? rule.replacement(match, ...args.slice(1))
        : rule.replacement;
    });
  }
  return { text: out, findings };
}

/**
 * Maskiert rekursiv alle Strings in einem Eingabeobjekt.
 * Zahlen/Booleans bleiben unverändert.
 */
export function sanitizeInput<T>(input: T): { value: T; findings: PiiFinding[] } {
  const total = new Map<PiiType, number>();

  const walk = (v: unknown): unknown => {
    if (typeof v === "string") {
      const { text, findings } = maskText(v);
      for (const [k, n] of findings) total.set(k, (total.get(k) ?? 0) + n);
      return text;
    }
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") {
      return Object.fromEntries(Object.entries(v).map(([k, val]) => [k, walk(val)]));
    }
    return v;
  };

  const value = walk(input) as T;
  return {
    value,
    findings: [...total.entries()].map(([type, count]) => ({ type, count })),
  };
}

/**
 * Kürzel wie „K.M.“, „KM“, „L. B.“: höchstens 6 Zeichen (ohne Leerzeichen),
 * nur Großbuchstaben, Punkte und Bindestriche, 1–4 Buchstaben.
 * „Anna“ oder „Tom“ werden damit abgelehnt.
 */
export function isValidKuerzel(value: string): boolean {
  const v = value.replace(/\s+/g, "");
  if (v.length < 1 || v.length > 6) return false;
  if (!/^[A-ZÄÖÜ.\-]+$/.test(v)) return false;
  const letters = v.replace(/[.\-]/g, "").length;
  return letters >= 1 && letters <= 4;
}
