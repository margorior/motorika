import Link from "next/link";
import { LogoMark } from "@/components/site/logo";
import { getDictionary, locales } from "@/lib/i18n";
import { localeRedirectScript } from "@/lib/i18n/redirect-script";

// Sprachweiche: leitet im Browser sofort auf /de/ oder /fr/ weiter.
// Ohne JavaScript bleiben die beiden Links sichtbar.
export default function RootPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <script dangerouslySetInnerHTML={{ __html: localeRedirectScript({ keepPath: false }) }} />
      <LogoMark className="size-14" />
      <h1 className="font-display text-3xl font-bold">Motorika</h1>
      <ul className="flex w-full flex-col gap-3 sm:flex-row">
        {locales.map((l) => {
          const t = getDictionary(l);
          return (
            <li key={l} className="flex-1">
              <Link
                href={`/${l}/`}
                hrefLang={l}
                lang={l}
                className="flex min-h-12 items-center justify-center rounded-full border border-line-strong bg-surface px-5 font-semibold hover:border-primary hover:text-primary"
              >
                {t.language.names[l]}
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-muted">
        <span lang="de">{getDictionary("de").brand.tagline}</span>
        <br />
        <span lang="fr">{getDictionary("fr").brand.tagline}</span>
      </p>
    </main>
  );
}
