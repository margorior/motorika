import Link from "next/link";
import { getDictionary, lp, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn("size-9", className)}>
      <rect width="40" height="40" rx="11" fill="#0E6B5C" />
      <path
        d="M7 26c3.5-9 7-9 9.5 0s6 9 9.5 0 5-7 7-4"
        fill="none"
        stroke="#fff"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="29" cy="12" r="4" fill="#F5B83D" />
    </svg>
  );
}

export function Logo({ lang, href, className }: { lang: Locale; href?: string; className?: string }) {
  const t = getDictionary(lang);
  return (
    <Link
      href={href ?? lp(lang, "/")}
      aria-label={t.brand.logoAlt}
      className={cn("inline-flex min-h-11 items-center gap-2.5", className)}
    >
      <LogoMark />
      <span className="font-display text-xl font-bold tracking-tight text-ink">{t.brand.name}</span>
    </Link>
  );
}
