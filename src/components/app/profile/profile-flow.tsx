"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EMPTY_PROFILE, materialsForPlace, type ChildProfile } from "@/lib/engine";
import { getProfile, isValidPseudonym, normalizeProfile, saveProfile, type SavedProfile } from "@/lib/data/profiles";
import { lp } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/client";
import { useModule } from "@/lib/i18n/module";
import { profileText } from "@/lib/i18n/modules/profile";
import { useLibrary } from "@/lib/library/use-library";
import { PageHeader } from "@/components/ui/page-header";
import { ToolLoading } from "../pro-gate";
import { ProfileForm } from "./profile-form";
import { isChildTab, Proposal, type ChildTab } from "./proposal";

const FLOW_KEY = "motorika-profile-flow";

type FlowState = {
  profile: ChildProfile;
  step: number;
  mode: "form" | "result";
  savedId: string | null;
  recent: string[];
};

export function newProfile(): ChildProfile {
  return { ...EMPTY_PROFILE, materials: materialsForPlace(EMPTY_PROFILE.place) };
}

function readDraft(): FlowState | null {
  try {
    const raw = window.sessionStorage.getItem(FLOW_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Partial<FlowState>;
    return {
      profile: normalizeProfile(d.profile),
      step: typeof d.step === "number" ? Math.min(7, Math.max(0, d.step)) : 0,
      mode: d.mode === "result" ? "result" : "form",
      savedId: typeof d.savedId === "string" ? d.savedId : null,
      recent: Array.isArray(d.recent) ? d.recent.filter((x): x is string => typeof x === "string") : [],
    };
  } catch {
    return null;
  }
}

function initialState(id: string, fresh: boolean, editing: boolean): FlowState {
  const empty: FlowState = { profile: newProfile(), step: 0, mode: "form", savedId: null, recent: [] };
  if (typeof window === "undefined" || fresh) return empty;
  const draft = readDraft();
  if (id) {
    // Gespeichertes Kind: nur eine laufende Bearbeitung desselben Profils fortsetzen,
    // sonst frisch laden (siehe Effekt unten).
    return draft && draft.savedId === id && editing && draft.mode === "form" ? draft : empty;
  }
  // Ohne ID: nicht gespeicherter Entwurf (z. B. Profil ohne Kürzel)
  return draft && !draft.savedId ? draft : empty;
}

/**
 * Kinderprofil und Kinderseite:
 *   ?new=1            leeres Profil (Formular in Schritten)
 *   ?id=<Profil>      Kinderseite mit allen Reitern (&tab=<Reiter>)
 *   ?id=<Profil>&edit=1  Profil bearbeiten
 * Nach dem letzten Schritt wird ein Profil mit Kürzel automatisch gespeichert.
 */
export function ProfileFlow() {
  const sp = useSearchParams();
  const id = sp.get("id") ?? "";
  const fresh = sp.get("new") === "1";
  const editing = sp.get("edit") === "1";
  const tabParam = sp.get("tab");
  const initialTab: ChildTab = isChildTab(tabParam) ? tabParam : "uebungen";
  const T = useModule(profileText);
  const lang = useLang();
  const router = useRouter();
  const lib = useLibrary();
  const [state, setState] = useState<FlowState>(() => initialState(id, fresh, editing));
  const [loaded, setLoaded] = useState<string | null>(() => (id && initialState(id, fresh, editing).savedId === id ? id : null));
  const [missing, setMissing] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  // Gespeichertes Profil laden (asynchron)
  useEffect(() => {
    if (!id || loaded === id) return;
    let active = true;
    getProfile(id).then((saved) => {
      if (!active) return;
      setLoaded(id);
      setMissing(!saved);
      if (saved) {
        setState({
          profile: saved.profile,
          step: 0,
          mode: editing ? "form" : "result",
          savedId: saved.id,
          recent: saved.recentExercises,
        });
      }
    });
    return () => {
      active = false;
    };
  }, [id, loaded, editing]);

  // Unbekanntes oder gelöschtes Profil: zurück zur Liste
  useEffect(() => {
    if (missing) router.replace(lp(lang, "/app/"));
  }, [missing, router, lang]);

  // „?new=1“ nur für den Start: danach entfernen, damit ein Neuladen den Entwurf behält
  useEffect(() => {
    if (fresh) router.replace(lp(lang, "/app/profil/"));
  }, [fresh, router, lang]);

  // Entwurf merken (Neuladen der Seite)
  useEffect(() => {
    try {
      window.sessionStorage.setItem(FLOW_KEY, JSON.stringify(state));
    } catch {
      /* Speicher nicht verfügbar */
    }
  }, [state]);

  const scrollTop = () => {
    window.requestAnimationFrame(() => {
      topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
      topRef.current?.querySelector<HTMLElement>("h1, h2")?.focus({ preventScroll: true });
    });
  };

  if (!lib || (id && loaded !== id) || missing) return <ToolLoading />;

  const showSaved = (saved: SavedProfile) => {
    setLoaded(saved.id);
    setState((s) => ({ ...s, savedId: saved.id, profile: saved.profile, mode: "result" }));
    router.replace(lp(lang, `/app/profil/?id=${saved.id}`));
  };

  /** Letzter Schritt: mit gültigem Kürzel automatisch speichern, dann die Kinderseite zeigen. */
  const finish = () => {
    const profile = state.profile;
    const savedId = state.savedId;
    setState((s) => ({ ...s, mode: "result" }));
    scrollTop();
    if (!isValidPseudonym(profile.kuerzel)) return;
    void saveProfile(profile, savedId).then((res) => {
      if (res.ok) showSaved(res.data);
    });
  };

  return (
    <div ref={topRef} className="scroll-mt-24">
      {state.mode === "form" ? (
        <>
          <PageHeader
            backHref={lp(lang, state.savedId ? `/app/profil/?id=${state.savedId}` : "/app/")}
            backLabel={T.back}
            title={state.profile.kuerzel.trim() ? `${T.pageTitle} · ${state.profile.kuerzel.trim()}` : T.pageTitle}
            text={T.pageText}
          />
          <ProfileForm
            lib={lib}
            profile={state.profile}
            onChange={(profile) => setState((s) => ({ ...s, profile }))}
            step={state.step}
            onStep={(step) => {
              setState((s) => ({ ...s, step: Math.max(0, Math.min(7, step)) }));
              scrollTop();
            }}
            onFinish={finish}
          />
        </>
      ) : (
        <Proposal
          key={state.savedId ?? "draft"}
          lib={lib}
          profile={state.profile}
          savedId={state.savedId}
          recent={state.recent}
          initialTab={initialTab}
          onEdit={() => {
            setState((s) => ({ ...s, mode: "form", step: 7 }));
            if (state.savedId) router.replace(lp(lang, `/app/profil/?id=${state.savedId}&edit=1`));
            scrollTop();
          }}
          onSaved={showSaved}
          onPlanChange={async (ids) => {
            const next = { ...state.profile, homePlan: ids };
            setState((s) => ({ ...s, profile: { ...s.profile, homePlan: ids } }));
            if (!state.savedId) return false;
            const res = await saveProfile(next, state.savedId);
            return res.ok;
          }}
        />
      )}
    </div>
  );
}
