"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  ArrowRight,
  Check,
  ClipboardCopy,
  Download,
  ExternalLink,
  Link2,
  Mail,
  Printer,
  RotateCcw,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { criteriaOf, fill, materialsForPlace, rankExercises, type Session, type SessionParams } from "@/lib/engine";
import { locales, type Locale } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import { moduleFor, useModule } from "@/lib/i18n/module";
import { childrenText } from "@/lib/i18n/modules/children";
import { loadLibrary } from "@/lib/library/load";
import type { LibExercise, Library } from "@/lib/library/types";
import { MAX_PLAN_EXERCISES, planUrl } from "@/lib/parent-plan";
import { makeParentSheet, type SheetInput } from "@/lib/parent-sheet";
import { ExerciseIllustration } from "@/components/exercise-illustration";
import { Button } from "@/components/ui/button";
import { QrCode } from "@/components/ui/qr-code";

const isHomeExercise = (e: LibExercise | undefined): e is LibExercise => Boolean(e && e.parentFriendly && e.homeVersion);

type Sheet = { input: SheetInput; pdf: Blob; imageUrl: string; canShare: boolean };

const textAction =
  "inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-primary hover:bg-primary-soft disabled:cursor-not-allowed disabled:opacity-55";

/**
 * Reiter „Eltern“: Übungen für zu Hause auswählen und weitergeben – als QR-Code
 * auf dem Bildschirm, als gestaltete PDF-Seite (speichern, teilen, mailen) oder
 * gedruckt. Code und Seite enthalten nur Übungsnummern, nichts zum Kind.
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
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [sheetFailed, setSheetFailed] = useState(false);
  const imageUrlRef = useRef<string | null>(null);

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
  const sheetLib = linkLang === lang ? lib : otherLib?.lang === linkLang ? otherLib : null;
  const S = moduleFor(childrenText, linkLang).parents;
  const P = moduleFor(childrenText, linkLang).sheet;
  const brand = t.brand.name;
  const sheetTitles = selected.map((e) => sheetLib?.exercises.find((x) => x.id === e.id)?.title ?? e.title);
  const letter = fill(lib.templates.parentLetter.text, {
    kind: lang === "fr" ? "votre enfant" : "Ihr Kind",
    exercises: selected.map((e) => `– ${e.title}${lang === "fr" ? " : " : ": "}${e.homeVersion ?? e.summary}`).join("\n"),
    therapist: "…",
  });

  // Inhalt der PDF-Seite (in der Sprache der Elternseite)
  const sheetInput = useMemo<SheetInput>(
    () => ({
      url: planUrl(linkLang, selected.map((e) => e.id)),
      texts: {
        brand,
        tagline: P.tagline,
        eyebrow: P.eyebrow,
        title: P.title,
        intro: P.intro,
        open: P.open,
        scan: P.scan,
        program: P.program,
        note: P.note,
      },
      exercises: selected.map((e) => {
        const local = sheetLib?.exercises.find((x) => x.id === e.id) ?? e;
        return {
          title: local.title,
          meta: P.minutes(e.durationMin),
          text: local.homeVersion ?? local.summary,
          illustration: e.illustration,
        };
      }),
    }),
    [linkLang, brand, P, selected, sheetLib],
  );

  // Seite im Hintergrund vorbereiten, damit Speichern/Teilen/Drucken sofort reagieren
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      makeParentSheet(sheetInput)
        .then(({ pdf, image }) => {
          if (!active) return;
          const previous = imageUrlRef.current;
          const imageUrl = URL.createObjectURL(image);
          imageUrlRef.current = imageUrl;
          let canShare = false;
          try {
            const file = new File([pdf], "x.pdf", { type: "application/pdf" });
            canShare = typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
          } catch {
            canShare = false;
          }
          setSheet({ input: sheetInput, pdf, imageUrl, canShare });
          setSheetFailed(false);
          if (previous) URL.revokeObjectURL(previous);
        })
        .catch(() => {
          if (active) setSheetFailed(true);
        });
    }, 200);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [sheetInput]);

  useEffect(
    () => () => {
      if (imageUrlRef.current) URL.revokeObjectURL(imageUrlRef.current);
    },
    [],
  );

  const ready = sheet !== null && sheet.input === sheetInput;
  const fileName = `${P.fileName}.pdf`;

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
  const openBlob = (download: boolean) => {
    if (!sheet) return;
    const href = URL.createObjectURL(sheet.pdf);
    const a = document.createElement("a");
    a.href = href;
    if (download) a.download = fileName;
    else {
      a.target = "_blank";
      a.rel = "noopener";
    }
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(href), 60_000);
  };
  const share = () => {
    if (!sheet) return;
    const file = new File([sheet.pdf], fileName, { type: "application/pdf" });
    navigator.share({ files: [file], title: P.title, text: `${P.mailSubject} – ${url}` }).catch(() => {
      /* abgebrochen */
    });
  };
  const mailHref = `mailto:?subject=${encodeURIComponent(P.mailSubject)}&body=${encodeURIComponent(`${P.mailBody}\n${url}\n`)}`;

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

        {/* Weitergeben (mobil zuerst: der Vorschlag ist schon ausgewählt) */}
        <div className="order-first space-y-3 lg:order-none">
          {/* Gedruckt wird die gestaltete Seite */}
          {sheet && printTarget === "sheet" ? (
            // eslint-disable-next-line @next/next/no-img-element -- lokal erzeugtes Bild (blob:)
            <img src={sheet.imageUrl} alt="" className="a4-sheet print-only max-w-none object-contain" />
          ) : null}

          {/* QR-Code zum direkten Scannen vom Bildschirm */}
          <section aria-label={S.sheetTitle} lang={linkLang} className="no-print rounded-[22px] bg-surface p-5 text-center shadow-soft">
            <h2 className="text-xl font-extrabold">{S.sheetTitle}</h2>
            <div className="mx-auto mt-3 w-full max-w-[220px] rounded-[14px] bg-white p-2">
              <QrCode value={url} label={S.qrAlt} />
            </div>
            <p className="mt-3 text-sm font-semibold text-ink">{S.sheetScan}</p>
            <ol className="mx-auto mt-3 max-w-xs list-decimal space-y-0.5 pl-5 text-left text-sm text-body">
              {sheetTitles.map((title, i) => (
                <li key={ids[i]}>{title}</li>
              ))}
            </ol>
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

            {/* Seite für die Eltern als PDF */}
            <section aria-label={T.pdfTitle} className="rounded-[18px] bg-surface p-3 shadow-soft">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => openBlob(false)}
                  disabled={!ready}
                  aria-label={T.pdfPreviewAlt}
                  className="w-24 shrink-0 self-start overflow-hidden rounded-[8px] bg-fill shadow-chip disabled:cursor-wait"
                >
                  {sheet ? (
                    // eslint-disable-next-line @next/next/no-img-element -- lokal erzeugtes Bild (blob:)
                    <img src={sheet.imageUrl} alt="" className={cn("block w-full", !ready && "opacity-60")} />
                  ) : (
                    <span className="block aspect-[210/297] animate-pulse" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <h2 className="font-extrabold leading-tight text-ink">{T.pdfTitle}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{T.pdfHint}</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => openBlob(true)} disabled={!ready}>
                      <Download aria-hidden className="size-4" />
                      {T.pdfSave}
                    </Button>
                    {sheet?.canShare ? (
                      <Button size="sm" variant="secondary" onClick={share} disabled={!ready}>
                        <Share2 aria-hidden className="size-4" />
                        {T.pdfShare}
                      </Button>
                    ) : null}
                  </div>
                </div>
              </div>
              <p role="status" className="mt-2 min-h-4 text-xs font-semibold text-muted">
                {sheetFailed ? <span className="text-danger">{T.pdfError}</span> : ready ? "" : T.pdfPreparing}
              </p>
              <div className="-mx-1 flex flex-wrap">
                <a href={mailHref} title={T.mailHint} className={textAction}>
                  <Mail aria-hidden className="size-4" />
                  {T.pdfMail}
                </a>
                <button type="button" onClick={() => print("sheet")} disabled={!ready} className={textAction}>
                  <Printer aria-hidden className="size-4" />
                  {T.pdfPrint}
                </button>
                <button type="button" onClick={() => copy(url, "link")} className={textAction}>
                  <Link2 aria-hidden className="size-4" />
                  {status === "link" ? T.copied : T.copyLink}
                </button>
                <a href={url} target="_blank" rel="noopener" className={textAction}>
                  <ExternalLink aria-hidden className="size-4" />
                  {T.preview}
                </a>
              </div>
            </section>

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
          <button type="button" onClick={onOpenWeekPlan} className={textAction}>
            {T.plan}
            <ArrowRight aria-hidden className="size-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
