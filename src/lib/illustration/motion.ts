// Dezente Bewegungsspuren: Sprung, Vorwärts, Drehung, Welle, Atmung.
import type { Motion } from "./types";
import { type Body, bbox, hand, torsoTop } from "./figure";
import { type Paint, type Pt, angleOf, f, path } from "./paint";

const sw = 2.2;

const arc = (P: Paint, d: string): string => path(d, "none", P.motion, sw);

function arrowHead(P: Paint, tip: Pt, a: number): string {
  // a = Bewegungsrichtung (Grad, Konvention dir())
  const l = 4.2;
  const r1 = ((a + 180 - 32) * Math.PI) / 180;
  const r2 = ((a + 180 + 32) * Math.PI) / 180;
  return path(
    `M${f(tip.x + Math.sin(r1) * l)} ${f(tip.y + Math.cos(r1) * l)}L${f(tip.x)} ${f(tip.y)}L${f(tip.x + Math.sin(r2) * l)} ${f(tip.y + Math.cos(r2) * l)}`,
    "none", P.motion, sw,
  );
}

export interface MotionCtx {
  body: Body;
  ground: number;
  lift: number;
  /** horizontale Ausdehnung des Bodenkontakts */
  contact: [number, number];
  /** Bewegung findet an den Händen statt (Tischposen) */
  handFocus?: boolean;
}

