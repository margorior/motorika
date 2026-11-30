import {
  composeHomework,
  composeSession,
  criteriaOf,
  DEFAULT_PARAMS,
  label,
  pickTheme,
  rankExercises,
  type Session,
  type SessionParams,
} from "@/lib/engine";
import type { Library, LibExercise, Theme } from "@/lib/library/types";
import type { MotifKey } from "@/lib/motifs";
import { themeMotif } from "@/lib/worksheets/defaults";
import { defaultMaterial, normalizeMaterial } from "./defaults";
import type { IlluSpec, MaterialContentMap, MaterialDoc, MaterialType } from "./types";

// Druckmaterial aus der Übungsbibliothek: Übungen passend zu Alter/Profil,
// mit ihren Zeichnungen. Deterministisch über den Seed.

export type MaterialBuildInput = {
  type: MaterialType;
  age: number;
  /** null = Thema der Stunde bzw. passendes Thema per Seed */
  themeId: string | null;
  /** gewählte Förderziele (Domänen) – überschreiben die des Profils */
  domains: string[];
  seed: number;
  /** Parameter aus einem Kinderprofil (optional) */
  params: SessionParams | null;
  /** vorgeschlagene Stunde (für Stationskarten und Wochenplan) */
  session: Session | null;
};

export type MaterialTexts = {
  /** Titel und Spielregel des Memorys (Übungen statt Tiere) */
  memoryTitle: string;
  memoryRule: string;
};

export type MaterialBuild = {
  doc: MaterialDoc;
  theme: Theme;
  /** Herkunft der Übungen */
  source: "session" | "library";
};

/** Zeichnungs-Spezifikation einer Übung (kompakt, ohne Standardwerte). */
export function illuOf(ex: LibExercise): IlluSpec {
  const { pose, props, motion, mirror } = ex.illustration;
  return {
    pose,
    ...(props?.length ? { props: props.slice(0, 8) } : {}),
    ...(motion && motion !== "none" ? { motion } : {}),
    ...(mirror ? { mirror: true } : {}),
  };
}

