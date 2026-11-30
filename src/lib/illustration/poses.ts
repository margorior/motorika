// Posen: Skelett je Pose (Blick nach rechts, Boden bei y = 0) und Ankerpunkte für Gegenstände.
import type { Pose, PropId } from "./types";
import {
  type Body, type BodySpec, K, bbox, body, flipX, hand, headTop, reach, settle, torsoBottom, torsoTop, translate,
} from "./figure";
import { type Paint, type Pt, line, pt } from "./paint";
import { type PoseCat, type Slot, BOARD, LADDER } from "./props";

const R = K.limbW / 2;
const UP = [180, 180] as const;

export interface PoseCtx {
  slot: Partial<Record<Slot, PropId>>;
  /** Anhebung durch eine Unterlage unter der Figur */
  supportH: number;
  /** Sitzhöhe (Oberkante der Sitzfläche) */
  seatH: number;
  /** Höhe einer Unterlage unter dem Bauch */
  bellyH: number;
  /** Abstand der Hände für einen beidhändig gehaltenen Gegenstand */
  holdW: number;
  /** Größe eines geschobenen Gegenstands */
  obj: { w: number; h: number };
}

export interface TableAnchor { x1: number; x2: number; top: number; legInset: number; work: number }

export interface Anchors {
  head?: Pt;
  back?: Pt;
  foot?: Pt;
  catch?: Pt;
  hands?: Pt;
  between?: Pt;
  drum?: Pt;
  seat?: Pt;
  belly?: Pt;
  pillow?: Pt;
  cover?: { x1: number; x2: number; top: number };
  table?: TableAnchor;
  ladder?: Pt;
  board?: Pt;
  boardMark?: Pt;
  wallItem?: Pt;
  rope?: boolean;
  pull?: { hands: Pt; x: number };
  push?: { x: number };
  plate?: Pt;
  jacket?: boolean;
  line?: boolean;
  /** Drehung eines Stifts in der nahen Hand (Grad) */
  pencilRot?: number;
}

export interface Stage {
  /** [0] = Hauptfigur */
  bodies: Body[];
  anchors: Anchors;
  /** Sprunghöhe (Schatten am Boden) */
  lift?: number;
  /** Zeichenreihenfolge der Figuren (Standard: Reihenfolge in bodies) */
  order?: number[];
  /** Arme dieser Figuren werden zuletzt nochmals gezeichnet */
  redrawArms?: number[];
  decor?: (P: Paint) => string;
}

export interface PoseDef {
  cat: PoseCat;
  slots: readonly Slot[];
  prefer?: Partial<Record<PropId, readonly Slot[]>>;
  /** Wird ergänzt, wenn nicht vorhanden (und der Slot `unless` frei ist). */
  implicit?: ReadonlyArray<{ id: PropId; unless?: Slot }>;
  build: (c: PoseCtx) => Stage;
}

// ------------------------------------------------------------------ Helfer

function holdFront(b: Body, c: Pt, w: number): void {
  reach(b, "armN", pt(c.x + w / 2 + 1.5, c.y), 90);
  reach(b, "armF", pt(c.x - w / 2 - 1.5, c.y), -90);
}

function holdSide(b: Body, c: Pt, w: number): void {
  reach(b, "armN", pt(c.x - w * 0.15, c.y + 1.5), 0);
  reach(b, "armF", pt(c.x + w * 0.1, c.y - 1.5), 0);
}

const one = (b: Body, anchors: Anchors = {}, extra: Partial<Stage> = {}): Stage => ({ bodies: [b], anchors, ...extra });

function frontStand(c: PoseCtx, spec: BodySpec): Body {
  const b = body({ view: "front", legN: [5, 2], legF: [-5, -2], ...spec });
  settle(b, -c.supportH);
  return b;
}

function seated(c: PoseCtx, o: { torso?: number; head?: number; roll?: number }): Body {
  const sh = c.seatH;
  const b = body({ torso: o.torso ?? 178, head: o.head, roll: o.roll, legN: [90, 0], legF: [88, 2], armN: UP, armF: UP });
  translate(b, 0, -(sh + K.torsoSide / 2));
  const fx = sh > 25 ? 15 : 21;
  reach(b, "legN", pt(fx, -R), 115);
  reach(b, "legF", pt(fx - 3, -R), 115);
  return b;
}

function tableFor(b: Body, work: number): TableAnchor {
  return { x1: b.pelvis.x + 15, x2: b.pelvis.x + 94, top: b.pelvis.y - 13, legInset: 19, work: b.pelvis.x + work };
}

function crossLegged(c: PoseCtx, extra: BodySpec = {}): Body {
  const b = body({
    view: "front",
    order: "legsFront",
    legN: { pts: [pt(21, 4), pt(-6, 9)], foot: null },
    legF: { pts: [pt(-21, 4), pt(6, 10.5)], foot: null },
    armN: UP,
    armF: UP,
    ...extra,
  });
  settle(b, -c.supportH, undefined, true);
  return b;
}

