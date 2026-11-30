import type { ReactNode } from "react";

export function PageHeader({
  title,
  text,
  icon,
  actions,
}: {
  title: ReactNode;
  text?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex items-start gap-3">
        {icon ? (
          <span className="mt-0.5 grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
            {icon}
          </span>
        ) : null}
        <div>
          <h1 className="text-2xl font-bold sm:text-[1.75rem]">{title}</h1>
          {text ? <p className="mt-1 max-w-2xl text-muted">{text}</p> : null}
        </div>
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}
