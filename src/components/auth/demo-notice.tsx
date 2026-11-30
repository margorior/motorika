import { FlaskConical } from "lucide-react";
import { IS_DEMO } from "@/lib/config";
import { getDictionary, lp, type Locale } from "@/lib/i18n";
import { ButtonLink } from "@/components/ui/button";

/** Hinweis auf Login/Registrierung, wenn die Seite ohne Supabase gebaut wurde. */
export function DemoNotice({ lang }: { lang: Locale }) {
  if (!IS_DEMO) return null;
  const t = getDictionary(lang);
  return (
    <div className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-[#f3d99a] bg-accent-soft p-4 text-sm">
      <p className="flex items-start gap-2">
        <FlaskConical aria-hidden className="mt-0.5 size-4 shrink-0" />
        <span>
          <span className="font-semibold">{t.auth.notConfiguredTitle}. </span>
          {t.auth.notConfiguredText}
        </span>
      </p>
      <ButtonLink href={lp(lang, "/app/")} variant="accent" size="sm" className="self-start">
        {t.auth.openDemo}
      </ButtonLink>
    </div>
  );
}
