// Geometrie-, SVG- und Farbhelfer (ohne DOM).

export interface Pt { x: number; y: number }

/** Winkel in Grad: 0 = nach unten, 90 = nach rechts, 180 = nach oben, -90 = nach links. */
export const dir = (a: number): Pt => ({ x: Math.sin((a * Math.PI) / 180), y: Math.cos((a * Math.PI) / 180) });
export const along = (p: Pt, a: number, len: number): Pt => {
  const d = dir(a);
  return { x: p.x + d.x * len, y: p.y + d.y * len };
};
export const angleOf = (from: Pt, to: Pt): number => (Math.atan2(to.x - from.x, to.y - from.y) * 180) / Math.PI;
export const dist = (a: Pt, b: Pt): number => Math.hypot(b.x - a.x, b.y - a.y);
export const mid = (a: Pt, b: Pt, t = 0.5): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
export const pt = (x: number, y: number): Pt => ({ x, y });

/** Zahl für SVG: höchstens eine Nachkommastelle. */
export const f = (v: number): string => {
  const r = Math.round(v * 10) / 10;
  return Object.is(r, -0) ? "0" : String(r);
};

export const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ---------------------------------------------------------------- SVG-Bausteine

const attrs = (fill: string, stroke?: string, sw?: number, extra = ""): string =>
  ` fill="${fill}"` + (stroke ? ` stroke="${stroke}" stroke-width="${f(sw ?? 1.8)}"` : "") + extra;

export const poly = (pts: readonly Pt[], stroke: string, w: number, extra = ""): string =>
  `<path d="M${pts.map((p) => `${f(p.x)} ${f(p.y)}`).join("L")}" fill="none" stroke="${stroke}" stroke-width="${f(w)}"${extra}/>`;

export const path = (d: string, fill: string, stroke?: string, sw?: number, extra = ""): string =>
  `<path d="${d}"${attrs(fill, stroke, sw, extra)}/>`;

export const circle = (x: number, y: number, r: number, fill: string, stroke?: string, sw?: number, extra = ""): string =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"${attrs(fill, stroke, sw, extra)}/>`;

export const ellipse = (x: number, y: number, rx: number, ry: number, fill: string, stroke?: string, sw?: number, extra = ""): string =>
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}"${attrs(fill, stroke, sw, extra)}/>`;

export const rect = (x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string, sw?: number, extra = ""): string =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${r ? ` rx="${f(r)}"` : ""}${attrs(fill, stroke, sw, extra)}/>`;

export const line = (x1: number, y1: number, x2: number, y2: number, stroke: string, w: number, extra = ""): string =>
  `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" fill="none" stroke="${stroke}" stroke-width="${f(w)}"${extra}/>`;

/** Gruppe mit Verschiebung, optional Skalierung und Drehung (Grad, im Uhrzeigersinn). */
export const at = (x: number, y: number, body: string, s = 1, rot = 0): string => {
  if (!body) return "";
  let t = `translate(${f(x)} ${f(y)})`;
  if (rot) t += ` rotate(${f(rot)})`;
  if (s !== 1) t += ` scale(${Math.round(s * 1000) / 1000})`;
  return `<g transform="${t}">${body}</g>`;
};

// ---------------------------------------------------------------- Farben

const parseHex = (c: string): [number, number, number] | null => {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c.trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split("").map((x) => x + x).join("");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};

const toHex = (r: number, g: number, b: number): string =>
  "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("").toUpperCase();

/** Mischt c mit Weiß (t = Anteil Weiß). Unbekannte Formate bleiben unverändert. */
export const tint = (c: string, t: number): string => {
  const rgb = parseHex(c);
  if (!rgb) return c;
  return toHex(rgb[0] + (255 - rgb[0]) * t, rgb[1] + (255 - rgb[1]) * t, rgb[2] + (255 - rgb[2]) * t);
};

export const shade = (c: string, t: number): string => {
  const rgb = parseHex(c);
  if (!rgb) return c;
  return toHex(rgb[0] * (1 - t), rgb[1] * (1 - t), rgb[2] * (1 - t));
};

export interface Tone {
  /** Füllfarbe naher Körperteile */
  near: string;
  /** Füllfarbe ferner Gliedmaßen */
  far: string;
  /** Unterlage (Farbmodus: weiße Trennkante, Mono: Kontur) */
  under: string;
  underFar: string;
  /** Breitenzuschlag der Unterlage */
  pad: number;
  eye: string;
}

export interface Paint {
  mono: boolean;
  main: Tone;
  partner: Tone;
  white: string;
  soft: string;
  softer: string;
  line: string;
  detail: string;
  yellow: string;
  yellowLight: string;
  yellowLine: string;
  glass: string;
  ground: string;
  shadow: string;
  motion: string;
  chalk: string;
  /** Akzent für kleine Details an Gegenständen (z. B. Gekritzel auf Papier) */
  mark: string;
  sw: number;
}

export function makePaint(accent: string, mono: boolean): Paint {
  if (mono) {
    const ink = "#3A3A3A";
    return {
      mono,
      main: { near: "#E4E4E4", far: "#F4F4F4", under: ink, underFar: "#7A7A7A", pad: 2.6, eye: ink },
      partner: { near: "#F4F4F4", far: "#FAFAFA", under: "#7A7A7A", underFar: "#A0A0A0", pad: 2.2, eye: "#7A7A7A" },
      white: "#FFFFFF",
      soft: "#F2F2F2",
      softer: "#F7F7F7",
      line: "#8C8C8C",
      detail: "#6E6E6E",
      yellow: "#E9E9E9",
      yellowLight: "#F3F3F3",
      yellowLine: "#8C8C8C",
      glass: "#F6F6F6",
      ground: "#EFEFEF",
      shadow: "#E2E2E2",
      motion: "#9A9A9A",
      chalk: "#8C8C8C",
      mark: "#9A9A9A",
      sw: 1.6,
    };
  }
  return {
    mono,
    main: { near: accent, far: tint(accent, 0.42), under: "#FFFFFF", underFar: "#FFFFFF", pad: 3, eye: "#FFFFFF" },
    partner: { near: tint(accent, 0.5), far: tint(accent, 0.68), under: "#FFFFFF", underFar: "#FFFFFF", pad: 3, eye: "#FFFFFF" },
    white: "#FFFFFF",
    soft: "#EEF1F5",
    softer: "#F6F7F9",
    line: "#D5D9E0",
    detail: "#AEB5C0",
    yellow: "#FFD976",
    yellowLight: "#FFE7A6",
    yellowLine: "#EDC35C",
    glass: "#EEF3F8",
    ground: "#EEF0F4",
    shadow: "#E1E5EB",
    motion: tint(accent, 0.35),
    chalk: "#B3BAC5",
    mark: tint(accent, 0.25),
    sw: 1.8,
  };
}
