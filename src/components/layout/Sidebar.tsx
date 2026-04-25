import { Boxes, ClipboardList, LayoutDashboard, PackageSearch, ScrollText, Truck } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import type { UserRole } from "@/types";
import { cn } from "@/utils/cn";

type NavigationItem = {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles?: UserRole[];
};

const navigation: NavigationItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/products", label: "Products", icon: PackageSearch },
  { to: "/inventory", label: "Inventory", icon: Boxes },
  { to: "/orders", label: "Orders", icon: ClipboardList },
  { to: "/shipments", label: "Shipments", icon: Truck },
  { to: "/audit-logs", label: "Audit Logs", icon: ScrollText, roles: ["admin"] },
];

export const Sidebar = () => {
  const profile = useAuthStore((state) => state.profile);

  return (
    <aside className="flex h-full flex-col rounded-r-[2rem] bg-ink px-5 py-6 text-white lg:rounded-none lg:px-6">
      <div className="rounded-3xl bg-white/10 p-4 backdrop-blur">
        <p className="text-xs uppercase tracking-[0.24em] text-brand-200">FlowChain</p>
        <h2 className="mt-2 text-2xl font-semibold">Supply Control</h2>
        <p className="mt-2 text-sm text-slate-300">Procurement, stock, and shipment visibility in one place.</p>
      </div>

      <nav className="mt-8 flex-1 space-y-2">
        {navigation
          .filter((item) => !item.roles || item.roles.includes(profile?.role ?? "supplier"))
          .map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
                    isActive
                      ? "bg-brand-500 text-white"
                      : "text-slate-300 hover:bg-white/10 hover:text-white",
                  )
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
      </nav>

      <div className="rounded-3xl bg-white/5 p-4 text-sm text-slate-300">
        <p className="font-semibold text-white">{profile?.full_name ?? "Guest"}</p>
        <p className="mt-1 capitalize">{profile?.role?.replace("_", " ")}</p>
        <p className="mt-2 text-xs">{profile?.company_name ?? "Internal operations"}</p>
      </div>
    </aside>
  );
};
