// Motorika – deterministischer SVG-Generator für Übungsillustrationen.
// Ohne Abhängigkeiten, ohne DOM: renderIllustration(spec, opts) liefert vollständiges <svg>-Markup.
import { type IllustrationSpec, type Motion, type Pose, type PropId, type RenderOptions, isMotion, isPose, isPropId } from "./types";
import { type Body, type Inserts, K, bbox, drawArms, drawBody, hand } from "./figure";
import { type Paint, type Pt, at, circle, ellipse, esc, f, line, makePaint, path, pt, rect } from "./paint";
import {
  type Slot, ART, BELLY_H, CAPACITY, HOLD_W, LADDER, PREFS, SEAT_H, SUPPORT_H, SUPPORT_OK, UNIVERSAL_SLOTS,
  PUSH_CUBE, boardMarks, drawBelly, drawBlindfold, drawBubblesNear, drawCloth, drawPushCube, drawCover, drawGripPencilInHand, drawJacket,
  drawLadder, drawPencilInHand, drawPillow, drawRope, drawSeat, drawSlackRope, drawSpoonInHand, drawTable, forkArt, knifeArt,
  plateArt, wallArt,
} from "./props";
import { type PoseCtx, type PoseDef, type Stage, POSE_DEFS } from "./poses";
import { motionLines } from "./motion";

export type { IllustrationSpec, Motion, Pose, PropId, RenderOptions } from "./types";
export { MOTIONS, POSES, PROP_IDS, isMotion, isPose, isPropId } from "./types";

const VIEW_W = 240;
const VIEW_H = 180;
const GROUND = 150;
const R = K.limbW / 2;

/** Nur diese Gegenstände passen in die jeweiligen Spezial-Slots. */
const ONLY: Partial<Record<Slot, readonly PropId[]>> = {
  rope: ["seil"],
  drum: ["trommel"],
  ladder: ["sprossenwand"],
  board: ["tafel"],
  jacket: ["knoepfe"],
  cutlery: ["besteck"],
  eyes: ["augenbinde"],
  pillow: ["kissen"],
  cover: ["decke"],
  foot: ["ball", "medizinball", "gymnastikball", "igelball"],
};

/** Gegenstände, die zuerst verteilt werden (z. B. Griffhilfe vor Stiften). */
const PRIORITY: Partial<Record<PropId, number>> = {
  stifthalter: -2, besteck: -2, tafel: -2, sprossenwand: -2, trommel: -1,
  // große Unterlagen vor flachen Linien (Seil, Klebeband, Kreide …)
  matte: -1, bank: -1, trampolin: -1, weichbodenmatte: -1, keilmatte: -1, schaukel: -1, wackelbrett: -1, pedalo: -1,
};

/** Arbeitsflächen liegen auf dem Tisch direkt unter den Händen. */
const SURFACE: readonly PropId[] = ["papier", "zeitung", "sensorikwanne", "schnuersenkel", "knete"];

interface Plan {
  all: Partial<Record<Slot, PropId[]>>;
  first: Partial<Record<Slot, PropId>>;
}

