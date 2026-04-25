import type { PropsWithChildren, ReactNode } from "react";

export const PageHeader = ({
  title,
  description,
  actions,
}: PropsWithChildren<{ title: string; description: string; actions?: ReactNode }>) => (
  <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
    <div>
      <h1 className="text-3xl font-semibold tracking-tight text-ink">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">{description}</p>
    </div>
    {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
  </div>
);
