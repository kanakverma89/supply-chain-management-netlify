export const Loader = ({ label = "Loading..." }: { label?: string }) => (
  <div className="flex min-h-40 items-center justify-center">
    <div className="flex items-center gap-3 rounded-full bg-white px-5 py-3 text-sm text-slate-600 shadow-panel">
      <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-brand-500" />
      {label}
    </div>
  </div>
);