/** Bauchlage, ruhig (auch für die Massage zu zweit). */
function prone(c: PoseCtx, tone: "main" | "partner" = "main", pillowUnder = false): Body {
  const b = body({
    tone,
    torso: 91,
    head: pillowUnder ? 110 : 102,
    eyes: "closed",
    yaw: 0,
    legN: [-90, -91, -150],
    legF: [-92, -92, -150],
    armN: [-80, -86],
    armF: [-84, -88],
  });
  settle(b, -c.supportH);
  return b;
}

function supine(c: PoseCtx, extra: BodySpec): Body {
  const b = body({ torso: -90, head: c.slot.pillow ? -114 : -104, ...extra });
  settle(b, -c.supportH, undefined, true);
  return b;
}

// ------------------------------------------------------------------ Posen

const STAND_SLOTS: readonly Slot[] = ["support", "handN", "handF", "hands", "head"];

export const POSE_DEFS: Record<Pose, PoseDef> = {
  stehen: {
    cat: "stand",
    slots: STAND_SLOTS,
    prefer: { kreide: ["handN", "support"] },
    build(c) {
      const b = frontStand(c, { armN: c.slot.handN ? [40, 62] : [17, 9], armF: c.slot.handF ? [-40, -62] : [-17, -9] });
      const a: Anchors = { head: headTop(b) };
      if (c.slot.hands) {
        a.hands = pt(b.pelvis.x, b.neck.y + 20);
        holdFront(b, a.hands, c.holdW);
      }
      return one(b, a);
    },
  },

  arme_hoch: {
    cat: "stand",
    slots: ["support", "handN", "handF", "head"],
    prefer: { gymnastikball: ["floorF"], medizinball: ["floorF"] },
    build(c) {
      const b = frontStand(c, { armN: [150, 164], armF: [-150, -164] });
      return one(b, { head: headTop(b) });
    },
  },

  einbein: {
    cat: "stand",
    slots: STAND_SLOTS,
    build(c) {
      const b = body({ legF: [0, 0], legN: [84, 4], armN: c.slot.handN ? [72, 100] : [112, 98], armF: [-112, -98] });
      settle(b, -c.supportH);
      const a: Anchors = { head: headTop(b) };
      if (c.slot.hands) {
        a.hands = pt(b.neck.x + 20, b.neck.y + 20);
        holdSide(b, a.hands, c.holdW);
      }
      return one(b, a);
    },
  },

  balancieren: {
    cat: "stand",
    slots: ["support", "handN", "handF", "head"],
    prefer: { sandsaeckchen: ["head", "handN"], kissen: ["support"], tuecher: ["handN"] },
    build(c) {
      const b = body({ head: 177, legN: [16, 4], legF: [-12, -16], armN: c.slot.handN ? [100, 104] : [120, 102], armF: [-120, -102] });
      settle(b, -c.supportH);
      return one(b, { head: headTop(b), line: true });
    },
  },

  gehen: {
    cat: "stand",
    slots: STAND_SLOTS,
    prefer: { sandsaeckchen: ["head", "handN"] },
    build(c) {
      const b = body({
        torso: 177,
        legN: [22, 6],
        legF: [-20, -30],
        armN: c.slot.handN ? [40, 75] : [-26, -10],
        armF: c.slot.handF ? [32, 82] : [26, 50],
      });
      settle(b, -c.supportH);
      const a: Anchors = { head: headTop(b) };
      if (c.slot.hands) {
        a.hands = pt(b.neck.x + 18, b.neck.y + 22);
        holdSide(b, a.hands, c.holdW);
      }
      return one(b, a);
    },
  },

  laufen: {
    cat: "stand",
    slots: ["support", "handN", "handF"],
    build(c) {
      const b = body({ torso: 166, head: 172, legN: [70, 8], legF: [-38, -105], armN: c.slot.handN ? [50, 100] : [-55, 25], armF: [55, 145] });
      settle(b, -c.supportH);
      return one(b, {});
    },
  },

  springen: {
    cat: "stand",
    slots: ["support", "handN", "handF", "rope"],
    build(c) {
      const rope = !!c.slot.rope;
      const lift = 12;
      const b = body({
        view: "front",
        legN: [26, -4],
        legF: [-26, 4],
        armN: rope ? [34, 14] : [148, 162],
        armF: rope ? [-34, -14] : [-148, -162],
      });
      settle(b, -c.supportH - lift);
      return one(b, { rope }, { lift });
    },
  },

  huepfen_einbein: {
    cat: "stand",
    slots: ["support", "handN", "handF"],
    prefer: { kreide: ["support"], sandsaeckchen: ["handN", "floorF"] },
    build(c) {
      const lift = 8;
      const b = body({ torso: 175, legF: [14, -6], legN: [26, -96], armN: c.slot.handN ? [50, 95] : [40, 115], armF: [-35, 5] });
      settle(b, -c.supportH - lift);
      return one(b, {}, { lift });
    },
  },

  krabbeln: {
    cat: "floor",
    slots: ["support", "back", "cover"],
    prefer: { kissen: ["back", "support"], sandsaeckchen: ["back"], kuscheltier: ["back"], decke: ["cover", "support"], bank: ["support"] },
    build(c) {
      const b = body({ torso: 106, head: 118, roll: 24, legN: [0, -90, null], legF: [5, -88, null], armN: UP, armF: UP });
      settle(b, -c.supportH, undefined, true);
      const gy = -c.supportH - R;
      reach(b, "armN", pt(b.neck.x + 7, gy), -90);
      reach(b, "armF", pt(b.neck.x + 2, gy), -90);
      const box = bbox(b);
      return one(b, { back: torsoTop(b, 0.45), cover: { x1: box.x0 - 3, x2: b.neck.x + 6, top: torsoTop(b, 0.7).y - 5 } });
    },
  },

  robben: {
    cat: "floor",
    slots: ["support"],
    build(c) {
      const b = body({ torso: 95, head: 110, roll: 34, legN: [-80, -92, null], legF: [-84, -90, null], armN: UP, armF: UP });
      settle(b, -c.supportH, undefined, true);
      const gy = -c.supportH - R;
      reach(b, "armN", pt(b.neck.x + 31, gy), 180);
      reach(b, "armF", pt(b.neck.x + 25, gy), 180);
      return one(b, {});
    },
  },

  baerengang: {
    cat: "floor",
    slots: ["support", "back"],
    build(c) {
      const b = body({ torso: 64, head: 92, roll: 10, legN: [16, 8], legF: [10, 2], armN: UP, armF: UP });
      settle(b, -c.supportH, undefined, true);
      const gy = -c.supportH - R;
      reach(b, "armN", pt(b.neck.x + 16, gy), 90);
      reach(b, "armF", pt(b.neck.x + 10, gy), 90);
      return one(b, { back: torsoTop(b, 0.4) });
    },
  },

  krebsgang: {
    cat: "floor",
    slots: ["support", "back"],
    build(c) {
      const b = body({ torso: -118, head: -100, legN: [106, 4], legF: [100, -2], armN: UP, armF: UP });
      settle(b, -c.supportH, undefined, true);
      const gy = -c.supportH - R;
      reach(b, "armN", pt(b.neck.x - 6, gy), -90);
      reach(b, "armF", pt(b.neck.x - 1, gy), -90);
      return one(b, { back: torsoTop(b, 0.4) });
    },
  },

  schubkarre: {
    cat: "floor",
    slots: ["support"],
    build(c) {
      const a = body({ torso: 70, head: 92, roll: 6, legN: [-110, -110, null], legF: [-114, -114, null], armN: [2, 0], armF: [-3, 0] });
      settle(a, -c.supportH, 0);
      const p = body({ tone: "partner", torso: 176, legN: [10, 4], legF: [-10, -12], armN: [80, 80], armF: [80, 80] });
      settle(p, -c.supportH, a.legN[2].x - 25);
      reach(p, "armN", a.legN[2], 0);
      reach(p, "armF", a.legF[2], 0);
      return { bodies: [a, p], anchors: {} };
    },
  },

  sitzen_boden: {
    cat: "sit",
    slots: ["support", "handN", "handF", "hands"],
    prefer: { igelball: ["handN"], kissen: ["support"], rollbrett: ["support"] },
    build(c) {
      const b = body({ torso: 188, head: 182, legN: [80, 88, 172], legF: [83, 90, 174], armN: UP, armF: UP });
      settle(b, -c.supportH, undefined, true);
      const gy = -c.supportH - R;
      reach(b, "armF", pt(b.pelvis.x - 15, gy), -90);
      const a: Anchors = {};
      if (c.slot.hands) {
        a.hands = pt(b.pelvis.x + 22, b.neck.y + 22);
        holdSide(b, a.hands, c.holdW);
      } else if (c.slot.handN) reach(b, "armN", pt(b.pelvis.x + 25, b.neck.y + 16), 0);
      else reach(b, "armN", pt(b.legN[1].x - 2, b.legN[1].y - 6), 0);
      return one(b, a);
    },
  },

  schneidersitz: {
    cat: "sit",
    slots: ["support", "handN", "hands", "drum"],
    prefer: { kissen: ["support"], rollbrett: ["support"], trommel: ["drum"] },
    build(c) {
      const b = crossLegged(c);
      const a: Anchors = {};
      if (c.slot.drum) return drumScene(c, b);
      if (c.slot.hands) {
        a.hands = pt(b.pelvis.x, b.pelvis.y - 4);
        holdFront(b, a.hands, c.holdW);
      } else {
        reach(b, "armN", c.slot.handN ? pt(b.pelvis.x + 26, b.neck.y + 12) : pt(b.legN[1].x - 1.5, b.legN[1].y - 4), 90);
        reach(b, "armF", pt(b.legF[1].x + 1.5, b.legF[1].y - 4), -90);
      }
      return one(b, a);
    },
  },

  sitzen_tisch: {
    cat: "table",
    slots: ["seat", "handN", "hands"],
    build(c) {
      const b = seated(c, { torso: 178, head: 168, roll: 10 });
      const t = tableFor(b, 30);
      const a: Anchors = { table: t, seat: pt(b.pelvis.x - 1, b.pelvis.y + K.torsoSide / 2) };
      if (c.slot.hands) {
        a.hands = pt(b.pelvis.x + 27, b.neck.y + 18);
        holdSide(b, a.hands, c.holdW);
      } else {
        reach(b, "armN", pt(t.work, t.top - 4), 0);
        reach(b, "armF", pt(t.work + 9, t.top - 4), 0);
      }
      return one(b, a);
    },
  },

  knien: {
    cat: "sit",
    slots: ["support", "handN", "handF", "hands", "head"],
    prefer: { rollbrett: ["support"], kissen: ["support"] },
    build(c) {
      const b = body({ legN: [0, -90], legF: [4, -88], armN: c.slot.handN ? [55, 95] : [14, 8], armF: c.slot.handF ? [45, 85] : [-10, -4] });
      settle(b, -c.supportH);
      const a: Anchors = { head: headTop(b) };
      if (c.slot.hands) {
        a.hands = pt(b.pelvis.x + 20, b.neck.y + 20);
        holdSide(b, a.hands, c.holdW);
      }
      return one(b, a);
    },
  },

  bauchlage_flieger: {
    cat: "floor",
    slots: ["support", "belly", "handN", "back"],
    build(c) {
      const b = body({ torso: 93, head: 110, roll: 40, legN: [-95, -100, null], legF: [-97, -103, null], armN: [113, 106], armF: [117, 110] });
      settle(b, -c.supportH - c.bellyH);
      return one(b, { belly: torsoBottom(b), back: torsoTop(b, 0.45) });
    },
  },

  rueckenlage: {
    cat: "floor",
    slots: ["support", "pillow", "back", "cover", "hands"],
    prefer: { decke: ["support", "cover"], papier: ["support"], sandsaeckchen: ["back"], kuscheltier: ["back"], kissen: ["pillow", "support"] },
    build(c) {
      const b = supine(c, { armN: [74, 86], armF: [80, 90], legN: UP, legF: UP });
      const gy = -c.supportH - R;
      reach(b, "legN", pt(b.pelvis.x + 24, gy), 150);
      reach(b, "legF", pt(b.pelvis.x + 21, gy), 150);
      const a: Anchors = { back: torsoTop(b, 0.4), pillow: pt(b.head.x, -c.supportH) };
      if (c.slot.hands) {
        const sh = b.armN[0];
        a.hands = pt(sh.x + 11, sh.y - 31);
        holdFront(b, pt(a.hands.x, a.hands.y + 4), c.holdW);
      }
      a.cover = { x1: b.pelvis.x - 20, x2: b.legN[2].x + 8, top: Math.min(b.legN[1].y, b.legF[1].y) - R - 3 };
      return one(b, a);
    },
  },

  rollen: {
    cat: "floor",
    slots: ["support"],
    build(c) {
      const b = body({ torso: -90, head: -104, yaw: 0, legN: [88, 90, null], legF: [92, 91, null], armN: [-114, -100], armF: [-120, -106] });
      settle(b, -c.supportH);
      return one(b, {});
    },
  },

  werfen: {
    cat: "stand",
    slots: ["support", "handN", "handF"],
    prefer: {
      zeitung: ["handN"], papier: ["handN"], sandsaeckchen: ["handN"], ball: ["handN"], igelball: ["handN"], medizinball: ["handN"],
      reifen: ["floorF"], becher: ["floorF"], kegel: ["floorF"], schaumstoffwuerfel: ["floorF"],
    },
    build(c) {
      const b = body({ torso: 182, head: 178, legN: [24, 8], legF: [-22, -16], armN: [-120, -160], armF: [92, 86] });
      settle(b, -c.supportH);
      return one(b, {});
    },
  },

  fangen: {
    cat: "stand",
    slots: ["support", "catch", "handF"],
    prefer: { ball: ["catch"], luftballon: ["catch"], tuecher: ["catch"], sandsaeckchen: ["catch"], igelball: ["catch"], medizinball: ["catch"] },
    build(c) {
      const b = body({ torso: 176, head: 170, legN: [12, 3], legF: [-10, -8], armN: [76, 100], armF: [82, 108] });
      settle(b, -c.supportH);
      const h = hand(b, "N").p;
      return one(b, { catch: pt(h.x + 14, h.y - 10) });
    },
  },

  kicken: {
    cat: "stand",
    slots: ["support", "foot"],
    prefer: { ball: ["foot"], medizinball: ["foot"], gymnastikball: ["foot"] },
    build(c) {
      const b = body({ torso: 186, head: 180, legF: [-3, 0], legN: [52, 74, 160], armN: [-55, -30], armF: [65, 88] });
      settle(b, -c.supportH);
      const toe = b.legN[b.legN.length - 1];
      return one(b, { foot: pt(toe.x + 11, -c.supportH) });
    },
  },

  sitzball: {
    cat: "sit",
    slots: ["seat", "handN", "handF", "hands"],
    implicit: [{ id: "gymnastikball", unless: "seat" }],
    build(c) {
      const b = seated(c, { torso: 180 });
      const a: Anchors = { seat: pt(b.pelvis.x - 1, b.pelvis.y + K.torsoSide / 2) };
      if (c.slot.hands) {
        a.hands = pt(b.pelvis.x + 20, b.neck.y + 20);
        holdSide(b, a.hands, c.holdW);
      } else {
        reach(b, "armN", pt(b.armN[0].x + 30, b.armN[0].y - 6), 0);
        reach(b, "armF", pt(b.armF[0].x - 30, b.armF[0].y - 6), 0);
      }
      return one(b, a);
    },
  },

  hocke: {
    cat: "sit",
    slots: ["support", "handN", "handF", "hands"],
    build(c) {
      const b = body({ torso: 166, head: 172, roll: 6, legN: UP, legF: UP, armN: c.slot.handN ? [62, 88] : [74, 94], armF: [70, 92] });
      reach(b, "legN", pt(15, 13), 70);
      reach(b, "legF", pt(11, 13.5), 70);
      settle(b, -c.supportH);
      const a: Anchors = {};
      if (c.slot.hands) {
        a.hands = pt(b.pelvis.x + 26, b.pelvis.y - 4);
        holdSide(b, a.hands, c.holdW);
      }
      return one(b, a);
    },
  },

  dehnen: {
    cat: "sit",
    slots: ["support"],
    prefer: { kissen: ["support"] },
    build(c) {
      // Sitzende Vorbeuge: Beine lang, Hände Richtung Zehen
      const b = body({ torso: 146, head: 134, roll: 34, legN: [87, 90, 172], legF: [89, 91, 174], armN: UP, armF: UP });
      settle(b, -c.supportH, undefined, true);
      const toe = b.legN[b.legN.length - 1];
      reach(b, "armN", pt(toe.x + 1, toe.y - 3), 180);
      reach(b, "armF", pt(toe.x - 3, toe.y - 2), 180);
      return one(b, {});
    },
  },

  partner: {
    cat: "stand",
    slots: ["support", "between"],
    prefer: { ball: ["between"], luftballon: ["between"], tuecher: ["between"], reifen: ["between"], seil: ["between"], gymnastikball: ["between"], medizinball: ["between"], kissen: ["between"], zeitung: ["between"] },
    build(c) {
      const w = c.slot.between ? c.holdW : 0;
      const mk = (tone: "main" | "partner") => body({ tone, torso: 177, head: 174, legN: [12, 4], legF: [-10, -8], armN: [70, 80], armF: [74, 84] });
      const a = mk("main");
      settle(a, -c.supportH, 0);
      const gap = 50 + w;
      const p = flipX(mk("partner"));
      settle(p, -c.supportH, gap);
      const mx = gap / 2;
      const hy = a.neck.y + 18;
      reach(a, "armN", pt(mx - w / 2 - 1.5, hy), 0);
      reach(a, "armF", pt(mx - w / 2 + 0.5, hy - 2), 0);
      reach(p, "armN", pt(mx + w / 2 + 1.5, hy), 0);
      reach(p, "armF", pt(mx + w / 2 - 0.5, hy - 2), 0);
      return { bodies: [a, p], anchors: { between: pt(mx, hy) } };
    },
  },

  malen_tisch: {
    cat: "table",
    slots: ["seat", "handN"],
    prefer: { stifthalter: ["handN"], stifte: ["handN", "table"], kreide: ["handN"], papier: ["table"] },
    implicit: [{ id: "papier" }, { id: "stifte", unless: "handN" }],
    build(c) {
      const b = seated(c, { torso: 168, head: 148, roll: 30 });
      const t = tableFor(b, 32);
      reach(b, "armN", pt(t.work - 1, t.top - 12), 0);
      reach(b, "armF", pt(t.work + 12, t.top - 4), 0);
      return one(b, { table: t, seat: pt(b.pelvis.x - 1, b.pelvis.y + K.torsoSide / 2), pencilRot: 62 });
    },
  },

  schneiden: {
    cat: "table",
    slots: ["seat", "handN", "handF"],
    prefer: { schere: ["handN"], papier: ["handF"] },
    implicit: [{ id: "schere" }, { id: "papier" }],
    build(c) {
      const b = seated(c, { torso: 176, head: 158, roll: 16 });
      const t = tableFor(b, 34);
      reach(b, "armF", pt(b.pelvis.x + 30, b.neck.y + 16), 0);
      reach(b, "armN", pt(b.pelvis.x + 23, b.neck.y + 21), 0);
      return one(b, { table: t, seat: pt(b.pelvis.x - 1, b.pelvis.y + K.torsoSide / 2) });
    },
  },

  faedeln: {
    cat: "table",
    slots: ["seat", "hands"],
    prefer: { perlen: ["hands", "table"], schnuersenkel: ["hands", "table"] },
    implicit: [{ id: "perlen", unless: "hands" }],
    build(c) {
      const b = seated(c, { torso: 176, head: 156, roll: 22 });
      const t = tableFor(b, 34);
      const h = pt(b.pelvis.x + 26, b.neck.y + 20);
      reach(b, "armN", pt(h.x - 4, h.y), 0);
      reach(b, "armF", pt(h.x + 6, h.y - 1), 0);
      return one(b, { table: t, seat: pt(b.pelvis.x - 1, b.pelvis.y + K.torsoSide / 2), hands: pt(h.x + 6, h.y + 1) });
    },
  },

  greifen: {
    cat: "table",
    slots: ["seat", "handN"],
    prefer: { pinzette: ["handN"], fuehlsaeckchen: ["handN"], loeffel: ["handN"], perlen: ["table"], knete: ["table"] },
    build(c) {
      const b = seated(c, { torso: 170, head: 158, roll: 18 });
      const t = tableFor(b, 44);
      reach(b, "armN", pt(t.work, t.top - 9), 0);
      reach(b, "armF", pt(b.pelvis.x + 25, t.top - 4), 0);
      return one(b, { table: t, seat: pt(b.pelvis.x - 1, b.pelvis.y + K.torsoSide / 2) });
    },
  },

  atmen: {
    cat: "sit",
    slots: ["support", "handN", "hands"],
    prefer: { seifenblasen: ["handN"], luftballon: ["handN"], tuecher: ["handN"], kuscheltier: ["hands"], papier: ["floorF"], kissen: ["support"] },
    build(c) {
      const b = crossLegged(c);
      const a: Anchors = {};
      if (c.slot.hands) {
        a.hands = pt(b.pelvis.x, b.neck.y + 16);
        holdFront(b, a.hands, c.holdW);
        return one(b, a);
      }
      reach(b, "armN", c.slot.handN ? pt(b.head.x + 11, b.head.y + 11) : pt(b.pelvis.x + 6, b.pelvis.y - 13), 90);
      reach(b, "armF", pt(b.pelvis.x - 6, b.pelvis.y - 7), -90);
      return one(b, a);
    },
  },

  klatschen: {
    cat: "stand",
    slots: ["support"],
    build(c) {
      const b = frontStand(c, { armN: UP, armF: UP });
      const h = pt(b.pelvis.x, b.neck.y + 13);
      reach(b, "armN", pt(h.x + 2.5, h.y), 90);
      reach(b, "armF", pt(h.x - 2.5, h.y), -90);
      return one(b, {}, {
        decor: (P) =>
          [-1, 1]
            .map((s) =>
              line(h.x + s * 21, h.y - 1, h.x + s * 27, h.y - 2, P.motion, 2) +
              line(h.x + s * 20, h.y - 8, h.x + s * 25, h.y - 13, P.motion, 2) +
              line(h.x + s * 20, h.y + 6, h.x + s * 25, h.y + 10, P.motion, 2))
            .join(""),
      });
    },
  },

  trommeln: {
    cat: "sit",
    slots: ["support", "drum"],
    prefer: { trommel: ["drum"], kissen: ["support"] },
    implicit: [{ id: "trommel", unless: "drum" }],
    build(c) {
      return drumScene(c, crossLegged(c));
    },
  },

  entspannt_liegen: {
    cat: "floor",
    slots: ["support", "pillow", "cover", "back"],
    prefer: { kissen: ["pillow", "support"], sandsaeckchen: ["back"], kuscheltier: ["back"], igelball: ["back"] },
    build(c) {
      const b = supine(c, { eyes: "closed", legN: [88, 90, 176], legF: [91, 92, 178], armN: [72, 86], armF: [78, 90] });
      const toe = b.legN[b.legN.length - 1];
      return one(b, {
        back: torsoTop(b, 0.4),
        pillow: pt(b.head.x, -c.supportH),
        cover: { x1: b.pelvis.x - 20, x2: toe.x + 4, top: torsoTop(b, 0.4).y - 2.5 },
      });
    },
  },

  rollbrett_bauch: {
    cat: "floor",
    slots: ["belly"],
    implicit: [{ id: "rollbrett", unless: "belly" }],
    build(c) {
      const h = c.bellyH || 10;
      const b = body({ torso: 94, head: 114, roll: 36, legN: [-95, -99, null], legF: [-97, -101, null], armN: UP, armF: UP });
      settle(b, -h, undefined, true);
      reach(b, "armN", pt(b.neck.x + 15, -R), 180);
      reach(b, "armF", pt(b.neck.x + 9, -R), 180);
      return one(b, { belly: torsoBottom(b) });
    },
  },

  klettern: {
    cat: "climb",
    slots: ["ladder", "wallItem"],
    implicit: [{ id: "sprossenwand", unless: "ladder" }],
    build() {
      const L = LADDER.rung;
      const b = body({ view: "back", armN: UP, armF: UP, legN: [0, 0], legF: [0, 0] });
      translate(b, 0, -70);
      reach(b, "legF", pt(-7, -2 * L - R - 1.2), -90);
      reach(b, "legN", pt(9, -4 * L - R - 1.2), 90);
      reach(b, "armN", pt(21, -10 * L), 90);
      reach(b, "armF", pt(-21, -9 * L), -90);
      return one(b, { ladder: pt(0, 0), wallItem: pt(-15, -6 * L + 1) });
    },
  },

  tanzen: {
    cat: "stand",
    slots: ["support", "handN", "handF"],
    build(c) {
      const b = frontStand(c, { torso: 186, head: 196, yaw: 0.2, legF: [-6, -2], legN: [52, -16], armN: c.slot.handN ? [150, 150] : [150, 118], armF: [-95, -140] });
      return one(b, {});
    },
  },

  planke: {
    cat: "floor",
    slots: ["support", "back"],
    build(c) {
      const b = body({ torso: 99, head: 104, roll: 14, legN: [-78, -78, 10], legF: [-79, -79, 10], armN: [2, 90], armF: [-1, 92] });
      settle(b, -c.supportH);
      return one(b, { back: torsoTop(b, 0.45) });
    },
  },

  vierfuessler_diagonal: {
    cat: "floor",
    slots: ["support", "back", "handN"],
    prefer: { sandsaeckchen: ["back", "handN"], kissen: ["back", "support"], kuscheltier: ["back"] },
    build(c) {
      const b = body({ torso: 100, head: 106, roll: 16, legN: [0, -90, null], legF: [-90, -91, -150], armN: [94, 92], armF: UP });
      settle(b, -c.supportH, undefined, true);
      reach(b, "armF", pt(b.neck.x + 2, -c.supportH - R), -90);
      return one(b, { back: torsoTop(b, 0.45) });
    },
  },

  bauchlage_ruhig: {
    cat: "floor",
    slots: ["support", "back", "cover", "pillow"],
    prefer: { gymnastikball: ["back"], medizinball: ["back"], igelball: ["back"], ball: ["back"], sandsaeckchen: ["back"], kissen: ["pillow", "support"], decke: ["cover", "support"], kuscheltier: ["back"] },
    build(c) {
      const b = prone(c, "main", !!c.slot.pillow);
      const toe = b.legN[b.legN.length - 1];
      return one(b, {
        back: torsoTop(b, 0.4),
        pillow: pt(b.head.x, -c.supportH),
        cover: { x1: Math.min(toe.x, b.legF[b.legF.length - 1].x) - 4, x2: b.neck.x + 3, top: torsoTop(b, 0.5).y - 2.5 },
      });
    },
  },

  statue: {
    cat: "stand",
    slots: ["support", "handN", "head"],
    build(c) {
      const b = frontStand(c, { torso: 184, head: 190, legN: [28, 4], legF: [-8, -2], armN: [160, 122], armF: [-62, 32] });
      return one(b, { head: headTop(b) });
    },
  },

  ziehen: {
    cat: "stand",
    slots: ["support", "pull", "cargo"],
    prefer: { decke: ["pull"], seil: ["pull"], rollbrett: ["pull"], matte: ["pull"], zeitung: ["pull"], tuecher: ["pull"], kissen: ["cargo"], kuscheltier: ["cargo"], sandsaeckchen: ["cargo"], medizinball: ["cargo"], schaumstoffwuerfel: ["cargo"], ball: ["cargo"] },
    implicit: [{ id: "seil", unless: "pull" }],
    build(c) {
      const b = body({ torso: 200, head: 190, legN: [34, 14], legF: [-12, -4], armN: [95, 92], armF: [92, 90] });
      settle(b, -c.supportH);
      const h = hand(b, "N").p;
      return one(b, { pull: { hands: h, x: h.x + 24 } });
    },
  },

  schieben: {
    cat: "stand",
    slots: ["support", "push"],
    prefer: { schaumstoffwuerfel: ["push"], gymnastikball: ["push"], medizinball: ["push"], stuhl: ["push"], rollbrett: ["push"], kissen: ["push"], bank: ["push"], tunnel: ["push"] },
    implicit: [{ id: "schaumstoffwuerfel", unless: "push" }],
    build(c) {
      const b = body({ torso: 130, head: 118, roll: 26, legN: [26, -4], legF: [-32, -46], armN: UP, armF: UP });
      settle(b, -c.supportH, undefined, true);
      const sh = b.armN[0];
      const hy = Math.max(sh.y + 4, -c.supportH - Math.max(8, c.obj.h * 0.62));
      const dy = hy - sh.y;
      const dx = Math.sqrt(Math.max(0, 31 * 31 - dy * dy));
      reach(b, "armN", pt(sh.x + dx, hy), 0);
      reach(b, "armF", pt(sh.x + dx + 1, hy - 2), 0);
      return one(b, { push: { x: hand(b, "N").p.x + R } });
    },
  },

  tragen: {
    cat: "stand",
    slots: ["support", "hands", "head"],
    prefer: { schaumstoffwuerfel: ["hands"], gymnastikball: ["hands"], kissen: ["hands"], medizinball: ["hands"], sandsaeckchen: ["hands"], becher: ["hands"], kuscheltier: ["hands"] },
    implicit: [{ id: "medizinball", unless: "hands" }],
    build(c) {
      const b = body({ torso: 186, head: 180, legN: [18, 6], legF: [-16, -24], armN: UP, armF: UP });
      settle(b, -c.supportH, undefined, true);
      const w = c.holdW;
      const h = pt(b.pelvis.x + w / 2 + 7, b.pelvis.y - 10);
      holdSide(b, h, w);
      return one(b, { hands: h, head: headTop(b) });
    },
  },

  seilspringen: {
    cat: "stand",
    slots: ["support", "rope"],
    prefer: { seil: ["rope"] },
    implicit: [{ id: "seil", unless: "rope" }],
    build(c) {
      const lift = 10;
      const b = body({ view: "front", legN: [7, -3], legF: [-7, 3], armN: [32, 12], armF: [-32, -12] });
      settle(b, -c.supportH - lift);
      return one(b, { rope: true }, { lift });
    },
  },

  drehen: {
    cat: "stand",
    slots: ["support", "handN", "handF"],
    build(c) {
      const b = frontStand(c, { head: 184, yaw: 0.35, legF: [-3, -1], legN: [20, -22], armN: [94, 92], armF: [-94, -92] });
      return one(b, {});
    },
  },

  massage_duo: {
    cat: "floor",
    slots: ["support", "back"],
    prefer: { igelball: ["back"], ball: ["back"], gymnastikball: ["back"], medizinball: ["back"], tuecher: ["back"], sandsaeckchen: ["back"], kuscheltier: ["back"] },
    implicit: [{ id: "igelball", unless: "back" }],
    build(c) {
      const a = prone(c);
      const back = torsoTop(a, 0.45);
      const p = body({ tone: "partner", torso: 168, head: 156, roll: 22, legN: [0, -90], legF: [3, -88], armN: UP, armF: UP });
      settle(p, -c.supportH - 2, back.x - 14);
      const top = pt(back.x, back.y - c.holdW * 0.9);
      reach(p, "armN", pt(top.x - 1, top.y + 1), 0);
      reach(p, "armF", pt(top.x + 3, top.y - 1), 0);
      return { bodies: [a, p], anchors: { back }, order: [1, 0], redrawArms: [1] };
    },
  },

  malen_wand: {
    cat: "stand",
    slots: ["support", "board", "handN", "wallItem"],
    prefer: { tafel: ["board"], papier: ["wallItem"], kreide: ["handN"], stifte: ["handN"], stifthalter: ["handN"], pfeilkarten: ["wallItem"], bildkarten: ["wallItem"] },
    implicit: [{ id: "tafel", unless: "board" }],
    build(c) {
      const b = body({ head: 184, legN: [10, 2], legF: [-8, -4], armN: UP, armF: [-14, -6] });
      settle(b, -c.supportH, 0);
      const bx = b.pelvis.x + 40;
      const hp = pt(bx + BOARD.x0 + 9, -c.supportH + (BOARD.y0 + BOARD.y1) / 2 - 4);
      reach(b, "armN", hp, 0);
      return one(b, {
        board: pt(bx, 0),
        boardMark: pt(hp.x + 4, hp.y),
        wallItem: pt(bx + 10, BOARD.y0 + 4),
        pencilRot: 0,
      });
    },
  },

  anziehen: {
    cat: "stand",
    slots: ["support", "jacket", "head"],
    prefer: { knoepfe: ["jacket"] },
    implicit: [{ id: "knoepfe", unless: "jacket" }],
    build(c) {
      const b = frontStand(c, { head: 186, yaw: -0.15, armN: [22, 12], armF: [-36, -24] });
      return one(b, { jacket: !!c.slot.jacket, head: headTop(b) });
    },
  },

  essen: {
    cat: "table",
    slots: ["seat", "cutlery"],
    implicit: [{ id: "besteck" }],
    prefer: { besteck: ["cutlery"] },
    build(c) {
      const b = seated(c, { torso: 172, head: 156, roll: 20 });
      const t = tableFor(b, 32);
      reach(b, "armN", pt(t.work - 6, t.top - 9), 0);
      reach(b, "armF", pt(t.work + 7, t.top - 9), 0);
      return one(b, { table: { ...t, work: t.work + 28 }, plate: pt(t.work, t.top - 3), seat: pt(b.pelvis.x - 1, b.pelvis.y + K.torsoSide / 2) });
    },
  },
};

/** Trommel vor dem Kind im Schneidersitz, Hände auf dem Fell. */
function drumScene(c: PoseCtx, b: Body): Stage {
  const base = pt(b.pelvis.x, -c.supportH + 3);
  reach(b, "armN", pt(base.x + 7, base.y - 19), 90);
  reach(b, "armF", pt(base.x - 7, base.y - 19), -90);
  return one(b, { drum: base });
}
