import { useEffect, useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { Boxes, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useAuthStore } from "@/store/authStore";
import type { UserRole } from "@/types";

const roleOptions: Array<{ value: UserRole; label: string }> = [
  { value: "admin", label: "Admin" },
  { value: "supplier", label: "Supplier" },
  { value: "warehouse_manager", label: "Warehouse Manager" },
];

export const LoginPage = () => {
  const profile = useAuthStore((state) => state.profile);
  const loading = useAuthStore((state) => state.loading);
  const error = useAuthStore((state) => state.error);
  const login = useAuthStore((state) => state.login);
  const signup = useAuthStore((state) => state.signup);
  const initialized = useAuthStore((state) => state.initialized);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState<UserRole>("admin");
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setLocalError(null);
  }, [mode]);

  if (profile && initialized) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLocalError(null);

    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await signup(email, password, fullName, role, companyName);
      }
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : "Authentication failed");
    }
  };

  return (
    <div className="grid min-h-screen overflow-hidden bg-ink lg:grid-cols-[1.15fr_0.85fr]">
      <section className="relative hidden overflow-hidden lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(36,166,101,0.35),_transparent_35%),linear-gradient(180deg,#10251a_0%,#163425_100%)]" />
        <div className="relative flex h-full flex-col justify-between p-10 text-white">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-brand-200">FlowChain SCM</p>
            <h1 className="mt-6 max-w-xl text-5xl font-semibold leading-tight">
              Build operational calm across procurement, inventory, and delivery.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-slate-200">
              Designed for modern supply teams that need clean visibility, quick decisions, and trustworthy auditability.
            </p>
          </div>

          <div className="grid gap-4">
            {[
              {
                icon: <ShieldCheck className="h-5 w-5" />,
                title: "Role-aware access",
                copy: "Admins, suppliers, and warehouse managers see the workflows relevant to them.",
              },
              {
                icon: <Boxes className="h-5 w-5" />,
                title: "Live inventory pulse",
                copy: "Monitor warehouse-separated stock and surface low-stock risk before it becomes a blocker.",
              },
              {
                icon: <Truck className="h-5 w-5" />,
                title: "Shipment visibility",
                copy: "Track purchase order fulfillment with timeline-based shipping updates.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-3xl bg-white/10 p-5 backdrop-blur">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-brand-400/20 p-3 text-brand-100">{item.icon}</div>
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-1 text-sm text-slate-200">{item.copy}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center px-4 py-10 sm:px-6 lg:px-10">
        <Card className="w-full max-w-xl rounded-[2rem] bg-white p-8">
          <div className="mb-8">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-brand-700">
              {mode === "login" ? "Secure Login" : "Create Account"}
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-ink">
              {mode === "login" ? "Access your control tower" : "Start your supply workspace"}
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              {mode === "login"
                ? "Sign in with your existing credentials."
                : "Create a role-aware account backed by Supabase Auth."}
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {mode === "signup" ? (
              <>
                <Input
                  label="Full name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Alex Morgan"
                  required
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Select label="Role" value={role} onChange={(event) => setRole(event.target.value as UserRole)}>
                    {roleOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                  <Input
                    label="Company name"
                    value={companyName}
                    onChange={(event) => setCompanyName(event.target.value)}
                    placeholder="Northwind Supply"
                  />
                </div>
              </>
            ) : null}

            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@company.com"
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="password123"
              required
            />

            {error || localError ? (
              <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                {localError ?? error}
              </div>
            ) : null}

            <Button className="w-full" type="submit" disabled={loading}>
              {loading ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <div className="mt-6 text-sm text-slate-600">
            {mode === "login" ? "Need a new account?" : "Already have an account?"}{" "}
            <button
              type="button"
              className="font-semibold text-brand-700"
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
            >
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </div>
        </Card>
      </section>
    </div>
  );
};

