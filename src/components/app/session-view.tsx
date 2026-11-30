"use client";

import { Clock, RefreshCw, ShieldAlert, Trash2 } from "lucide-react";
import type { Session, SessionItem } from "@/lib/engine";
import { useModule } from "@/lib/i18n/module";
import { profileText } from "@/lib/i18n/modules/profile";
import { ExerciseIllustration } from "@/components/exercise-illustration";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody } from "@/components/ui/card";

/** Darstellung einer zusammengestellten Stunde (Vorschlag und Verlauf). */
export function SessionView({
  session,
  onReplace,
  onRemove,
}: {
  session: Session;
  onReplace?: (slot: string) => void;
  onRemove?: (slot: string) => void;
}) {
  const T = useModule(profileText);
  const S = T.session;
  return (
    <article className="space-y-5 print:space-y-3">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="primary">{session.themeName}</Badge>
          <Badge tone="outline">
            <Clock aria-hidden className="size-3.5" />
            {S.total(session.totalMinutes)}
          </Badge>
          {session.problems.map((p) => (
            <Badge key={p.id} tone="neutral">
              {p.label}
            </Badge>
          ))}
        </div>
        <h2 className="text-2xl font-extrabold leading-tight">{session.title}</h2>
        <div className="rounded-[14px] bg-primary-soft p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-primary">{S.story}</p>
          <p className="mt-1 leading-relaxed text-body">{session.intro}</p>
        </div>
        {session.goals.length ? (
          <div>
            <h3 className="text-sm font-bold text-ink">{S.goals}</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-body">
              {session.goals.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {session.relaxed.length ? (
          <p className="text-xs text-muted">
            {S.relaxed} {session.relaxed.map((r) => S.relaxedItems[r]).join(", ")}.
          </p>
        ) : null}
      </header>

      {session.phases.map((ph) => (
        <Card key={ph.id} className="print:break-inside-avoid-page print:shadow-none">
          <CardBody className="space-y-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-lg font-extrabold">{ph.label}</h3>
              <span className="shrink-0 text-sm font-bold text-primary">{T.exercises.minutes(ph.minutes)}</span>
            </div>
            {ph.ritual ? (
              <div className="rounded-[14px] bg-fill p-3.5 text-sm">
                <p className="font-bold text-ink">
                  {S.ritual}{T.colon}{ph.ritual.title} <span className="font-semibold text-muted">· {T.exercises.minutes(2)}</span>
                </p>
                <p className="mt-1 leading-relaxed text-body">{ph.ritual.text}</p>
              </div>
            ) : null}
            {ph.id === "hauptteil" && ph.note ? <p className="text-sm italic text-subtle">{ph.note}</p> : null}
            <ol className="space-y-3">
              {ph.items.map((it) => (
                <li key={it.slot}>
                  <SessionItemRow
                    item={it}
                    canRemove={Boolean(onRemove) && ph.items.length > 1}
                    onReplace={onReplace}
                    onRemove={onRemove}
                  />
                </li>
              ))}
            </ol>
            {ph.id === "abschluss" && ph.note ? (
              <p className="text-sm text-body">
                <span className="font-bold text-ink">{S.closing}{T.colon}</span>
                {ph.note}
              </p>
            ) : null}
          </CardBody>
        </Card>
      ))}

      <div className="grid gap-4 md:grid-cols-2 [&>*]:min-w-0">
        <InfoBlock title={S.material}>
          <ul className="flex flex-wrap gap-1.5">
            {session.material.map((m) => (
              <li key={m.id}>
                <Badge tone="outline">{m.label}</Badge>
              </li>
            ))}
          </ul>
        </InfoBlock>
        <InfoBlock title={S.observe}>
          <ul className="list-disc space-y-1 pl-5">
            {session.observe.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </InfoBlock>
        {session.adaptations.length ? (
          <InfoBlock title={S.adaptations}>
            <ul className="space-y-2">
              {session.adaptations.map((a) => (
                <li key={a.exercise + a.problem}>
                  <span className="font-bold text-ink">
                    {a.exercise} · {a.problem}{T.colon.trimEnd()}
                  </span>{" "}
                  {a.text}
                </li>
              ))}
            </ul>
          </InfoBlock>
        ) : null}
        <InfoBlock title={S.safety}>
          <ul className="space-y-1.5">
            {session.safety.map((s) => (
              <li key={s} className="flex gap-2">
                <ShieldAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-warn-ink" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </InfoBlock>
      </div>
    </article>
  );
}

function InfoBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[18px] bg-surface p-5 text-sm leading-relaxed text-body shadow-soft print:break-inside-avoid print:shadow-none">
      <h3 className="mb-2 text-base font-extrabold text-ink">{title}</h3>
      {children}
    </section>
  );
}

function SessionItemRow({
  item,
  canRemove,
  onReplace,
  onRemove,
}: {
  item: SessionItem;
  canRemove: boolean;
  onReplace?: (slot: string) => void;
  onRemove?: (slot: string) => void;
}) {
  const T = useModule(profileText);
  const E = T.exercises;
  const details = (
    <>
      <ol className="mt-1 list-decimal space-y-1 pl-5 leading-relaxed">
        {item.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <dl className="mt-3 grid gap-2 sm:grid-cols-2">
        <div>
          <dt className="font-bold text-ink">{E.easier}</dt>
          <dd>{item.easier}</dd>
        </div>
        <div>
          <dt className="font-bold text-ink">{E.harder}</dt>
          <dd>{item.harder}</dd>
        </div>
        {item.groupVariant ? (
          <div className="sm:col-span-2">
            <dt className="font-bold text-ink">{T.session.groupVariant}</dt>
            <dd>{item.groupVariant}</dd>
          </div>
        ) : null}
        {item.adaptations.map((a) => (
          <div key={a.problem} className="sm:col-span-2">
            <dt className="font-bold text-ink">{E.adaptation(a.problem)}</dt>
            <dd>{a.text}</dd>
          </div>
        ))}
        {item.material.length ? (
          <div className="sm:col-span-2">
            <dt className="font-bold text-ink">{T.session.material}</dt>
            <dd>
              {item.material.map((m) => m.label).join(", ")}
              {item.missing.length ? (
                <span className="text-warn-ink"> · {E.missing}{T.colon}{item.missing.map((m) => m.label).join(", ")}</span>
              ) : null}
            </dd>
          </div>
        ) : null}
      </dl>
    </>
  );
  const actions =
    onReplace || canRemove ? (
      <div className="no-print -my-1 ml-auto flex shrink-0 gap-0.5">
        {onReplace ? (
          <button
            type="button"
            onClick={() => onReplace(item.slot)}
            aria-label={E.replaceLabel(item.title)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-subtle hover:bg-surface hover:text-primary"
          >
            <RefreshCw aria-hidden className="size-4" />
            <span className="hidden sm:inline">{E.replace}</span>
          </button>
        ) : null}
        {canRemove && onRemove ? (
          <button
            type="button"
            onClick={() => onRemove(item.slot)}
            aria-label={T.session.remove(item.title)}
            className="grid size-11 place-items-center rounded-full text-subtle hover:bg-surface hover:text-danger"
          >
            <Trash2 aria-hidden className="size-4" />
          </button>
        ) : null}
      </div>
    ) : null;
  return (
    <div className="rounded-[14px] bg-fill p-3.5 print:break-inside-avoid">
      <div className="flex gap-3">
        <ExerciseIllustration spec={item.illustration} className="w-24 shrink-0 self-start sm:w-28" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {item.stationName ? <Badge tone="primary">{T.session.station}{T.colon}{item.stationName}</Badge> : null}
            <Badge tone="outline">{E.minutes(item.minutes)}</Badge>
            {actions}
          </div>
          <p className="mt-1.5 font-bold leading-snug text-ink">{item.title}</p>
          <p className="mt-0.5 text-sm leading-relaxed text-subtle">{item.summary}</p>
          <details className="text-sm text-body print:hidden">
            <summary className="inline-flex min-h-11 cursor-pointer items-center font-bold text-primary">{E.steps}</summary>
            {details}
          </details>
          <div className="mt-2 hidden text-sm text-body print:block">{details}</div>
        </div>
      </div>
    </div>
  );
}
