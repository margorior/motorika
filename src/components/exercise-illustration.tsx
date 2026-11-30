import { renderIllustration, toSpec } from "@/lib/illustration";
import type { IllustrationSpecData } from "@/lib/library/types";
import { cn } from "@/lib/cn";

/**
 * Illustration einer Übung (SVG aus dem deterministischen Generator).
 * Wird im Server und im Browser identisch gerendert.
 */
export function ExerciseIllustration({
  spec,
  title,
  mono,
  className,
}: {
  spec: IllustrationSpecData;
  /** Alternativtext; ohne Titel ist die Grafik dekorativ. */
  title?: string;
  mono?: boolean;
  className?: string;
}) {
  const svg = renderIllustration(toSpec(spec), { title, mono });
  return (
    <div
      role={title ? undefined : "presentation"}
      aria-hidden={title ? undefined : true}
      className={cn("overflow-hidden rounded-[14px] bg-primary-soft [&>svg]:block [&>svg]:h-auto [&>svg]:w-full", className)}
      // SVG wird lokal und deterministisch erzeugt (keine Nutzereingaben, Texte escaped)
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
