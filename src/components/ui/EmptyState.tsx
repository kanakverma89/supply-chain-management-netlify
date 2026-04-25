import type { ReactNode } from "react";

export const EmptyState = ({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) => (
  <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-8 text-center shadow-panel">
    <h3 className="text-lg font-semibold text-ink">{title}</h3>
    <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">{description}</p>
    {action ? <div className="mt-4">{action}</div> : null}
  </div>
);
