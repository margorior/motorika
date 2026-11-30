import type { Locale } from "@/lib/i18n";
import type { MaterialDoc, MaterialOptions } from "@/lib/material/types";
import { normalizeMaterial } from "@/lib/material/defaults";
import { makeCtx } from "./shared";
import { BelohnungLayout } from "./layouts/belohnung";
import { BildkartenLayout } from "./layouts/bildkarten";
import { DominoLayout } from "./layouts/domino";
import { MemoryLayout } from "./layouts/memory";
import { StationenLayout } from "./layouts/stationen";
import { UrkundeLayout } from "./layouts/urkunde";
import { WochenplanLayout } from "./layouts/wochenplan";
import { WuerfelLayout } from "./layouts/wuerfel";
import { WuerfelspielLayout } from "./layouts/wuerfelspiel";

/**
 * Druckfertige A4-Seiten für ein Material. Deterministisch (Server und
 * Client); Inhalte werden vorher normalisiert, damit kein Layout bricht.
 */
export function MaterialSheets({
  doc,
  options,
  lang = "de",
}: {
  doc: MaterialDoc;
  options: MaterialOptions;
  lang?: Locale;
}) {
  const ctx = makeCtx(options, lang);
  const safe = normalizeMaterial(doc, lang);
  return (
    <div className="flex flex-col gap-6 print:gap-0">
      {(() => {
        switch (safe.type) {
          case "wuerfel":
            return <WuerfelLayout content={safe.content} ctx={ctx} />;
          case "stationen":
            return <StationenLayout content={safe.content} ctx={ctx} />;
          case "urkunde":
            return <UrkundeLayout content={safe.content} ctx={ctx} />;
          case "belohnung":
            return <BelohnungLayout content={safe.content} ctx={ctx} />;
          case "wochenplan":
            return <WochenplanLayout content={safe.content} ctx={ctx} />;
          case "memory":
            return <MemoryLayout content={safe.content} ctx={ctx} />;
          case "bildkarten":
            return <BildkartenLayout content={safe.content} ctx={ctx} />;
          case "domino":
            return <DominoLayout content={safe.content} ctx={ctx} />;
          case "wuerfelspiel":
            return <WuerfelspielLayout content={safe.content} ctx={ctx} />;
        }
      })()}
    </div>
  );
}
