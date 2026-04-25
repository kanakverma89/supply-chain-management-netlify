import type { PropsWithChildren } from "react";
import { cn } from "@/utils/cn";

export const Card = ({
  children,
  className,
}: PropsWithChildren<{ className?: string }>) => (
  <div className={cn("rounded-3xl bg-white p-6 shadow-panel", className)}>{children}</div>
);
