import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

// Felder im Design „Soft“: helle Füllung, feine Kontur, 14 px Radius,
// Fokus mit Koralle-Ring. Mindesthöhe 48 px (Touch-Ziele ≥ 44 px).
const fieldBase =
  "w-full rounded-[var(--radius-field)] border border-line-strong bg-[#f7f8fa] px-4 text-base font-medium text-ink placeholder:font-normal placeholder:text-muted transition-[border-color,box-shadow,background-color] focus:border-coral focus:bg-surface focus:outline-none focus:ring-4 focus:ring-coral/20 disabled:opacity-60";

export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label className={cn("mb-2 block text-sm font-bold text-ink", className)} {...props} />;
}

export function Hint({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("mt-1.5 text-xs text-muted", className)} {...props} />;
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(fieldBase, "min-h-12 py-2", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(fieldBase, "min-h-28 py-3 leading-relaxed", className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        fieldBase,
        "min-h-12 appearance-none bg-[length:18px] bg-[right_0.9rem_center] bg-no-repeat py-2 pr-11",
        "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23E8574D' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")]",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  optional,
  children,
  className,
}: {
  label: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  optional?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label htmlFor={htmlFor}>
        {label}
        {optional ? <span className="ml-1 font-medium text-muted">({optional})</span> : null}
      </Label>
      {children}
      {hint ? <Hint>{hint}</Hint> : null}
    </div>
  );
}

export function Checkbox({
  label,
  className,
  ...props
}: Omit<ComponentProps<"input">, "type"> & { label: ReactNode }) {
  return (
    <label className={cn("flex min-h-11 cursor-pointer items-start gap-3 py-1.5 text-sm text-body", className)}>
      <input
        type="checkbox"
        className="mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-[#E8574D]"
        {...props}
      />
      <span className="leading-relaxed">{label}</span>
    </label>
  );
}

/** Auswahl als runde Chips (Radio-Gruppe): aktiv = Koralle hell + dunkle Koralle. */
export function Segmented<T extends string | number>({
  name,
  value,
  options,
  onChange,
  legend,
  className,
}: {
  name: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: ReactNode }>;
  onChange: (value: T) => void;
  legend: ReactNode;
  className?: string;
}) {
  return (
    <fieldset className={className}>
      <legend className="mb-2 block text-sm font-bold text-ink">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const checked = o.value === value;
          return (
            <label
              key={String(o.value)}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 text-sm transition-[background-color,box-shadow,color] has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-coral",
                checked
                  ? "bg-primary-soft font-bold text-primary"
                  : "bg-surface font-semibold text-subtle shadow-chip hover:text-ink",
              )}
            >
              <input
                type="radio"
                name={name}
                value={String(o.value)}
                checked={checked}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Runder Filter-/Auswahl-Chip als Button (aria-pressed). */
export function ChipButton({
  active,
  className,
  ...props
}: ComponentProps<"button"> & { active: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "inline-flex min-h-11 items-center rounded-full px-4 text-sm transition-[background-color,box-shadow,color]",
        active ? "bg-primary-soft font-bold text-primary" : "bg-surface font-semibold text-subtle shadow-chip hover:text-ink",
        className,
      )}
      {...props}
    />
  );
}
