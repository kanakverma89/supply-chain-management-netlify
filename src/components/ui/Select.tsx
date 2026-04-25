import type { PropsWithChildren, SelectHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

type SelectProps = PropsWithChildren<
  SelectHTMLAttributes<HTMLSelectElement> & {
    label?: string;
  }
>;

export const Select = ({ label, className, children, ...props }: SelectProps) => (
  <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
    {label ? <span>{label}</span> : null}
    <select
      className={cn(
        "rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-ink shadow-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  </label>
);
