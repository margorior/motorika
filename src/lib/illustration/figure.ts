// Kinderfigur: Skelett (Gelenkwinkel), inverse Kinematik, Zeichnung.
import { type Paint, type Pt, along, angleOf, circle, dir, f, path, poly } from "./paint";

/** Kinderproportionen (Einheiten der 240×180-ViewBox). */
export const K = {
  torso: 28,
  upper: 17,
  fore: 16,
  thigh: 20,
  shin: 20,
  foot: 5,
  headR: 12.5,
  limbW: 8.5,
  torsoSide: 15,
  torsoFront: 18,
  headGap: 2,
} as const;

export type View = "side" | "front" | "back";
export type LimbName = "armN" | "armF" | "legN" | "legF";
export type Order = "side" | "front" | "legsFront";
export type Eyes = "open" | "closed" | "none";

/** [oberes Segment, unteres Segment, (Fuß: Winkel | null = kein Fuß)] als absolute Winkel, oder explizite Punkte. */
export type LimbSpec = readonly [number, number] | readonly [number, number, number | null] | { readonly pts: readonly Pt[]; readonly foot?: number | null };

export interface Body {
  view: View;
  pelvis: Pt;
  neck: Pt;
  head: Pt;
  armN: Pt[];
  armF: Pt[];
  legN: Pt[];
  legF: Pt[];
  footN: number | null | undefined;
  footF: number | null | undefined;
  yaw: number;
  roll: number;
  eyes: Eyes;
  tone: "main" | "partner";
  torsoW: number;
  order: Order;
}

export interface BodySpec {
  view?: View;
  torso?: number;
  head?: number;
  yaw?: number;
  roll?: number;
  eyes?: Eyes;
  armN?: LimbSpec;
  armF?: LimbSpec;
  legN?: LimbSpec;
  legF?: LimbSpec;
  tone?: "main" | "partner";
  order?: Order;
}

const clone = (p: Pt): Pt => ({ x: p.x, y: p.y });

function footAngle(view: View, shin: number, which: "N" | "F", spec: number | null | undefined): number | null {
  if (spec !== undefined) return spec;
  if (view === "back") return null;
  if (view === "front") return Math.abs(shin) < 60 ? (which === "N" ? 90 : -90) : null;
  return shin >= -60 && shin <= 60 ? shin + 90 : null;
}

function chain(root: Pt, spec: LimbSpec, l1: number, l2: number): { pts: Pt[]; foot: number | null | undefined } {
  if ("pts" in spec) return { pts: [clone(root), ...spec.pts.map(clone)], foot: spec.foot };
  const a = along(root, spec[0], l1);
  const b = along(a, spec[1], l2);
  return { pts: [clone(root), a, b], foot: spec.length > 2 ? spec[2] : undefined };
}

function addFoot(b: Body, which: "N" | "F"): void {
  const leg = which === "N" ? b.legN : b.legF;
  leg.length = 3;
  const shin = angleOf(leg[1], leg[2]);
  const fa = footAngle(b.view, shin, which, which === "N" ? b.footN : b.footF);
  if (fa !== null) leg.push(along(leg[2], fa, b.view === "side" ? K.foot : 3.5));
}

export function body(s: BodySpec): Body {
  const view = s.view ?? "side";
  const ta = s.torso ?? 180;
  const tw = view === "side" ? K.torsoSide : K.torsoFront;
  const pelvis = { x: 0, y: 0 };
  const neck = along(pelvis, ta, K.torso);
  const ha = s.head ?? ta;
  const head = along(neck, ha, tw / 2 + K.headGap + K.headR);
  const lat = view === "side" ? 0 : 1;
  const right = dir(ta - 90);
  const sh = along(neck, ta + 180, 2.5);
  const shN = { x: sh.x + right.x * 6.5 * lat, y: sh.y + right.y * 6.5 * lat };
  const shF = { x: sh.x - right.x * 6.5 * lat, y: sh.y - right.y * 6.5 * lat };
  const hipN = { x: right.x * 4.5 * lat, y: right.y * 4.5 * lat };
  const hipF = { x: -right.x * 4.5 * lat, y: -right.y * 4.5 * lat };
  const side = view === "side";
  const armN = chain(shN, s.armN ?? (side ? [8, 4] : [18, 10]), K.upper, K.fore);
  const armF = chain(shF, s.armF ?? (side ? [-6, -2] : [-18, -10]), K.upper, K.fore);
  const legN = chain(hipN, s.legN ?? (side ? [0, 0] : [4, 2]), K.thigh, K.shin);
  const legF = chain(hipF, s.legF ?? (side ? [0, 0] : [-4, -2]), K.thigh, K.shin);
  const b: Body = {
    view,
    pelvis,
    neck,
    head,
    armN: armN.pts,
    armF: armF.pts,
    legN: legN.pts,
    legF: legF.pts,
    footN: legN.foot,
    footF: legF.foot,
    yaw: s.yaw ?? (view === "side" ? 0.78 : 0),
    roll: s.roll ?? 180 - ha,
    eyes: s.eyes ?? (view === "back" ? "none" : "open"),
    tone: s.tone ?? "main",
    torsoW: tw,
    order: s.order ?? (view === "side" ? "side" : "front"),
  };
  if (b.legN.length === 3) addFoot(b, "N");
  if (b.legF.length === 3) addFoot(b, "F");
  return b;
}