function capitalize(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

/**
 * n Übungen nach Relevanz, bevorzugt mit `prefer`, möglichst mit
 * unterschiedlichen Zeichnungen (Posen) für ein abwechslungsreiches Blatt.
 */
function pickExercises(lib: Library, p: SessionParams, n: number, salt: string, prefer?: (e: LibExercise) => boolean) {
  const { ranked } = rankExercises(lib, criteriaOf(p), { need: n * 2, salt });
  const list = ranked.map((s) => s.ex);
  const preferred = prefer ? list.filter(prefer) : list;
  const pool = preferred.length >= n ? preferred : [...preferred, ...list.filter((e) => !preferred.includes(e))];
  const out: LibExercise[] = [];
  const poses = new Set<string>();
  for (const e of pool) {
    if (out.length >= n) break;
    if (!poses.has(e.illustration.pose)) {
      out.push(e);
      poses.add(e.illustration.pose);
    }
  }
  for (const e of pool) {
    if (out.length >= n) break;
    if (!out.includes(e)) out.push(e);
  }
  return out;
}

/** Felder des Würfelspiels, die Spielaktionen sind (bleiben aus der Vorlage). */
const GAME_FIELDS = new Set([2, 4, 7, 10, 12, 15, 17]);

export function buildMaterialFromLibrary(lib: Library, input: MaterialBuildInput, texts: MaterialTexts): MaterialBuild {
  const lang = lib.lang;
  const base = input.params ?? DEFAULT_PARAMS;
  const p: SessionParams = {
    ...base,
    age: input.age,
    seed: input.seed,
    themeId: input.themeId ?? input.session?.themeId ?? base.themeId,
    domains: input.domains.length ? input.domains : base.domains,
    exclude: [],
  };
  const theme = pickTheme(lib, p.themeId, p.age, p.seed);
  const motif: MotifKey = themeMotif(theme.id);
  const tpl = defaultMaterial(input.type, theme.name, lang);
  const shortTitle = (e: LibExercise) => e.title.length <= 34;
  const item = (e: LibExercise) => ({ motif, illu: illuOf(e) });
  let source: MaterialBuild["source"] = "library";

  const build = (): MaterialDoc => {
    switch (tpl.type) {
      case "wuerfel": {
        const exs = pickExercises(lib, p, 6, "wuerfel", (e) => e.durationMin <= 10 && e.intensity >= 2 && shortTitle(e));
        return { type: "wuerfel", content: { ...tpl.content, faces: exs.map((e) => ({ text: e.title, ...item(e) })) } };
      }
      case "bildkarten": {
        const exs = pickExercises(lib, p, 12, "bildkarten", shortTitle);
        return { type: "bildkarten", content: { ...tpl.content, cards: exs.map((e) => ({ word: e.title, ...item(e) })) } };
      }
      case "memory": {
        const exs = pickExercises(lib, p, 8, "memory", shortTitle);
        return {
          type: "memory",
          content: {
            ...tpl.content,
            title: `${texts.memoryTitle}${lang === "fr" ? " : " : ": "}${theme.name}`,
            rule: texts.memoryRule,
            pairs: exs.map((e) => ({ label: e.title, ...item(e) })),
          },
        };
      }
      case "domino": {
        const exs = pickExercises(lib, p, 10, "domino", shortTitle);
        return { type: "domino", content: { ...tpl.content, items: exs.map((e) => ({ word: e.title, ...item(e) })) } };
      }
      case "wuerfelspiel": {
        const slots = tpl.content.fields.map((_, i) => i).filter((i) => !GAME_FIELDS.has(i));
        const exs = pickExercises(lib, p, slots.length, "wuerfelspiel", (e) => e.durationMin <= 10 && shortTitle(e));
        const fields: MaterialContentMap["wuerfelspiel"]["fields"] = tpl.content.fields.map((f) => ({ ...f }));
        slots.forEach((slot, k) => {
          const e = exs[k % Math.max(1, exs.length)];
          if (e) fields[slot] = { text: e.title, ...item(e) };
        });
        return { type: "wuerfelspiel", content: { ...tpl.content, fields } };
      }
      case "stationen": {
        const session = input.session ?? composeSession(lib, p);
        if (input.session) source = "session";
        const main = session.phases.find((ph) => ph.id === "hauptteil")?.items ?? [];
        const none = label(lib.taxonomy.materials, "ohne");
        return {
          type: "stationen",
          content: {
            title: session.title,
            stations: main.map((it) => {
              const ex = lib.exercises.find((e) => e.id === it.exerciseId);
              return {
                title: it.stationName ? capitalize(it.stationName) : it.title,
                instruction: it.stationName ? `${it.title}: ${it.summary}` : it.summary,
                material: it.material.length ? it.material.map((m) => m.label).join(", ") : none,
                motif,
                illu: ex ? illuOf(ex) : undefined,
              };
            }),
          },
        };
      }
      case "wochenplan": {
        const homework = input.session ? input.session.homework : composeHomework(lib, p, []);
        if (input.session) source = "session";
        const generic = defaultMaterial("wochenplan", undefined, lang).content as MaterialContentMap["wochenplan"];
        return {
          type: "wochenplan",
          content: {
            ...generic,
            rows: homework.items.map((h) => {
              const ex = lib.exercises.find((e) => e.id === h.exerciseId);
              return { exercise: h.title, detail: h.text, motif, illu: ex ? illuOf(ex) : undefined };
            }),
          },
        };
      }
      case "urkunde": {
        const generic = defaultMaterial("urkunde", undefined, lang).content as MaterialContentMap["urkunde"];
        return { type: "urkunde", content: { ...generic, title: theme.certificate, motif } };
      }
      case "belohnung":
        return {
          type: "belohnung",
          content: {
            ...tpl.content,
            title: `${tpl.content.title}${lang === "fr" ? " : " : ": "}${theme.name}`,
            cards: tpl.content.cards.map((c, i) => ({ ...c, motif: i % 2 === 0 ? motif : c.motif })),
          },
        };
    }
  };

  return { doc: normalizeMaterial(build(), lang), theme, source };
}
