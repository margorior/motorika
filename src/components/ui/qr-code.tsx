"use client";

import { useMemo } from "react";
import qrcode from "qrcode-generator";
import { cn } from "@/lib/cn";

/**
 * QR-Code als SVG, vollständig im Browser erzeugt (kein externer Dienst).
 * Schwarz auf Weiß mit Ruhezone, damit er auch gedruckt gut lesbar ist.
 */
export function QrCode({ value, label, className }: { value: string; label: string; className?: string }) {
  const { size, path } = useMemo(() => {
    const qr = qrcode(0, "M");
    qr.addData(value);
    qr.make();
    const n = qr.getModuleCount();
    const quiet = 4;
    let d = "";
    for (let r = 0; r < n; r++) {
      let c = 0;
      while (c < n) {
        if (!qr.isDark(r, c)) {
          c++;
          continue;
        }
        let end = c;
        while (end + 1 < n && qr.isDark(r, end + 1)) end++;
        d += `M${c + quiet} ${r + quiet}h${end - c + 1}v1h-${end - c + 1}z`;
        c = end + 1;
      }
    }
    return { size: n + quiet * 2, path: d };
  }, [value]);

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className={cn("block h-auto w-full bg-white", className)}
    >
      <rect width={size} height={size} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
}
