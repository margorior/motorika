import type { Metadata } from "next";
import { fontVariables } from "../fonts";
import { CSP } from "@/lib/csp";
import "../globals.css";

// Eigenes Root-Layout nur für die Startadresse „/“ (Sprachweiche).
export const metadata: Metadata = {
  title: "Motorika",
  referrer: "strict-origin-when-cross-origin",
  robots: { index: false, follow: true },
};

export default function RootRedirectLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${fontVariables} h-full antialiased`}>
      <head>
        <meta httpEquiv="Content-Security-Policy" content={CSP} />
      </head>
      <body className="flex min-h-full flex-col bg-bg text-ink">{children}</body>
    </html>
  );
}
