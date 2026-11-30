// Motorika – Illustrationen der Übungen (deterministischer SVG-Generator).
// renderIllustration(spec: { pose, props?, motion?, mirror? }, opts?: { accent?, mono?, title? }) => string
// Vollständiges SVG (viewBox 240×180, ohne ids, ohne feste Größe).

import { renderIllustration } from "./illustration";
import type { IllustrationSpec, RenderOptions } from "./types";

export { renderIllustration } from "./illustration";
export type { IllustrationSpec, Motion, Pose, PropId, RenderOptions } from "./types";
export { MOTIONS, POSES, PROP_IDS, isMotion, isPose, isPropId } from "./types";

/** Lose Daten aus der Bibliothek (Strings) in eine gültige Spezifikation überführen. */
export function toSpec(data: { pose: string; props?: readonly string[]; motion?: string; mirror?: boolean }): IllustrationSpec {
  return data as unknown as IllustrationSpec;
}

/** SVG als data:-URL (für <image> in anderen SVGs, z. B. Druckmaterial). */
export function illustrationDataUrl(spec: IllustrationSpec, opts: RenderOptions = {}): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderIllustration(spec, opts))}`;
}
