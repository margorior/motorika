import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Weiße Karte ohne Rahmen mit weichem Schatten (Design „Soft“). */
export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className={cn("rounded-[var(--radius-card)] bg-surface shadow-soft print-reset", className)} {...props} />
  );
}

export function CardBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("p-5 sm:p-6", className)} {...props} />;
}
