import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
};

export const Textarea = ({ label, className, ...props }: TextareaProps) => (
  <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
    {label ? <span>{label}</span> : null}
    <textarea
      className={cn(
        "min-h-28 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink shadow-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100",
        className,
      )}
      {...props}
    />
  </label>
);
