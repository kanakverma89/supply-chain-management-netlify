import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";

export const NotFoundPage = () => (
  <div className="flex min-h-screen items-center justify-center bg-surface px-6">
    <div className="max-w-lg rounded-[2rem] bg-white p-10 text-center shadow-panel">
      <p className="text-sm uppercase tracking-[0.24em] text-brand-700">404</p>
      <h1 className="mt-4 text-4xl font-semibold text-ink">Page not found</h1>
      <p className="mt-4 text-sm text-slate-600">
        The page you were looking for is not available in this workspace. Let's get you back to the dashboard.
      </p>
      <Link to="/" className="mt-6 inline-flex">
        <Button>Return home</Button>
      </Link>
    </div>
  </div>
);

