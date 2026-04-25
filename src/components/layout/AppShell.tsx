import { Menu, Bell, LogOut } from "lucide-react";
import type { PropsWithChildren } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/store/authStore";
import { useUIStore } from "@/store/uiStore";

export const AppShell = ({ children }: PropsWithChildren) => {
  const logout = useAuthStore((state) => state.logout);
  const profile = useAuthStore((state) => state.profile);
  const { sidebarOpen, setSidebarOpen } = useUIStore();

  return (
    <div className="min-h-screen bg-surface text-ink">
      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <div className={`${sidebarOpen ? "block" : "hidden"} lg:block`}>
          <Sidebar />
        </div>

        <main className="px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="rounded-2xl bg-white p-3 shadow-panel lg:hidden"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <p className="text-sm text-slate-500">Operations overview</p>
                <h1 className="text-xl font-semibold">Welcome back, {profile?.full_name}</h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-panel sm:flex">
                <Bell className="h-4 w-4 text-warning" />
                <span className="text-sm text-slate-600">Low stock alerts update every 30s</span>
              </div>
              <Button variant="secondary" onClick={logout}>
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </Button>
            </div>
          </header>

          {children}
        </main>
      </div>
    </div>
  );
};
