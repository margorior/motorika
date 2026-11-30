/** Einfacher Zeilenumbruch nach Zeichenanzahl (SVG kennt keinen automatischen Umbruch). */
export function wrapText(text: string, maxChars: number, maxLines = Number.POSITIVE_INFINITY): string[] {
  const limit = Math.max(4, Math.floor(maxChars));
  const words = text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const original of words) {
    let w = original;
    while (w.length > limit) {
      if (cur) {
        lines.push(cur);
        cur = "";
      }
      lines.push(`${w.slice(0, limit - 1)}-`);
      w = w.slice(limit - 1);
    }
    if (!cur) cur = w;
    else if (cur.length + 1 + w.length <= limit) cur += ` ${w}`;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    const last = kept[maxLines - 1].slice(0, limit - 1).replace(/[\s,.;:–-]+$/, "");
    kept[maxLines - 1] = `${last}…`;
    return kept;
  }
  return lines;
}
