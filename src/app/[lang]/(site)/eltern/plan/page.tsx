import type { Metadata } from "next";
import { ParentPlan } from "@/components/eltern/parent-plan";
import { SoftDots } from "@/components/ui/soft-dots";
import { langFromParams, type LangPageProps } from "@/lib/i18n";
import { moduleFor } from "@/lib/i18n/module";
import { childrenText } from "@/lib/i18n/modules/children";

// Ziel des QR-Codes aus dem Profi-Bereich: /<lang>/eltern/plan/#gm-001.fm-012 …
// Die Übungsliste steht nur im Fragment der Adresse (wird nicht an den Server gesendet).

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const T = moduleFor(childrenText, await langFromParams(params)).plan;
  return { title: T.metaTitle, robots: { index: false } };
}

export default async function ParentPlanPage({ params }: LangPageProps) {
  const lang = await langFromParams(params);
  const T = moduleFor(childrenText, lang).plan;
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="relative mx-auto max-w-4xl px-4 pb-2 pt-8 sm:px-6 sm:pt-12">
          <SoftDots variant="header" className="hidden sm:block" />
          <h1 className="text-[2rem] font-extrabold leading-tight sm:text-4xl">{T.title}</h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{T.intro}</p>
        </div>
      </section>
      <section className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <ParentPlan />
      </section>
    </>
  );
}
