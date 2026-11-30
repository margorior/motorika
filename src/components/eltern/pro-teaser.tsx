import { getDictionary, lp, type Locale } from "@/lib/i18n";
import { ButtonLink } from "@/components/ui/button";
import { SoftDots } from "@/components/ui/soft-dots";
import { IsoRoom } from "@/components/site/iso-room";

export function ProTeaser({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);
  return (
    <div className="relative grid items-center gap-6 overflow-hidden rounded-[24px] bg-surface p-6 shadow-raised sm:p-8 md:grid-cols-[1fr_260px]">
      <SoftDots variant="center" />
      <div className="relative">
        <h2 className="text-xl font-extrabold sm:text-2xl">{t.eltern.teaserTitle}</h2>
        <p className="mt-2 max-w-xl leading-relaxed text-muted">{t.eltern.teaserText}</p>
        <ButtonLink href={lp(lang, "/#profi")} size="lg" className="mt-6 w-full sm:w-auto">
          {t.eltern.teaserCta}
        </ButtonLink>
      </div>
      <IsoRoom label={t.landing.illustrationAlt} className="relative mx-auto hidden max-w-[260px] md:block" />
    </div>
  );
}
