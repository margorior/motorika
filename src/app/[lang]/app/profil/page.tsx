import type { Metadata } from "next";
import { Suspense } from "react";
import { RequirePro, ToolLoading } from "@/components/app/pro-gate";
import { ProfileFlow } from "@/components/app/profile/profile-flow";
import { langFromParams, type LangPageProps } from "@/lib/i18n";
import { moduleFor } from "@/lib/i18n/module";
import { profileText } from "@/lib/i18n/modules/profile";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const T = moduleFor(profileText, await langFromParams(params));
  return { title: T.pageTitle };
}

export default function Page() {
  return (
    <RequirePro>
      <Suspense fallback={<ToolLoading />}>
        <ProfileFlow />
      </Suspense>
    </RequirePro>
  );
}
