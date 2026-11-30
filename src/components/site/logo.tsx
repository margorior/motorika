import Link from "next/link";
import { getDictionary, lp, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/cn";

/** Logo-Zeichen „Soft“: Bogen + Punkt + Bodenlinie als Strich in Koralle. */
export function LogoMark({ className, strokeWidth = 3.4 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn("size-8", className)}>
      <path d="M8 31c3.5-11 9.5-17.5 17.5-18.5" fill="none" stroke="#E8574D" strokeWidth={strokeWidth} strokeLinecap="round" />
      <circle cx="30.5" cy="10.5" r="4.6" fill="none" stroke="#E8574D" strokeWidth={strokeWidth} />
      <path d="M6 35h28" fill="none" stroke="#E8574D" strokeWidth={strokeWidth} strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ lang, href, className }: { lang: Locale; href?: string; className?: string }) {
  const t = getDictionary(lang);
  return (
    <Link
      href={href ?? lp(lang, "/")}
      aria-label={t.brand.logoAlt}
      className={cn("inline-flex min-h-11 items-center gap-2", className)}
    >
      <LogoMark />
      <span className="text-[1.3rem] font-extrabold tracking-tight text-ink">{t.brand.name}</span>
    </Link>
  );
}