function plan(def: PoseDef, explicit: readonly PropId[]): Plan {
  const used: Partial<Record<Slot, number>> = {};
  const all: Partial<Record<Slot, PropId[]>> = {};
  const tablePose = def.cat === "table";
  const avail = new Set<Slot>([...def.slots, ...UNIVERSAL_SLOTS]);
  if (tablePose || explicit.includes("tisch")) avail.add("table");

  const can = (s: Slot, id: PropId): boolean => {
    if (!avail.has(s) || (used[s] ?? 0) >= CAPACITY[s]) return false;
    const only = ONLY[s];
    if (only && !only.includes(id)) return false;
    const art = ART[id];
    switch (s) {
      case "hands":
        return !used.handN && !used.handF && !!art.hands;
      case "handN":
      case "handF":
        return !used.hands && !!art.hand;
      case "between":
        return !!art.hands || id === "seil";
      case "support": {
        const ok = SUPPORT_OK[id];
        return !!art.support && (!ok || ok.includes(def.cat));
      }
      case "seat":
        return SEAT_H[id] !== undefined;
      case "belly":
        return BELLY_H[id] !== undefined;
      case "air":
        return !!art.air;
      case "table":
        return id !== "tisch";
      default:
        return true;
    }
  };
  const put = (id: PropId, s: Slot): void => {
    used[s] = (used[s] ?? 0) + 1;
    (all[s] ??= []).push(id);
  };
  const place = (id: PropId): void => {
    if (id === "tisch" && tablePose) return; // der Tisch gehört zur Pose
    const prefs: Slot[] = [...(def.prefer?.[id] ?? []), ...PREFS[id], "floorF", "floorB"];
    for (const s of prefs) {
      if (can(s, id)) {
        put(id, s);
        return;
      }
    }
    put(id, "floorF");
  };
  const ordered = explicit.map((id, i) => ({ id, i })).sort((a, b) => (PRIORITY[a.id] ?? 0) - (PRIORITY[b.id] ?? 0) || a.i - b.i);
  for (const { id } of ordered) place(id);
  for (const im of def.implicit ?? []) {
    if (explicit.includes(im.id)) continue;
    if (im.unless && used[im.unless]) continue;
    place(im.id);
  }
  const first: Partial<Record<Slot, PropId>> = {};
  for (const k of Object.keys(all) as Slot[]) first[k] = all[k]?.[0];
  return { all, first };
}

// ------------------------------------------------------------------ Hilfen

interface Span { x0: number; x1: number }

function contactSpan(bodies: readonly Body[]): Span {
  const pts: { x: number; y: number; r: number }[] = [];
  for (const b of bodies) {
    for (const p of [...b.armN, ...b.armF, ...b.legN, ...b.legF]) pts.push({ x: p.x, y: p.y + R, r: R });
    pts.push({ x: b.pelvis.x, y: b.pelvis.y + b.torsoW / 2, r: b.torsoW / 2 });
    pts.push({ x: b.neck.x, y: b.neck.y + b.torsoW / 2, r: b.torsoW / 2 });
    pts.push({ x: b.head.x, y: b.head.y + K.headR, r: K.headR * 0.6 });
  }
  const low = Math.max(...pts.map((p) => p.y));
  const sel = pts.filter((p) => p.y >= low - 3);
  return { x0: Math.min(...sel.map((p) => p.x - p.r)), x1: Math.max(...sel.map((p) => p.x + p.r)) };
}

function supportSpan(id: PropId, c: Span, pelvisX: number): Span {
  const m = (c.x0 + c.x1) / 2;
  const widen = (s: Span, min: number): Span => (s.x1 - s.x0 >= min ? s : { x0: (s.x0 + s.x1) / 2 - min / 2, x1: (s.x0 + s.x1) / 2 + min / 2 });
  switch (id) {
    case "bank":
      return widen({ x0: c.x0 - 30, x1: c.x1 + 30 }, 100);
    case "matte":
    case "decke":
      return widen({ x0: c.x0 - 14, x1: c.x1 + 14 }, 60);
    case "weichbodenmatte":
      return widen({ x0: c.x0 - 12, x1: c.x1 + 12 }, 72);
    case "keilmatte":
      return widen({ x0: c.x0 - 10, x1: c.x1 + 10 }, 66);
    case "trampolin":
      return { x0: m - 32, x1: m + 32 };
    case "kissen":
      return widen({ x0: c.x0 - 7, x1: c.x1 + 7 }, 28);
    case "zeitung":
    case "papier":
      return widen({ x0: c.x0 - 8, x1: c.x1 + 8 }, 30);
    case "reifen": {
      const h = Math.max(17, (c.x1 - c.x0) / 2 + 7);
      return { x0: m - h, x1: m + h };
    }
    case "seil":
    case "klebeband":
    case "kreide":
      return { x0: c.x0 - 26, x1: c.x1 + 34 };
    case "koordinationsleiter":
      return { x0: c.x0 - 16, x1: c.x1 + 44 };
    case "rollbrett":
      return { x0: pelvisX - 20, x1: pelvisX + 20 };
    case "wackelbrett":
      return widen({ x0: c.x0 - 6, x1: c.x1 + 6 }, 44);
    case "pedalo":
      return { x0: m - 22, x1: m + 22 };
    case "schaukel":
      return widen({ x0: c.x0 - 6, x1: c.x1 + 6 }, 30);
    default:
      return { x0: c.x0 - 10, x1: c.x1 + 10 };
  }
}