/** Liefert Spuren hinter der Figur (back) und davor (front). */
export function motionLines(m: Motion, c: MotionCtx, P: Paint): { back: string; front: string } {
  const b = c.body;
  const box = bbox(b);
  const cx = (box.x0 + box.x1) / 2;
  const cy = (box.y0 + box.y1) / 2;
  if (c.handFocus && m !== "breath" && m !== "wave") {
    const h = hand(b, "N").p;
    if (m === "forward") {
      const y = h.y - 11;
      return { back: "", front: arc(P, `M${f(h.x - 2)} ${f(y)}L${f(h.x + 16)} ${f(y)}`) + arrowHead(P, { x: h.x + 17, y }, 90) };
    }
    if (m === "rotate") {
      const r = 10;
      const pt2 = (deg: number): Pt => ({ x: h.x + Math.cos((deg * Math.PI) / 180) * r, y: h.y - 2 + Math.sin((deg * Math.PI) / 180) * r * 0.8 });
      let d = "";
      for (let a = 190; a <= 340; a += 15) d += (d ? "L" : "M") + `${f(pt2(a).x)} ${f(pt2(a).y)}`;
      return { back: "", front: arc(P, d) + arrowHead(P, pt2(340), angleOf(pt2(325), pt2(340))) };
    }
    if (m === "bounce") {
      return {
        back: "",
        front: arc(P, `M${f(h.x - 7)} ${f(h.y - 12)}Q${f(h.x)} ${f(h.y - 16)} ${f(h.x + 7)} ${f(h.y - 12)}`) + arc(P, `M${f(h.x - 4)} ${f(h.y - 18)}Q${f(h.x)} ${f(h.y - 20.5)} ${f(h.x + 4)} ${f(h.y - 18)}`),
      };
    }
  }
  switch (m) {
    case "forward": {
      const ty = (b.pelvis.y + b.neck.y) / 2;
      const horizontal = Math.abs(b.neck.y - b.pelvis.y) < 12;
      const ys = horizontal ? [box.y0 + 4, (box.y0 + box.y1) / 2, box.y1 - 4] : [ty - 10, ty, ty + 10];
      const lens = [12, 19, 10];
      let s = "";
      ys.forEach((y, i) => {
        const x = box.x0 - 5 - (i === 1 ? 0 : 3);
        s += arc(P, `M${f(x)} ${f(y)}L${f(x - lens[i])} ${f(y)}`);
      });
      return { back: "", front: s };
    }
    case "bounce": {
      if (c.lift > 0) {
        const fx = (c.contact[0] + c.contact[1]) / 2;
        const top = box.y1 + 3;
        const bot = c.ground - 2;
        let s = "";
        for (const dx of [-8, 0, 8]) s += arc(P, `M${f(fx + dx)} ${f(top + (dx ? 2 : 0))}L${f(fx + dx)} ${f(bot - (dx ? 1 : 0))}`);
        return { back: "", front: s };
      }
      const g = c.ground;
      const x0 = c.contact[0] - 7;
      const x1 = c.contact[1] + 7;
      return {
        back: "",
        front:
          arc(P, `M${f(x0)} ${f(g - 18)}Q${f(x0 - 5)} ${f(g - 11)} ${f(x0)} ${f(g - 4)}`) +
          arc(P, `M${f(x0 - 6)} ${f(g - 15)}Q${f(x0 - 10)} ${f(g - 10.5)} ${f(x0 - 6)} ${f(g - 6)}`) +
          arc(P, `M${f(x1)} ${f(g - 18)}Q${f(x1 + 5)} ${f(g - 11)} ${f(x1)} ${f(g - 4)}`) +
          arc(P, `M${f(x1 + 6)} ${f(g - 15)}Q${f(x1 + 10)} ${f(g - 10.5)} ${f(x1 + 6)} ${f(g - 6)}`),
      };
    }
    case "rotate": {
      const rx = Math.max(20, (box.x1 - box.x0) / 2 + 9);
      const ry = Math.max(14, Math.min(60, (box.y1 - box.y0) / 2 + 7));
      const pt = (deg: number): Pt => ({ x: cx + Math.cos((deg * Math.PI) / 180) * rx, y: cy + Math.sin((deg * Math.PI) / 180) * ry });
      const seg = (a0: number, a1: number): string => {
        let d = "";
        for (let a = a0; a <= a1 + 0.01; a += 10) {
          const p = pt(a);
          d += (d ? "L" : "M") + `${f(p.x)} ${f(p.y)}`;
        }
        const end = pt(a1);
        const prev = pt(a1 - 6);
        return arc(P, d) + arrowHead(P, end, angleOf(prev, end));
      };
      return { back: seg(200, 300), front: seg(20, 120) };
    }
    case "wave": {
      const h = hand(b, "N").p;
      const up = b.view === "side" ? h.y - 10 : Math.min(h.y - 10, box.y0 + 6);
      const x = b.view === "side" ? h.x + 4 : box.x1 + 4;
      const y = b.view === "side" ? up : Math.min(up, b.neck.y);
      return { back: "", front: arc(P, `M${f(x)} ${f(y)}q3 -4 6 0t6 0t6 0`) + arc(P, `M${f(x + 3)} ${f(y + 6)}q3 -4 6 0t6 0`) };
    }
    case "breath": {
      const horizontal = Math.abs(b.neck.y - b.pelvis.y) < 14;
      if (horizontal) {
        const t = torsoTop(b, 0.45);
        return {
          back: "",
          front:
            arc(P, `M${f(t.x - 9)} ${f(t.y - 6)}Q${f(t.x)} ${f(t.y - 13)} ${f(t.x + 9)} ${f(t.y - 6)}`) +
            arc(P, `M${f(t.x - 14)} ${f(t.y - 11)}Q${f(t.x)} ${f(t.y - 22)} ${f(t.x + 14)} ${f(t.y - 11)}`),
        };
      }
      const mx = (b.pelvis.x + b.neck.x) / 2;
      const my = (b.pelvis.y + b.neck.y) / 2 - 2;
      const half = b.torsoW / 2 + (b.view === "side" ? 9 : 13);
      const l = mx - half;
      const r = mx + half;
      return {
        back: "",
        front:
          arc(P, `M${f(l)} ${f(my - 8)}Q${f(l - 4)} ${f(my)} ${f(l)} ${f(my + 8)}`) +
          arc(P, `M${f(l - 5)} ${f(my - 11)}Q${f(l - 10)} ${f(my)} ${f(l - 5)} ${f(my + 11)}`) +
          arc(P, `M${f(r)} ${f(my - 8)}Q${f(r + 4)} ${f(my)} ${f(r)} ${f(my + 8)}`) +
          arc(P, `M${f(r + 5)} ${f(my - 11)}Q${f(r + 10)} ${f(my)} ${f(r + 5)} ${f(my + 11)}`),
      };
    }
    default:
      return { back: "", front: "" };
  }
}
