import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "accent" | "ghost" | "danger";
export type ButtonSize = "md" | "lg" | "sm";

// Design „Soft“: Buttons mit 16 px Radius. Kontrast:
// - Weiß auf Koralle (3,6:1) nur bei großen Buttons (19 px fett).
// - Kleinere Koralle-Buttons mit dunklem Text (4,6:1).
const base =
  "inline-flex items-center justify-center gap-2 rounded-2xl text-center font-bold transition-[background-color,box-shadow,color] disabled:cursor-not-allowed disabled:opacity-55 select-none sm:whitespace-nowrap";

function variantClasses(variant: ButtonVariant, size: ButtonSize) {
  switch (variant) {
    case "primary":
    case "accent":
      return size === "lg"
        ? "bg-coral text-white shadow-cta hover:bg-coral-hover"
        : "bg-coral text-ink shadow-cta hover:bg-coral-hover";
    case "secondary":
      return "bg-surface text-ink shadow-soft hover:shadow-raised hover:text-primary";
    case "ghost":
      return "text-subtle hover:bg-primary-soft hover:text-primary";
    case "danger":
      return "bg-danger text-white hover:bg-[#912018]";
  }
}

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-11 px-4 text-sm",
  md: "min-h-12 px-5 text-[0.95rem]",
  lg: "min-h-14 px-6 text-[19px] leading-tight",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
) {
  return cn(base, variantClasses(variant, size), sizes[size], className);
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
};

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonLinkProps) {
  return <Link className={buttonClasses(variant, size, className)} {...props} />;
}
