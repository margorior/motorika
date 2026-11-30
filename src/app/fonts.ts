// Alle Schriften werden über next/font beim Build heruntergeladen und vom
// eigenen Server ausgeliefert – kein Aufruf von Google-Servern im Browser.
import { Andika, Lexend, Playpen_Sans, Plus_Jakarta_Sans } from "next/font/google";

// Oberfläche (Design „Soft“): Plus Jakarta Sans für Text und Überschriften.
export const fontSans = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--nf-jakarta",
  display: "swap",
});

// Arbeitsblatt-Schriften: nicht vorladen, nur bei Bedarf geladen.
export const fontAndika = Andika({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
  variable: "--nf-andika",
  display: "swap",
  preload: false,
});

export const fontLexend = Lexend({
  subsets: ["latin", "latin-ext"],
  variable: "--nf-lexend",
  display: "swap",
  preload: false,
});

export const fontPlaypen = Playpen_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--nf-playpen",
  display: "swap",
  preload: false,
});

export const fontVariables = [
  fontSans.variable,
  fontAndika.variable,
  fontLexend.variable,
  fontPlaypen.variable,
].join(" ");
