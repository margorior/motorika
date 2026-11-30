import type { Metadata } from "next";
import { Placeholder } from "@/components/ui/prose";
import ImpressumDe from "@/content/legal/de/impressum";

export const metadata: Metadata = {
  title: "Impressum",
};

export default function ImpressumPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold sm:text-4xl">Impressum</h1>
      <p className="mt-2 text-sm text-muted">
        Stand: <Placeholder>[DATUM]</Placeholder>
      </p>
      <div className="mt-8">
        <ImpressumDe />
      </div>
    </div>
  );
}
