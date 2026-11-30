// Motorika-Assistent: deterministische Engine.
// Reine Funktionen auf der lokalisierten Bibliothek – gleicher Seed, gleiches Ergebnis.

export { normalize, fill, ageBandId } from "./text.ts";
export { matchAll, PROBLEM_LEXICON, DOMAIN_LEXICON, THEME_LEXICON } from "./lexicon.ts";
export {
  rankExercises,
  targetWeights,
  mainDomain,
  fitsAge,
  missingMaterial,
  type Criteria,
  type Relaxation,
} from "./select.ts";
export {
  EMPTY_PROFILE,
  MATERIAL_GROUPS,
  SCHOOL_LEVELS,
  TRAITS,
  materialsForPlace,
  profileAge,
  suggestDomains,
  targetDifficulty,
  traitExclusion,
  type ChildProfile,
  type GoalLevel,
  type SchoolLevel,
  type TraitId,
} from "./profile.ts";
export {
  addItem,
  composeHomework,
  composeSession,
  criteriaOf,
  DEFAULT_PARAMS,
  label,
  paramsFromProfile,
  pickTheme,
  recommendExercises,
  removeItem,
  replaceItem,
  sessionExerciseIds,
  themesForAge,
  type Recommendation,
  type Session,
  type SessionItem,
  type SessionParams,
  type SessionPhase,
} from "./session.ts";
export { findActivities, type ActivityResult } from "./activities.ts";
export {
  composeReport,
  type ComposedReport,
  type ReportAudience,
  type ReportEntry,
  type ReportInput,
} from "./report.ts";
