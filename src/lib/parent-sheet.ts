import qrcode from "qrcode-generator";
import { renderIllustration, toSpec } from "@/lib/illustration";
import type { IllustrationSpecData } from "@/lib/library/types";

// „Seite für die Eltern“: eine gestaltete A4-Seite mit QR-Code, anklickbarem
// Knopf und den Übungen – vollständig im Browser erzeugt (Canvas → JPEG → PDF),
// ohne Bibliothek und ohne Server. Enthält nur, was auch im Link steht:
// Übungen, keine Angaben zum Kind.

export type SheetTexts = {
  brand: string;
  tagline: string;
  eyebrow: string;
  title: string;
  intro: string;
  open: string;
  scan: string;
  program: string;
  note: string;
};

export type SheetExercise = {
  title: string;
  meta: string;
  /** Kurzanleitung für zu Hause (bei bis zu 3 Übungen mit auf der Seite) */
  text: string;
  illustration: IllustrationSpecData;
};

export type SheetInput = { url: string; texts: SheetTexts; exercises: SheetExercise[] };

/** Anklickbarer Bereich in mm (Ursprung oben links). */
type LinkRect = { x: number; y: number; w: number; h: number };

const PAGE_W = 210;
const PAGE_H = 297;
/** 200 dpi – scharf im Druck, als JPEG trotzdem klein genug für E-Mails. */
const PX = 1654 / PAGE_W;

const C = {
  bg: "#fbfbfd",
  surface: "#ffffff",
  ink: "#1c2033",
  body: "#2a3042",
  subtle: "#4b5263",
  muted: "#6b7280",
  line: "#e3e5ea",
  coral: "#e8574d",
  coralLine: "#f9d5d3",
  primary: "#973932",
  primarySoft: "#fcebea",
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image"));
    img.src = src;
  });
}

