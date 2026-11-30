import { z } from "zod";
import { MOTIF_KEYS } from "@/lib/motifs";

/** Schema des Textinhalts eines Arbeitsblatts (gespeichert im Verlauf). */
export const worksheetTextSchema = z.object({
  title: z.string(),
  instruction: z.string(),
  motif: z.enum(MOTIF_KEYS),
  tip: z.string(),
});
