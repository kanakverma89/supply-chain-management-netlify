import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";

export const MetricCard = ({
  title,
  value,
  icon,
  helper,
}: {
  title: string;
  value: string | number;
  icon: ReactNode;
  helper: string;
}) => (
  <Card className="relative overflow-hidden">
    <div className="absolute inset-0 bg-dashboard-grid bg-[size:20px_20px] opacity-40" />
    <div className="relative flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-4 text-3xl font-semibold text-ink">{value}</p>
        <p className="mt-3 text-sm text-slate-500">{helper}</p>
      </div>
      <div className="rounded-2xl bg-brand-50 p-3 text-brand-700">{icon}</div>
    </div>
  </Card>
);