/** Zwei-Segment-IK; hint = Winkel, in dessen Richtung das Mittelgelenk ausweicht. */
export function ik(root: Pt, target: Pt, l1: number, l2: number, hint: number): [Pt, Pt] {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const d0 = Math.hypot(dx, dy) || 0.001;
  const d = Math.min(l1 + l2 - 0.05, Math.max(Math.abs(l1 - l2) + 0.05, d0));
  const ux = dx / d0;
  const uy = dy / d0;
  const end = { x: root.x + ux * d, y: root.y + uy * d };
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const m = { x: root.x + ux * a, y: root.y + uy * a };
  const e1 = { x: m.x - uy * h, y: m.y + ux * h };
  const e2 = { x: m.x + uy * h, y: m.y - ux * h };
  const hd = dir(hint);
  return [(e1.x - m.x) * hd.x + (e1.y - m.y) * hd.y >= 0 ? e1 : e2, end];
}

/** Gliedmaße per IK zu einem Zielpunkt führen (Hand- bzw. Knöchelmitte). */
export function reach(b: Body, limb: LimbName, target: Pt, hint: number): void {
  const pts = b[limb];
  const arm = limb === "armN" || limb === "armF";
  const [m, e] = ik(pts[0], target, arm ? K.upper : K.thigh, arm ? K.fore : K.shin, hint);
  if (arm) {
    b[limb] = [pts[0], m, e];
  } else {
    b[limb] = [pts[0], m, e];
    addFoot(b, limb === "legN" ? "N" : "F");
  }
}

export function setFoot(b: Body, which: "N" | "F", a: number | null): void {
  if (which === "N") b.footN = a;
  else b.footF = a;
  addFoot(b, which);
}

const allPts = (b: Body): Pt[] => [b.pelvis, b.neck, b.head, ...b.armN, ...b.armF, ...b.legN, ...b.legF];

export function translate(b: Body, dx: number, dy: number): Body {
  for (const p of new Set(allPts(b))) {
    p.x += dx;
    p.y += dy;
  }
  return b;
}

/** Horizontal spiegeln (für eine zweite Figur, die nach links schaut). */
export function flipX(b: Body, about = 0): Body {
  for (const p of new Set(allPts(b))) p.x = 2 * about - p.x;
  b.yaw = -b.yaw;
  b.roll = -b.roll;
  return b;
}

export interface Box { x0: number; y0: number; x1: number; y1: number }

export function bbox(b: Body, ignoreArms = false): Box {
  const r = K.limbW / 2;
  const box: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const grow = (p: Pt, rr: number) => {
    box.x0 = Math.min(box.x0, p.x - rr);
    box.x1 = Math.max(box.x1, p.x + rr);
    box.y0 = Math.min(box.y0, p.y - rr);
    box.y1 = Math.max(box.y1, p.y + rr);
  };
  for (const p of [...(ignoreArms ? [] : [...b.armN, ...b.armF]), ...b.legN, ...b.legF]) grow(p, r);
  grow(b.pelvis, b.torsoW / 2);
  grow(b.neck, b.torsoW / 2);
  grow(b.head, K.headR);
  return box;
}

/** Senkrecht so verschieben, dass der tiefste Punkt auf groundY liegt; optional Becken auf x. */
export function settle(b: Body, groundY: number, x?: number, ignoreArms = false): Body {
  const box = bbox(b, ignoreArms);
  return translate(b, x === undefined ? 0 : x - b.pelvis.x, groundY - box.y1);
}

