import type { Metadata } from "next";
import { Placeholder } from "@/components/ui/prose";
import DatenschutzDe from "@/content/legal/de/datenschutz";

export const metadata: Metadata = {
  title: "Datenschutzerklärung",
};

export default function DatenschutzPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold sm:text-4xl">Datenschutzerklärung</h1>
      <p className="mt-2 text-sm text-muted">
        Stand: <Placeholder>[DATUM]</Placeholder>
      </p>
      <div className="mt-8">
        <DatenschutzDe />
      </div>
    </div>
  );
}
