"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EMPTY_PROFILE, materialsForPlace, type ChildProfile } from "@/lib/engine";
import { getProfile, normalizeProfile, type SavedProfile } from "@/lib/data/profiles";
import { lp } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/client";
import { useModule } from "@/lib/i18n/module";
import { profileText } from "@/lib/i18n/modules/profile";
import { useLibrary } from "@/lib/library/use-library";
import { PageHeader } from "@/components/ui/page-header";
import { ToolLoading } from "../pro-gate";
import { ProfileForm } from "./profile-form";
import { Proposal } from "./proposal";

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

function initialState(id: string, fresh: boolean): FlowState {
  const empty: FlowState = { profile: newProfile(), step: 0, mode: "form", savedId: null, recent: [] };
  if (typeof window === "undefined" || fresh) return empty;
  const draft = readDraft();
  // Entwurf nur übernehmen, wenn er zum angefragten Profil passt
  if (draft && (id ? draft.savedId === id : true)) return draft;
  return empty;
}

/**
 * Einstieg des Profi-Bereichs: Kinderprofil in Schritten → Vorschlag.
 * ?id=<gespeichertes Profil> lädt ein Profil, &view=result zeigt direkt den Vorschlag,
 * ?new=1 beginnt ein leeres Profil.
 */
export function ProfileFlow() {
  const sp = useSearchParams();
  const id = sp.get("id") ?? "";
  const fresh = sp.get("new") === "1";
  const wantResult = sp.get("view") === "result";
  const T = useModule(profileText);
  const lang = useLang();
  const router = useRouter();
  const lib = useLibrary();
  const [state, setState] = useState<FlowState>(() => initialState(id, fresh));
  const [loaded, setLoaded] = useState<string | null>(() => (id && initialState(id, fresh).savedId === id ? id : null));
  const topRef = useRef<HTMLDivElement>(null);

  // Gespeichertes Profil laden (asynchron)
  useEffect(() => {
    if (!id || loaded === id) return;
    let active = true;
    getProfile(id).then((saved) => {
      if (!active) return;
      setLoaded(id);
      if (saved) {
        setState({
          profile: saved.profile,
          step: wantResult ? 7 : 0,
          mode: wantResult ? "result" : "form",
          savedId: saved.id,
          recent: saved.recentExercises,
        });
      }
    });
    return () => {
      active = false;
    };
  }, [id, loaded, wantResult]);

  // Entwurf für „Zurück“ aus anderen Werkzeugen merken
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

  if (!lib || (id && loaded !== id)) return <ToolLoading />;

  const onNew = () => {
    setState({ profile: newProfile(), step: 0, mode: "form", savedId: null, recent: [] });
    router.replace(lp(lang, "/app/profil/?new=1"));
    scrollTop();
  };

  return (
    <div ref={topRef} className="scroll-mt-24">
      {state.mode === "form" ? (
        <>
          <PageHeader
            backHref={lp(lang, "/app/")}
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
            onFinish={() => {
              setState((s) => ({ ...s, mode: "result" }));
              scrollTop();
            }}
          />
        </>
      ) : (
        <Proposal
          lib={lib}
          profile={state.profile}
          savedId={state.savedId}
          recent={state.recent}
          onEdit={() => {
            setState((s) => ({ ...s, mode: "form", step: 7 }));
            scrollTop();
          }}
          onNew={onNew}
          onSaved={(saved: SavedProfile) => {
            // Ansicht beibehalten: nicht neu laden, Vorschlag bleibt unverändert
            setLoaded(saved.id);
            setState((s) => ({ ...s, savedId: saved.id, profile: saved.profile }));
            router.replace(lp(lang, `/app/profil/?id=${saved.id}&view=result`));
          }}
        />
      )}
    </div>
  );
}