export const hand = (b: Body, which: "N" | "F"): { p: Pt; a: number } => {
  const arm = which === "N" ? b.armN : b.armF;
  return { p: arm[arm.length - 1], a: angleOf(arm[arm.length - 2], arm[arm.length - 1]) };
};

export const headTop = (b: Body): Pt => along(b.head, 180 - b.roll, K.headR);

/** Punkt auf der Oberseite des Rumpfs (t = 0 Becken … 1 Hals). */
export function torsoTop(b: Body, t = 0.5): Pt {
  const a = angleOf(b.pelvis, b.neck);
  let n = dir(a + 90);
  if (n.y > 0) n = { x: -n.x, y: -n.y };
  const m = { x: b.pelvis.x + (b.neck.x - b.pelvis.x) * t, y: b.pelvis.y + (b.neck.y - b.pelvis.y) * t };
  return { x: m.x + n.x * (b.torsoW / 2), y: m.y + n.y * (b.torsoW / 2) };
}

/** Unterkante des Rumpfs (Mitte). */
export function torsoBottom(b: Body): Pt {
  const t = torsoTop(b);
  const m = { x: (b.pelvis.x + b.neck.x) / 2, y: (b.pelvis.y + b.neck.y) / 2 };
  return { x: 2 * m.x - t.x, y: 2 * m.y - t.y };
}

export interface Inserts {
  preF?: string;
  preN?: string;
  afterTorso?: string;
  afterHead?: string;
  top?: string;
}

export function drawBody(b: Body, P: Paint, ins: Inserts = {}): string {
  const t = b.tone === "main" ? P.main : P.partner;
  const lw = K.limbW;
  const part = (pts: Pt[], w: number, far: boolean): string =>
    poly(pts, far ? t.underFar : t.under, w + (far && !P.mono ? 2 : t.pad)) + poly(pts, far ? t.far : t.near, w);
  const farTone = b.view === "side";
  const armF = (ins.preF ?? "") + part(b.armF, lw, farTone);
  const armN = (ins.preN ?? "") + part(b.armN, lw, false);
  const legF = part(b.legF, lw, farTone);
  const legN = part(b.legN, lw, false);
  const torso = part([b.pelvis, b.neck], b.torsoW, false) + (ins.afterTorso ?? "");
  const head = drawHead(b, P) + (ins.afterHead ?? "");
  let out: string[];
  if (b.order === "side") out = [armF, legF, legN, torso, head, armN];
  else if (b.order === "legsFront") out = [torso, legF, legN, head, armF, armN];
  else out = [legF, legN, torso, head, armF, armN];
  return `<g>${out.join("")}${ins.top ?? ""}</g>`;
}

/** Nur die Arme (z. B. erneut über einer anderen Figur). */
export function drawArms(b: Body, P: Paint): string {
  const t = b.tone === "main" ? P.main : P.partner;
  const far = b.view === "side";
  const part = (pts: Pt[], isFar: boolean): string =>
    poly(pts, isFar ? t.underFar : t.under, K.limbW + (isFar && !P.mono ? 2 : t.pad)) + poly(pts, isFar ? t.far : t.near, K.limbW);
  return `<g>${part(b.armF, far)}${part(b.armN, false)}</g>`;
}

function drawHead(b: Body, P: Paint): string {
  const t = b.tone === "main" ? P.main : P.partner;
  const R = K.headR;
  let s = circle(b.head.x, b.head.y, R + t.pad / 2, t.under) + circle(b.head.x, b.head.y, R, t.near);
  if (b.eyes === "none") return s;
  const yaw = b.yaw;
  const cx = yaw * R * 0.42;
  const cy = -R * 0.04;
  const sp = R * 0.25 * (1 - 0.3 * Math.abs(yaw));
  const r = (b.roll * Math.PI) / 180;
  const rot = (x: number, y: number): Pt => ({
    x: b.head.x + x * Math.cos(r) - y * Math.sin(r),
    y: b.head.y + x * Math.sin(r) + y * Math.cos(r),
  });
  for (const ex of [cx - sp, cx + sp]) {
    if (b.eyes === "open") {
      const p = rot(ex, cy);
      s += circle(p.x, p.y, 1.75, t.eye);
    } else {
      const a = rot(ex - 2, cy);
      const c = rot(ex, cy + 1.8);
      const e = rot(ex + 2, cy);
      s += path(`M${f(a.x)} ${f(a.y)}Q${f(c.x)} ${f(c.y)} ${f(e.x)} ${f(e.y)}`, "none", t.eye, 1.3);
    }
  }
  return s;
}