const isUp = (a: number): boolean => Math.abs(a) > 120;

function paperBall(P: Paint): string {
  return circle(0, 0, 6, P.white, P.line, 1.4) + path("M-3 -2L0 0L3 -3M-1 3L1 0L4 2", "none", P.line, 1);
}

/** Gegenstand in einer Hand (mit Sonderfällen je Gegenstand/Pose). */
function inHand(P: Paint, id: PropId, b: Body, which: "N" | "F", poseId: Pose, pencilRot: number | undefined): string {
  const h = hand(b, which);
  if (id === "stifte") return drawPencilInHand(P, h.p, pencilRot ?? 90 - h.a + 25);
  if (id === "stifthalter") return drawGripPencilInHand(P, h.p, pencilRot ?? 90 - h.a + 25);
  if (id === "loeffel") return drawSpoonInHand(P, h.p);
  if (poseId === "werfen" && (id === "zeitung" || id === "papier")) return at(h.p.x + Math.sin((h.a * Math.PI) / 180) * 5, h.p.y + Math.cos((h.a * Math.PI) / 180) * 5, paperBall(P));
  if (id === "luftballon" && isUp(h.a)) return at(h.p.x + 1, h.p.y - 16, ART.luftballon.air?.(P) ?? "");
  const art = ART[id].hand;
  let s = art ? at(h.p.x, h.p.y, art(P, h.a)) : "";
  if (id === "seifenblasen") {
    const d = { x: Math.sin((h.a * Math.PI) / 180), y: Math.cos((h.a * Math.PI) / 180) };
    s += drawBubblesNear(P, pt(h.p.x + d.x * 14 + 8, h.p.y + d.y * 14 - 10));
  }
  return s;
}

// ------------------------------------------------------------------ Hauptfunktion

/**
 * Zeichnet eine Übungsillustration (viewBox 240×180, transparenter Hintergrund).
 * Unbekannte Posen/Materialien werden toleriert (Fallback „stehen“ bzw. ignoriert).
 */
