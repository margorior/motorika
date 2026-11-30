import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, ShieldCheck, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";

type Tone = "info" | "warning" | "error" | "success" | "privacy";

const styles: Record<Tone, string> = {
  info: "bg-primary-soft border-[#c5e2db] text-ink",
  privacy: "bg-primary-soft border-[#c5e2db] text-ink",
  warning: "bg-accent-soft border-[#f3d99a] text-ink",
  error: "bg-danger-soft border-[#f5c2bd] text-[#7a1a12]",
  success: "bg-primary-soft border-[#c5e2db] text-ink",
};

const icons: Record<Tone, ReactNode> = {
  info: <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />,
  privacy: <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />,
  warning: <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-[#8a5a00]" />,
  error: <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-danger" />,
  success: <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />,
};

export function Alert({
  tone = "info",
  title,
  children,
  className,
  role,
}: {
  tone?: Tone;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
  role?: "alert" | "status";
}) {
  return (
    <div
      role={role}
      className={cn("flex gap-3 rounded-[var(--radius-field)] border px-4 py-3 text-sm", styles[tone], className)}
    >
      {icons[tone]}
      <div className="min-w-0 space-y-1 leading-relaxed">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div>{children}</div> : null}
      </div>
    </div>
  );
}
