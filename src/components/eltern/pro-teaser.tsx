import { ArrowRight, Sparkles } from "lucide-react";
import { getDictionary, lp, type Locale } from "@/lib/i18n";
import { ButtonLink } from "@/components/ui/button";

export function ProTeaser({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);
  return (
    <div className="flex flex-col gap-5 rounded-[var(--radius-card)] bg-primary p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/12">
          <Sparkles aria-hidden className="size-6 text-accent" />
        </span>
        <div>
          <h2 className="text-xl font-bold sm:text-2xl">{t.eltern.teaserTitle}</h2>
          <p className="mt-1 max-w-xl text-white/85">{t.eltern.teaserText}</p>
        </div>
      </div>
      <ButtonLink href={lp(lang, "/#profi")} variant="accent" size="lg" className="shrink-0">
        {t.eltern.teaserCta}
        <ArrowRight aria-hidden className="size-4" />
      </ButtonLink>
    </div>
  );
}
