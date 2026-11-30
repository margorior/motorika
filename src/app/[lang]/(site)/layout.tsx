import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { isLocale } from "@/lib/i18n";

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang: raw } = await params;
  const lang = isLocale(raw) ? raw : "de";
  return (
    <>
      <SiteHeader lang={lang} />
      <main id="inhalt" className="flex-1">
        {children}
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
