"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Pencil, Trash2, UserRound } from "lucide-react";
import { deleteProfile, listProfiles, profilesAreLocal, type SavedProfile } from "@/lib/data/profiles";
import { formatDate, lp } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/client";
import { useModule } from "@/lib/i18n/module";
import { profileText } from "@/lib/i18n/modules/profile";
import { ButtonLink } from "@/components/ui/button";

/** Startkarte „Neues Kinderprofil“ und Liste „Meine Kinder“ (Dashboard). */
export function SavedProfiles() {
  const T = useModule(profileText);
  const S = T.saved;
  const lang = useLang();
  const [list, setList] = useState<SavedProfile[] | null>(null);
  const [local, setLocal] = useState(false);

  useEffect(() => {
    let active = true;
    listProfiles().then((res) => {
      if (!active) return;
      setLocal(profilesAreLocal());
      setList(res.ok ? res.data : []);
    });
    return () => {
      active = false;
    };
  }, []);

  const remove = (p: SavedProfile) => {
    if (!window.confirm(S.confirm(p.pseudonym))) return;
    deleteProfile(p.id).then((ok) => {
      if (ok) setList((l) => (l ?? []).filter((x) => x.id !== p.id));
    });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] [&>*]:min-w-0">
      <section className="flex flex-col justify-between gap-4 rounded-[22px] bg-ink p-6 text-white shadow-raised">
        <div>
          <span className="grid size-12 place-items-center rounded-[14px] bg-white/15">
            <UserRound aria-hidden className="size-6" />
          </span>
          <h2 className="mt-4 text-2xl font-extrabold leading-tight">{S.start}</h2>
          <p className="mt-2 text-sm leading-relaxed text-white/85">{S.startText}</p>
        </div>
        <ButtonLink href={lp(lang, "/app/profil/?new=1")} size="lg" className="self-start">
          {S.start}
          <ArrowRight aria-hidden className="size-5" />
        </ButtonLink>
      </section>

      <section aria-labelledby="saved-profiles-title" className="rounded-[22px] bg-surface p-5 shadow-soft">
        <h2 id="saved-profiles-title" className="text-lg font-extrabold">
          {S.title}
        </h2>
        <p className="mt-1 text-sm text-muted">{S.text}</p>
        {local ? <p className="mt-1 text-xs font-semibold text-subtle">{S.local}</p> : null}
        {list === null ? null : list.length === 0 ? (
          <p className="mt-4 rounded-[14px] bg-fill p-4 text-sm text-subtle">{S.empty}</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {list.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-2 py-2.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-extrabold text-primary">
                  {p.pseudonym.replace(/[^A-ZÄÖÜ]/g, "").slice(0, 2)}
                </span>
                <span className="min-w-0 flex-1 basis-40">
                  <span className="block font-bold text-ink">
                    {p.pseudonym} · {T.child.years(p.profile.ageYears)}
                  </span>
                  <span className="block text-xs text-muted">{S.updated(formatDate(p.updatedAt, lang))}</span>
                </span>
                <span className="flex w-full shrink-0 justify-end gap-1 sm:w-auto">
                  <Link
                    href={lp(lang, `/app/profil/?id=${p.id}&view=result`)}
                    aria-label={S.openLabel(p.pseudonym)}
                    className="inline-flex min-h-11 items-center gap-1 rounded-full bg-primary-soft px-3 text-sm font-bold text-primary hover:bg-coral hover:text-ink"
                  >
                    {S.open}
                    <ArrowRight aria-hidden className="size-4" />
                  </Link>
                  <Link
                    href={lp(lang, `/app/profil/?id=${p.id}`)}
                    aria-label={S.editLabel(p.pseudonym)}
                    className="grid size-11 place-items-center rounded-full text-subtle hover:bg-fill hover:text-ink"
                  >
                    <Pencil aria-hidden className="size-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(p)}
                    aria-label={S.removeLabel(p.pseudonym)}
                    className="grid size-11 place-items-center rounded-full text-subtle hover:bg-danger-soft hover:text-danger"
                  >
                    <Trash2 aria-hidden className="size-4" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