export function renderIllustration(spec: IllustrationSpec, opts: RenderOptions = {}): string {
  const P = makePaint(opts.accent ?? "#E8574D", !!opts.mono);
  const poseId: Pose = isPose(spec?.pose) ? spec.pose : "stehen";
  const motion: Motion = isMotion(spec?.motion) ? spec.motion : "none";
  const def = POSE_DEFS[poseId];
  const explicit: PropId[] = [];
  for (const p of spec?.props ?? []) if (isPropId(p) && !explicit.includes(p)) explicit.push(p);

  const pl = plan(def, explicit);
  const S = pl.first;
  const tablePose = def.cat === "table";

  const pushArt = S.push === "schaumstoffwuerfel" ? PUSH_CUBE : S.push ? ART[S.push].floor : undefined;
  const ctx: PoseCtx = {
    slot: S,
    supportH: S.support ? SUPPORT_H[S.support] ?? 0 : 0,
    seatH: S.seat ? SEAT_H[S.seat] ?? 17 : 17,
    bellyH: S.belly ? BELLY_H[S.belly] ?? 0 : 0,
    holdW: HOLD_W[S.hands ?? S.between ?? S.back ?? "ball"] ?? 16,
    obj: { w: pushArt?.w ?? 30, h: pushArt?.h ?? 30 },
  };
  const st: Stage = def.build(ctx);
  const A = st.anchors;
  const main = st.bodies[0];
  const g0 = -ctx.supportH; // Oberkante der Unterlage

  // ---------- Bühne (lokale Koordinaten, Boden y = 0)
  const back: string[] = []; // hinter allem
  const under: string[] = []; // Unterlagen, Möbel
  const fig: string[] = []; // Figuren (ggf. geneigt)
  const front: string[] = []; // vor den Figuren
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = 0;
  const grow = (a: number, b: number, top = 0): void => {
    x0 = Math.min(x0, a);
    x1 = Math.max(x1, b);
    y0 = Math.min(y0, top);
  };
  for (const b of st.bodies) {
    const bx = bbox(b);
    grow(bx.x0, bx.x1, bx.y0);
  }
  const contact = contactSpan(st.bodies);

  // Unterlage
  let tilt = "";
  if (S.support) {
    const id = S.support;
    const sp = supportSpan(id, contact, main.pelvis.x);
    under.push(ART[id].support?.(P, sp.x0, sp.x1) ?? "");
    grow(sp.x0, sp.x1, id === "schaukel" ? -30 : 0);
    if (id === "keilmatte" && def.cat === "floor") {
      const ang = (-Math.atan2(20, sp.x1 - sp.x0) * 180) / Math.PI;
      tilt = `rotate(${f(ang)} ${f((sp.x0 + sp.x1) / 2)} ${f(-10)})`;
    }
  } else if (A.line) {
    under.push(rect(contact.x0 - 34, -1.4, contact.x1 - contact.x0 + 68, 2.8, 1.4, P.soft, P.line, 1.2));
  }
  if (st.lift) under.push(ellipse((contact.x0 + contact.x1) / 2, g0, Math.max(12, (contact.x1 - contact.x0) / 2 + 4), 2.6, P.shadow));

  // Sitz, Bauchunterlage, Kopfkissen
  if (A.seat) {
    const id: PropId = S.seat ?? (def.cat === "table" ? "stuhl" : "gymnastikball");
    under.push(drawSeat(P, id, A.seat, 0));
    grow(A.seat.x - (id === "bank" ? 32 : 17), A.seat.x + 15);
  }
  if (S.belly && A.belly) {
    const bx = bbox(main);
    under.push(drawBelly(P, S.belly, A.belly, 0, [bx.x0 + 8, bx.x1 - 8]));
  }
  if (S.pillow && A.pillow) under.push(drawPillow(P, pt(A.pillow.x, main.head.y + K.headR), A.pillow.y));

  // Sprossenwand / Tafel
  if (A.ladder) {
    back.push(at(A.ladder.x, A.ladder.y, drawLadder(P)));
    grow(A.ladder.x - 32, A.ladder.x + 32, -(LADDER.rung * LADDER.rungs + 8));
  }
  if (A.board) {
    back.push(at(A.board.x, g0, ART.tafel.floor.draw(P, false)));
    if (A.boardMark) back.push(boardMarks(P, A.boardMark));
    grow(A.board.x - 30, A.board.x + 30, g0 - 102);
  }
  if (S.wallItem && A.wallItem) back.push(at(A.wallItem.x, A.wallItem.y, wallArt(P, S.wallItem)));

  // Tisch (Pose) und Gegenstände darauf
  const tableItems = [...(pl.all.table ?? [])].sort((a, b) => (SURFACE.includes(a) ? 0 : 1) - (SURFACE.includes(b) ? 0 : 1));
  if (A.table) {
    const t = A.table;
    under.push(drawTable(P, t, 0));
    if (A.plate) under.push(at(A.plate.x, A.plate.y, plateArt(P)));
    const ks = 1.2;
    let x = t.work;
    for (const id of tableItems) {
      const ta = ART[id].table ?? { w: ART[id].floor.w * 0.7, draw: (p: Paint) => at(0, 0, ART[id].floor.draw(p, false), 0.7) };
      const cx = Math.min(x, t.x2 - (ta.w * ks) / 2 - 3);
      under.push(at(cx, t.top - 3, ta.draw(P), ks));
      x = cx + (ta.w * ks) / 2 + 13;
    }
    grow(t.x1, t.x2, t.top - 10);
  }

  // Gezogen / geschoben / Ladung
  if (A.pull && S.pull) {
    const id = S.pull;
    const h = A.pull.hands;
    let cargoAt: Pt | undefined;
    if (id === "decke" || id === "tuecher" || id === "zeitung" || id === "matte") {
      under.push(drawCloth(P, A.pull.x, 44, h, g0));
      cargoAt = pt(A.pull.x + 24, g0 - 4);
      grow(A.pull.x - 4, A.pull.x + 48);
    } else if (id === "seil") {
      if (S.cargo) {
        const fa = ART[S.cargo].floor;
        front.push(path(`M${f(h.x)} ${f(h.y)}Q${f((h.x + A.pull.x) / 2)} ${f((h.y + g0) / 2 + 6)} ${f(A.pull.x + 6)} ${f(g0 - fa.h * 0.5)}`, "none", P.detail, 2.2));
        cargoAt = pt(A.pull.x + 6 + fa.w / 2, g0);
        grow(A.pull.x, A.pull.x + fa.w + 8);
      } else {
        front.push(line(h.x, h.y, h.x + 70, h.y + 10, P.detail, 2.4));
        grow(h.x, h.x + 40);
      }
    } else {
      const fa = ART[id].floor;
      under.push(at(A.pull.x + fa.w / 2, g0, fa.draw(P, false)));
      front.push(line(h.x, h.y, A.pull.x + 2, g0 - fa.h * 0.6, P.detail, 2.2));
      cargoAt = pt(A.pull.x + fa.w / 2, g0 - fa.h);
      grow(A.pull.x, A.pull.x + fa.w);
    }
    if (S.cargo && cargoAt && id !== "seil") under.push(at(cargoAt.x, cargoAt.y, ART[S.cargo].floor.draw(P, false), 0.9));
    else if (S.cargo && cargoAt) under.push(at(cargoAt.x, cargoAt.y, ART[S.cargo].floor.draw(P, false)));
  }
  if (A.push && S.push) {
    const cube = S.push === "schaumstoffwuerfel";
    const w = cube ? PUSH_CUBE.w : ART[S.push].floor.w;
    under.push(at(A.push.x + w / 2 - (cube ? 4 : 0), g0, cube ? drawPushCube(P) : ART[S.push].floor.draw(P, false)));
    grow(A.push.x, A.push.x + w);
  }

  // Gegenstände an der Figur
  const ins: Inserts = {};
  const add = (k: keyof Inserts, s: string): void => {
    ins[k] = (ins[k] ?? "") + s;
  };
  const side = main.view === "side";
  if (S.handN) {
    const s = inHand(P, S.handN, main, "N", poseId, A.pencilRot);
    add(ART[S.handN].overHand ? "top" : "preN", s);
  }
  if (S.handF) add(ART[S.handF].overHand ? "top" : "preF", inHand(P, S.handF, main, "F", poseId, A.pencilRot));
  if (S.hands) {
    const c = A.hands ?? hand(main, "N").p;
    add(side ? "preN" : "preF", at(c.x, c.y, ART[S.hands].hands?.(P, ctx.holdW) ?? ""));
  }
  if (S.cutlery) {
    add("top", at(hand(main, "N").p.x, hand(main, "N").p.y, knifeArt(P), 1.2, 58));
    add("preF", at(hand(main, "F").p.x, hand(main, "F").p.y, forkArt(P), 1.2, 70));
  }
  if (S.head && A.head) add("afterHead", at(A.head.x, A.head.y + 1.5, ART[S.head].floor.draw(P, false)));
  if (S.eyes && main.eyes !== "none") add("afterHead", drawBlindfold(P, main.head, main.roll, main.yaw, K.headR));
  if (S.back && A.back) add("top", at(A.back.x, A.back.y + 1.5, ART[S.back].floor.draw(P, false)));
  if (S.jacket && A.jacket) {
    const j = drawJacket(P, main.armN[0], main.armF[0], main.pelvis, main.armN);
    add("afterTorso", j.under);
    add("top", j.over);
  }
  if (S.between && A.between) {
    if (S.between === "seil" && st.bodies[1]) {
      add("preN", drawSlackRope(P, hand(main, "N").p, hand(st.bodies[1], "N").p));
    } else add("preN", at(A.between.x, A.between.y, ART[S.between].hands?.(P, ctx.holdW) ?? ""));
  }

  // Figuren
  const order = st.order ?? st.bodies.map((_, i) => i);
  for (const i of order) fig.push(drawBody(st.bodies[i], P, i === 0 ? ins : {}));
  if (S.cover && A.cover) fig.push(drawCover(P, A.cover.x1, A.cover.x2, A.cover.top, g0));
  for (const i of st.redrawArms ?? []) fig.push(drawArms(st.bodies[i], P));

  // Vor der Figur
  if (S.foot && A.foot) {
    const fa = ART[S.foot].floor;
    front.push(at(A.foot.x, A.foot.y, fa.draw(P, false)));
    grow(A.foot.x - fa.w / 2, A.foot.x + fa.w / 2);
  }
  if (S.catch && A.catch) {
    const c = A.catch;
    const a = ART[S.catch];
    front.push(a.air ? at(c.x, c.y, a.air(P)) : at(c.x, c.y + a.floor.h / 2, a.floor.draw(P, false)));
    front.push(line(c.x + 11, c.y - 6, c.x + 19, c.y - 11, P.motion, 2) + line(c.x + 12, c.y + 1, c.x + 21, c.y - 2, P.motion, 2));
    grow(c.x - 10, c.x + 22, c.y - 12);
  }
  if (S.drum && A.drum) front.push(at(A.drum.x, A.drum.y, ART.trommel.floor.draw(P, false)));
  if (S.rope && A.rope) {
    const low = Math.min(bbox(main).y1 + 4, g0 - 1.5);
    front.push(drawRope(P, hand(main, "N").p, hand(main, "F").p, low));
  }

  // Boden links/rechts: Packen
  interface FloorItem { id: PropId; w: number; h: number; flip: boolean; table: PropId[] }
  const mkItem = (id: PropId, flip: boolean): FloorItem => ({ id, w: ART[id].floor.w, h: ART[id].floor.h, flip, table: [] });
  const F: FloorItem[] = (pl.all.floorF ?? []).map((id) => mkItem(id, false));
  const B: FloorItem[] = (pl.all.floorB ?? []).map((id) => mkItem(id, true));
  if (!tablePose && tableItems.length) {
    const host = F.find((it) => it.id === "tisch") ?? B.find((it) => it.id === "tisch");
    if (host) host.table = tableItems;
  }
  // Große Wandobjekte nach außen
  const tall = (it: FloorItem): number => (it.h > 60 ? 1 : 0);
  F.sort((a, b) => tall(a) - tall(b));
  B.sort((a, b) => tall(a) - tall(b));
  const gap = 8;
  const sumW = (arr: FloorItem[]): number => arr.reduce((s, it) => s + it.w + gap, 0);
  const stageW = x1 - x0;
  let k = 1;
  const need = stageW + sumW(F) + sumW(B);
  if (need > 226 && F.length + B.length) {
    const itemsW = F.concat(B).reduce((s, it) => s + it.w, 0);
    k = Math.max(0.62, Math.min(1, (226 - stageW - gap * (F.length + B.length)) / itemsW));
  }
  const floorSvg: string[] = [];
  const placeItems = (arr: FloorItem[], from: number, dirn: 1 | -1): number => {
    let x = from + dirn * gap;
    for (const it of arr) {
      const w = it.w * k;
      const cx = x + (dirn * w) / 2;
      floorSvg.push(at(cx, 0, ART[it.id].floor.draw(P, it.flip), k));
      it.table.forEach((tid, i) => {
        const ta = ART[tid].table ?? { w: ART[tid].floor.w * 0.7, draw: (p: Paint) => at(0, 0, ART[tid].floor.draw(p, false), 0.7) };
        const n = it.table.length;
        floorSvg.push(at(cx + (n === 1 ? 0 : (i - (n - 1) / 2) * 18 * k), -35 * k, ta.draw(P), 0.75 * k));
      });
      y0 = Math.min(y0, -it.h * k);
      x += dirn * (w + gap);
    }
    return arr.length ? x - dirn * gap : from;
  };
  const right = placeItems(F, x1, 1);
  const left = placeItems(B, x0, -1);
  x0 = Math.min(x0, left);
  x1 = Math.max(x1, right);

  // Schwebendes (Musik, Blasen, Ballon, Tücher)
  const mb = bbox(main);
  const airSpots: Pt[] = [pt(mb.x1 + 14, mb.y0 + 12), pt(mb.x0 - 16, mb.y0 + 14)];
  if (A.catch || S.handN === "seifenblasen") airSpots.reverse();
  const airSvg: string[] = [];
  (pl.all.air ?? []).forEach((id, i) => {
    const p = airSpots[i % 2];
    airSvg.push(at(p.x, p.y, ART[id].air?.(P) ?? ""));
    grow(p.x - 14, p.x + 18, p.y - 16);
  });

  // Bewegung
  const mot = motionLines(motion, { body: main, ground: g0, lift: st.lift ?? 0, contact: [contact.x0, contact.x1], handFocus: tablePose }, P);
  if (motion === "forward") grow(mb.x0 - 30, mb.x1);
  if (motion === "rotate") grow(mb.x0 - 10, mb.x1 + 10, mb.y0 - 8);
  if (motion === "breath" || motion === "bounce") grow(contact.x0 - 18, contact.x1 + 18);

  // ---------- Einpassen und zentrieren
  const top = Math.min(y0, mb.y0) - 4;
  const s = Math.min(1, (GROUND - 6) / -top, 230 / (x1 - x0));
  const tx = VIEW_W / 2 - (s * (x0 + x1)) / 2;
  const stageTf = `translate(${f(tx)} ${GROUND})${s < 1 ? ` scale(${Math.round(s * 1000) / 1000})` : ""}`;
  const figure = tilt ? `<g transform="${tilt}">${fig.join("")}</g>` : fig.join("");
  const content =
    mot.back + back.join("") + floorSvg.join("") + under.join("") + figure + front.join("") +
    (st.decor ? st.decor(P) : "") + mot.front + airSvg.join("");

  const rx = Math.min(114, Math.max(64, ((x1 - x0) * s) / 2 + 8));
  const ground = ellipse(VIEW_W / 2, GROUND + 1.5, rx, 8.5, P.ground);
  const body = ground + `<g transform="${stageTf}">${content}</g>`;
  const inner = spec?.mirror ? `<g transform="matrix(-1 0 0 1 ${VIEW_W} 0)">${body}</g>` : body;
  const title = opts.title ? `<title>${esc(opts.title)}</title>` : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" stroke-linecap="round" stroke-linejoin="round">` +
    title + inner + `</svg>`
  );
}
