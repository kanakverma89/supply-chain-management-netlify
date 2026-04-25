import { capitalize } from "@/utils/format";
import { cn } from "@/utils/cn";

const variants: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  shipped: "bg-sky-100 text-sky-800",
  delivered: "bg-emerald-100 text-emerald-800",
  in_transit: "bg-cyan-100 text-cyan-800",
  low: "bg-red-100 text-red-700",
  healthy: "bg-emerald-100 text-emerald-700",
};

export const StatusBadge = ({ status }: { status: string }) => (
  <span
    className={cn(
      "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
      variants[status] ?? "bg-slate-100 text-slate-700",
    )}
  >
    {capitalize(status)}
  </span>
);
