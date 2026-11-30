"use client";

import { useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowRight, Check, ClipboardCopy, ExternalLink, Link2, Printer, RotateCcw, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import { criteriaOf, fill, materialsForPlace, rankExercises, type Session, type SessionParams } from "@/lib/engine";
import { locales, type Locale } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import { moduleFor, useModule } from "@/lib/i18n/module";
import { childrenText } from "@/lib/i18n/modules/children";
import { loadLibrary } from "@/lib/library/load";
import type { LibExercise, Library } from "@/lib/library/types";
import { MAX_PLAN_EXERCISES, planUrl } from "@/lib/parent-plan";
import { ExerciseIllustration } from "@/components/exercise-illustration";
import { Button } from "@/components/ui/button";
import { QrCode } from "@/components/ui/qr-code";

const isHomeExercise = (e: LibExercise | undefined): e is LibExercise => Boolean(e && e.parentFriendly && e.homeVersion);

/**
 * Reiter „Eltern“: Übungen für zu Hause auswählen und als QR-Code weitergeben.
 * Der QR-Code enthält nur Übungsnummern – nichts, was das Kind erkennbar macht.
 */
export function ParentsTab({
  lib,
  session,
  params,
  homePlan,
  onPlanChange,
  onOpenWeekPlan,
}: {
  lib: Library;
  session: Session;
  params: SessionParams;
  /** gespeicherte Auswahl des Kindes (null = Vorschlag) */
  homePlan: string[] | null;
  /** Auswahl ändern; liefert true, wenn sie beim gespeicherten Profil abgelegt wurde */
  onPlanChange: (ids: string[] | null) => Promise<boolean>;
  onOpenWeekPlan: () => void;
}) {
  const t = useT();
  const lang = useLang();
  const T = useModule(childrenText).parents;
  const [linkLang, setLinkLang] = useState<Locale>(lang);
  const [otherLib, setOtherLib] = useState<Library | null>(null);
  const [printTarget, setPrintTarget] = useState<"sheet" | "letter">("sheet");
  const [status, setStatus] = useState<"" | "saved" | "link" | "letter">("");

  // Übungstitel in der Sprache der Elternseite (falls abweichend)
  useEffect(() => {
    if (linkLang === lang) return;
    let active = true;
    loadLibrary(linkLang).then((l) => {
      if (active) setOtherLib(l);
    });
    return () => {
      active = false;
    };
  }, [linkLang, lang]);

  const byId = useMemo(() => new Map(lib.exercises.map((e) => [e.id, e])), [lib]);
  const suggested = useMemo(
    () => session.homework.items.map((h) => byId.get(h.exerciseId)).filter(isHomeExercise),
    [session, byId],
  );
  const selected = useMemo(() => {
    const manual = homePlan?.map((id) => byId.get(id)).filter(isHomeExercise) ?? null;
    return manual && manual.length ? manual : suggested;
  }, [homePlan, byId, suggested]);

  // Auswahlliste: Vorschlag, bisherige Auswahl, weitere passende Übungen für zu Hause
  const candidates = useMemo(() => {
    const { ranked } = rankExercises(
      lib,
      { ...criteriaOf(params), place: "zuhause", noMaterial: false, available: materialsForPlace("zuhause"), exclude: [] },
      { need: 12, salt: "home" },
    );
    const out: LibExercise[] = [];
    for (const e of [...suggested, ...selected, ...ranked.map((s) => s.ex).filter(isHomeExercise)]) {
      if (!out.includes(e)) out.push(e);
      if (out.length >= 10) break;
    }
    return out;
  }, [lib, params, suggested, selected]);

  const ids = selected.map((e) => e.id);
  const url = planUrl(linkLang, ids);
  const sheetLib = linkLang === lang ? lib : (otherLib?.lang === linkLang ? otherLib : null);
  const S = moduleFor(childrenText, linkLang).parents;
  const sheetTitles = selected.map((e) => sheetLib?.exercises.find((x) => x.id === e.id)?.title ?? e.title);
  const letter = fill(lib.templates.parentLetter.text, {
    kind: lang === "fr" ? "votre enfant" : "Ihr Kind",
    exercises: selected.map((e) => `– ${e.title}${lang === "fr" ? " : " : ": "}${e.homeVersion ?? e.summary}`).join("\n"),
    therapist: "…",
  });

  const change = (next: string[] | null) => {
    setStatus("");
    void onPlanChange(next).then((persisted) => {
      if (persisted) setStatus("saved");
    });
  };
  const toggle = (e: LibExercise) => {
    const has = ids.includes(e.id);
    if (has && ids.length === 1) return; // mindestens eine Übung
    if (!has && ids.length >= MAX_PLAN_EXERCISES) return;
    change(has ? ids.filter((x) => x !== e.id) : [...ids, e.id]);
  };
  const print = (target: "sheet" | "letter") => {
    flushSync(() => setPrintTarget(target));
    window.print();
  };
  const copy = (text: string, done: "link" | "letter") => {
    navigator.clipboard
      ?.writeText(text)
      .then(() => setStatus(done))
      .catch(() => setStatus(""));
  };

  return (
    <div className="space-y-5">
      <p className="no-print text-sm text-muted">{T.intro}</p>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] [&>*]:min-w-0">
        {/* Auswahl der Übungen */}
        <section className="no-print space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold">{T.choose}</h2>
              <p className="text-xs text-muted">{T.chooseHint(MAX_PLAN_EXERCISES)}</p>
            </div>
            {homePlan ? (
              <Button variant="ghost" size="sm" onClick={() => change(null)}>
                <RotateCcw aria-hidden className="size-4" />
                {T.reset}
              </Button>
            ) : null}
          </div>
          <ul className="grid gap-2">
            {candidates.map((e) => {
              const on = ids.includes(e.id);
              const full = !on && ids.length >= MAX_PLAN_EXERCISES;
              return (
                <li key={e.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    disabled={full}
                    onClick={() => toggle(e)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-[16px] p-2.5 text-left transition-[background-color,box-shadow]",
                      on ? "bg-primary-soft ring-2 ring-coral" : "bg-surface shadow-soft hover:shadow-raised",
                      full && "cursor-not-allowed opacity-55",
                    )}
                  >
                    <ExerciseIllustration spec={e.illustration} title={e.title} className="w-20 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold leading-snug text-ink">{e.title}</span>
                      <span className="mt-0.5 line-clamp-2 block text-sm leading-snug text-body">{e.homeVersion}</span>
                      {suggested.includes(e) ? (
                        <span className="mt-1 inline-block rounded-full bg-fill px-2 py-0.5 text-[11px] font-bold text-subtle">{T.suggested}</span>
                      ) : null}
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-full",
                        on ? "bg-coral text-white" : "bg-fill text-transparent",
                      )}
                    >
                      <Check className="size-4" strokeWidth={3} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p role="status" className="text-xs font-semibold text-primary">
            {T.selected(ids.length)}
            {status === "saved" ? ` · ${T.saved}` : ""}
          </p>
        </section>

        {/* QR-Blatt für die Eltern (mobil zuerst: der Vorschlag ist schon ausgewählt) */}
        <div className="order-first space-y-3 lg:order-none">
          <section
            aria-label={S.sheetTitle}
            lang={linkLang}
            className={cn(
              "rounded-[22px] bg-surface p-5 text-center shadow-soft print:mx-auto print:max-w-[150mm] print:p-0 print:pt-[15mm] print:shadow-none",
              printTarget !== "sheet" && "no-print",
            )}
          >
            <h2 className="text-xl font-extrabold print:text-3xl">{S.sheetTitle}</h2>
            <div className="mx-auto mt-3 w-full max-w-[220px] rounded-[14px] bg-white p-2 print:max-w-[70mm]">
              <QrCode value={url} label={S.qrAlt} />
            </div>
            <p className="mt-3 text-sm font-semibold text-ink print:text-base">{S.sheetScan}</p>
            <ol className="mx-auto mt-3 max-w-xs list-decimal space-y-0.5 pl-5 text-left text-sm text-body print:max-w-none print:text-base">
              {sheetTitles.map((title, i) => (
                <li key={ids[i]}>{title}</li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-muted print:text-sm">{S.sheetNote}</p>
          </section>

          <div className="no-print space-y-3">
            <div className="flex items-center justify-between gap-2 rounded-[14px] bg-surface px-3 py-2 shadow-soft">
              <span className="text-sm font-semibold text-muted">{T.linkLang}</span>
              <div role="group" aria-label={T.linkLang} className="flex gap-1 rounded-full bg-fill p-1">
                {locales.map((l) => (
                  <button
                    key={l}
                    type="button"
                    aria-pressed={linkLang === l}
                    onClick={() => setLinkLang(l)}
                    className={cn(
                      "min-h-11 min-w-11 rounded-full px-3 text-sm",
                      linkLang === l ? "bg-surface font-bold text-ink shadow-chip" : "font-semibold text-subtle",
                    )}
                  >
                    <span className="sr-only">{t.language.names[l]}</span>
                    <span aria-hidden>{t.language.short[l]}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => print("sheet")}>
                <Printer aria-hidden className="size-4" />
                {T.printSheet}
              </Button>
              <Button variant="secondary" onClick={() => copy(url, "link")}>
                <Link2 aria-hidden className="size-4" />
                {status === "link" ? T.copied : T.copyLink}
              </Button>
              <a
                href={url}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-primary hover:bg-primary-soft"
              >
                {T.preview}
                <ExternalLink aria-hidden className="size-4" />
              </a>
            </div>
            <div className="flex items-start gap-2.5 rounded-[14px] bg-primary-soft p-3 text-sm leading-relaxed text-body">
              <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
              <p>
                <span className="font-bold text-primary">{T.privacyTitle}. </span>
                {T.privacyText}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Elternbrief */}
      <section className={cn("space-y-2", printTarget !== "letter" && "no-print")}>
        <div className="no-print">
          <h2 className="text-lg font-extrabold">{T.letter}</h2>
          <p className="text-xs text-muted">{T.letterHint}</p>
        </div>
        <div className="whitespace-pre-line rounded-[18px] bg-surface p-5 text-sm leading-relaxed text-body shadow-soft print:p-0 print:text-base print:shadow-none">
          {letter}
        </div>
        <div className="no-print flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => copy(letter, "letter")}>
            <ClipboardCopy aria-hidden className="size-4" />
            {status === "letter" ? T.copied : T.copyLetter}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => print("letter")}>
            <Printer aria-hidden className="size-4" />
            {T.printLetter}
          </Button>
          <button
            type="button"
            onClick={onOpenWeekPlan}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-primary hover:bg-primary-soft"
          >
            {T.plan}
            <ArrowRight aria-hidden className="size-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