/** Illustration als Bild (feste Größe im SVG, damit jeder Browser sie zeichnen kann). */
function illustrationImage(spec: IllustrationSpecData): Promise<HTMLImageElement | null> {
  const svg = renderIllustration(toSpec(spec)).replace("<svg ", '<svg width="720" height="540" ');
  return loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`).catch(() => null);
}

/** Zeichnet die Seite; liefert die Zeichenfläche und die anklickbaren Bereiche. */
export async function drawParentSheet(input: SheetInput): Promise<{ canvas: HTMLCanvasElement; links: LinkRect[] }> {
  const { texts: T, exercises } = input;
  const family = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
  const sample = [T.brand, T.tagline, T.eyebrow, T.title, T.intro, T.open, T.scan, T.program, T.note, ...exercises.flatMap((e) => [e.title, e.meta, e.text])].join(" ");
  try {
    await Promise.all([500, 600, 700, 800].map((w) => document.fonts.load(`${w} 32px ${family}`, sample)));
  } catch {
    /* Schrift nicht ladbar: Systemschrift */
  }
  const images = await Promise.all(exercises.map((e) => illustrationImage(e.illustration)));

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(PAGE_W * PX);
  canvas.height = Math.round(PAGE_H * PX);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.scale(PX, PX); // ab hier: Maße in mm
  ctx.textBaseline = "alphabetic";

  const font = (weight: number, size: number) => {
    ctx.font = `${weight} ${size}px ${family}`;
  };
  const rounded = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };
  const card = (x: number, y: number, w: number, h: number, r: number, blur: number) => {
    ctx.save();
    ctx.shadowColor = "rgba(28, 32, 51, 0.10)";
    ctx.shadowBlur = blur * PX;
    ctx.shadowOffsetY = (blur / 3) * PX;
    ctx.fillStyle = C.surface;
    rounded(x, y, w, h, r);
    ctx.fill();
    ctx.restore();
  };
  /** Text umbrechen (höchstens maxLines Zeilen, letzte Zeile mit „…“). */
  const wrap = (text: string, maxWidth: number, maxLines: number): string[] => {
    const words = text.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let line = "";
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (!line || ctx.measureText(next).width <= maxWidth) line = next;
      else {
        lines.push(line);
        line = word;
      }
    }
    if (line) lines.push(line);
    if (lines.length <= maxLines) return lines;
    const cut = lines.slice(0, maxLines);
    let last = cut[maxLines - 1];
    while (last && ctx.measureText(`${last} …`).width > maxWidth) last = last.split(" ").slice(0, -1).join(" ");
    cut[maxLines - 1] = `${last} …`;
    return cut;
  };
  const lines = (list: string[], x: number, y: number, lineHeight: number) => {
    list.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
    return y + list.length * lineHeight;
  };

  // Hintergrund mit weichen Punkten
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  const dot = (x: number, y: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  dot(196, 6, 30, C.primarySoft);
  dot(158, 15, 3.2, C.coralLine);
  dot(3, 228, 8, C.primarySoft);
  dot(203, 268, 14, C.primarySoft);
  dot(22, 286, 2.6, C.coralLine);

  // Kopf: Logo + Name
  ctx.save();
  ctx.translate(14, 12);
  ctx.scale(11 / 40, 11 / 40);
  ctx.strokeStyle = C.coral;
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  ctx.stroke(new Path2D("M8 31c3.5-11 9.5-17.5 17.5-18.5"));
  ctx.beginPath();
  ctx.arc(30.5, 10.5, 4.6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.stroke(new Path2D("M6 35h28"));
  ctx.restore();
  ctx.fillStyle = C.ink;
  font(800, 6.6);
  ctx.fillText(T.brand, 27.5, 21.4);
  const brandEnd = 27.5 + ctx.measureText(T.brand).width;
  ctx.fillStyle = C.muted;
  font(500, 3.3);
  ctx.fillText(T.tagline, brandEnd + 4, 21.2);

  // Große Karte: Text links, QR-Code rechts
  const hero = { x: 14, y: 31, w: 182, h: 106 };
  card(hero.x, hero.y, hero.w, hero.h, 8, 7);
  const left = hero.x + 11;
  const textW = 88;
  ctx.fillStyle = C.coral;
  font(700, 3.5);
  ctx.fillText(T.eyebrow.toUpperCase(), left, hero.y + 15);

  let titleSize = 11.5;
  let titleLines: string[] = [];
  for (; titleSize >= 8; titleSize -= 0.5) {
    font(800, titleSize);
    titleLines = wrap(T.title, textW, 3);
    if (titleLines.length <= 2) break;
  }
  ctx.fillStyle = C.ink;
  const y = lines(titleLines, left, hero.y + 15 + titleSize * 1.25, titleSize * 1.14);

  ctx.fillStyle = C.subtle;
  font(500, 4);
  lines(wrap(T.intro, textW, 5), left, y + 2.5, 5.9);

  // Knopf „Übungen öffnen“ (im PDF anklickbar)
  font(700, 4.5);
  const label = `${T.open}  →`;
  const btn = { x: left, y: hero.y + hero.h - 25, w: ctx.measureText(label).width + 16, h: 13.5 };
  ctx.save();
  ctx.shadowColor = "rgba(232, 87, 77, 0.35)";
  ctx.shadowBlur = 5 * PX;
  ctx.shadowOffsetY = 2 * PX;
  ctx.fillStyle = C.coral;
  rounded(btn.x, btn.y, btn.w, btn.h, btn.h / 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#ffffff";
  ctx.fillText(label, btn.x + 8, btn.y + btn.h / 2 + 1.6);

  // QR-Code: Module auf ganze Pixel gelegt, damit die Kanten scharf bleiben
  const box = { x: hero.x + hero.w - 11 - 66, y: hero.y + 11, s: 66 };
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 0.35;
  rounded(box.x, box.y, box.s, box.s, 5);
  ctx.fill();
  ctx.stroke();
  const qr = qrcode(0, "M");
  qr.addData(input.url);
  qr.make();
  const n = qr.getModuleCount();
  const modulePx = Math.floor(((box.s - 9) * PX) / n);
  const qrPx = modulePx * n;
  const originX = Math.round(box.x * PX + (box.s * PX - qrPx) / 2);
  const originY = Math.round(box.y * PX + (box.s * PX - qrPx) / 2);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0); // in Pixeln zeichnen
  ctx.fillStyle = "#000000";
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.isDark(r, c)) ctx.fillRect(originX + c * modulePx, originY + r * modulePx, modulePx, modulePx);
    }
  }
  ctx.restore();
  ctx.fillStyle = C.subtle;
  font(600, 3.3);
  ctx.textAlign = "center";
  lines(wrap(T.scan, box.s + 6, 3), box.x + box.s / 2, box.y + box.s + 6.5, 4.6);
  ctx.textAlign = "left";

  // Übungen: bis zu 3 als breite Karten mit Kurzanleitung, sonst kompakt in zwei Spalten
  ctx.fillStyle = C.ink;
  font(800, 5.8);
  ctx.fillText(T.program, 14, 150.5);
  const wide = exercises.length <= 3;
  const cw = wide ? 182 : 88.5;
  const ch = 36;
  exercises.slice(0, 6).forEach((ex, i) => {
    const x = wide ? 14 : 14 + (i % 2) * (cw + 5);
    const top = 156 + (wide ? i : Math.floor(i / 2)) * (ch + 5);
    card(x, top, cw, ch, 6, 4);
    // Zeichnung
    ctx.save();
    rounded(x + 3, top + 3, 40, 30, 4);
    ctx.fillStyle = C.primarySoft;
    ctx.fill();
    ctx.clip();
    const img = images[i];
    if (img) ctx.drawImage(img, x + 3, top + 3, 40, 30);
    ctx.restore();
    // Nummer + Dauer
    dot(x + 50.6, top + 8.6, 3.7, C.primarySoft);
    ctx.fillStyle = C.primary;
    font(800, 3.7);
    ctx.textAlign = "center";
    ctx.fillText(String(i + 1), x + 50.6, top + 9.95);
    ctx.textAlign = "left";
    ctx.fillStyle = C.muted;
    font(600, 3.2);
    ctx.fillText(ex.meta, x + 56.5, top + 9.8);
    // Titel (+ Kurzanleitung in breiten Karten)
    ctx.fillStyle = C.ink;
    if (wide) {
      font(700, 4.6);
      const titleRows = wrap(ex.title, cw - 47 - 6, 2);
      const next = lines(titleRows, x + 47, top + 17.6, 5.4);
      ctx.fillStyle = C.subtle;
      font(500, 3.45);
      lines(wrap(ex.text, cw - 47 - 6, 4 - titleRows.length), x + 47, next - 0.2, 4.6);
    } else {
      font(700, 4.3);
      lines(wrap(ex.title, cw - 47 - 4, 3), x + 47, top + 18.6, 5.3);
    }
  });

  // Fuß: Hinweis + Adresse (anklickbar)
  ctx.textAlign = "center";
  ctx.fillStyle = C.muted;
  font(500, 3.3);
  lines(wrap(T.note, 176, 2), PAGE_W / 2, 283.5, 4.6);
  let urlSize = 2.9;
  font(500, urlSize);
  while (urlSize > 1.9 && ctx.measureText(input.url).width > 182) {
    urlSize -= 0.1;
    font(500, urlSize);
  }
  ctx.fillStyle = C.primary;
  ctx.fillText(input.url, PAGE_W / 2, 291);
  const urlW = ctx.measureText(input.url).width;
  ctx.textAlign = "left";

  return {
    canvas,
    links: [
      btn,
      { x: box.x, y: box.y, w: box.s, h: box.s },
      { x: PAGE_W / 2 - urlW / 2, y: 291 - urlSize, w: urlW, h: urlSize * 1.4 },
    ],
  };
}

// --- PDF (eine Seite mit einem JPEG und Link-Bereichen) ---

const enc = new TextEncoder();

/** PDF-Textzeichenkette: ASCII direkt, sonst UTF-16BE als Hex. */
function pdfString(s: string): string {
  if (/^[\x20-\x7e]*$/.test(s)) return `(${s.replace(/([\\()])/g, "\\$1")})`;
  let hex = "FEFF";
  for (let i = 0; i < s.length; i++) hex += s.charCodeAt(i).toString(16).padStart(4, "0").toUpperCase();
  return `<${hex}>`;
}

export function buildPdf(jpeg: Uint8Array, widthPx: number, heightPx: number, opts: { title: string; url: string; links: LinkRect[] }): Blob {
  const pt = 72 / 25.4;
  const W = (PAGE_W * pt).toFixed(2);
  const H = (PAGE_H * pt).toFixed(2);
  // Nur ASCII in der Adresse (unsere Links bestehen aus ASCII-Zeichen)
  const uri = opts.url.replace(/[^\x21-\x7e]/g, (ch) => encodeURIComponent(ch)).replace(/([\\()])/g, "\\$1");
  const annots = opts.links.map((l) => {
    const rect = [l.x * pt, (PAGE_H - l.y - l.h) * pt, (l.x + l.w) * pt, (PAGE_H - l.y) * pt].map((v) => v.toFixed(2)).join(" ");
    return `<< /Type /Annot /Subtype /Link /Rect [${rect}] /Border [0 0 0] /A << /S /URI /URI (${uri}) >> >>`;
  });
  const content = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
  const firstAnnot = 6;
  const info = firstAnnot + annots.length;

  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let size = 0;
  const push = (chunk: string | Uint8Array) => {
    const bytes = typeof chunk === "string" ? enc.encode(chunk) : chunk;
    parts.push(bytes);
    size += bytes.length;
  };
  const obj = (id: number, body: string | (() => void)) => {
    offsets[id] = size;
    push(`${id} 0 obj\n`);
    if (typeof body === "string") push(body);
    else body();
    push("\nendobj\n");
  };

  push("%PDF-1.4\n%âãÏÓ\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(
    3,
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R /Annots [${annots
      .map((_, i) => `${firstAnnot + i} 0 R`)
      .join(" ")}] >>`,
  );
  obj(4, () => {
    push(
      `<< /Type /XObject /Subtype /Image /Width ${widthPx} /Height ${heightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
    );
    push(jpeg);
    push("\nendstream");
  });
  obj(5, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  annots.forEach((a, i) => obj(firstAnnot + i, a));
  obj(info, `<< /Title ${pdfString(opts.title)} /Producer (Motorika) >>`);

  const xref = size;
  const count = info + 1;
  let table = `xref\n0 ${count}\n0000000000 65535 f \n`;
  for (let id = 1; id < count; id++) table += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  push(`${table}trailer\n<< /Size ${count} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);

  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}

function toJpeg(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("jpeg"))), "image/jpeg", 0.92);
  });
}

/** Erzeugt die Seite als PDF (zum Speichern/Teilen) und als Bild (Vorschau, Druck). */
export async function makeParentSheet(input: SheetInput): Promise<{ pdf: Blob; image: Blob }> {
  const { canvas, links } = await drawParentSheet(input);
  const image = await toJpeg(canvas);
  const jpeg = new Uint8Array(await image.arrayBuffer());
  return { pdf: buildPdf(jpeg, canvas.width, canvas.height, { title: input.texts.title, url: input.url, links }), image };
}
