// Alle Schriften werden über next/font beim Build heruntergeladen und vom
// eigenen Server ausgeliefert – kein Aufruf von Google-Servern im Browser.
import {
  Andika,
  Bricolage_Grotesque,
  Inter,
  Lexend,
  Playpen_Sans,
} from "next/font/google";

export const fontSans = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--nf-inter",
  display: "swap",
});

export const fontDisplay = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  variable: "--nf-bricolage",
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
  fontDisplay.variable,
  fontAndika.variable,
  fontLexend.variable,
  fontPlaypen.variable,
].join(" ");
