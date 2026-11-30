import type { Metadata } from "next";
import { Suspense } from "react";
import { LibraryBig } from "lucide-react";
import { RequirePro, ToolLoading } from "@/components/app/pro-gate";
import { LibraryBrowser } from "@/components/library/library-browser";
import { PageHeader } from "@/components/ui/page-header";
import { getDictionary, langFromParams, lp, type LangPageProps } from "@/lib/i18n";
import { moduleFor } from "@/lib/i18n/module";
import { libraryText } from "@/lib/i18n/modules/library";
import { getLibrary } from "@/lib/library/static";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const T = moduleFor(libraryText, await langFromParams(params));
  return { title: T.title };
}

export default async function LibraryPage({ params }: LangPageProps) {
  const lang = await langFromParams(params);
  const t = getDictionary(lang);
  const T = moduleFor(libraryText, lang);
  const count = getLibrary(lang).exercises.length;
  return (
    <RequirePro>
      <PageHeader
        backHref={lp(lang, "/app/")}
        backLabel={t.common.back}
        icon={<LibraryBig aria-hidden className="size-5" />}
        title={T.title}
        text={T.text(count)}
      />
      <Suspense fallback={<ToolLoading />}>
        <LibraryBrowser />
      </Suspense>
    </RequirePro>
  );
}
