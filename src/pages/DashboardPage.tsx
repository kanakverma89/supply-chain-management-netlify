import { AlertTriangle, Boxes, ClipboardList, Truck } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/ErrorState";
import { Loader } from "@/components/ui/Loader";
import { MetricCard } from "@/components/ui/MetricCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { usePollingResource } from "@/hooks/usePollingResource";
import { scmService } from "@/services/scmService";

const chartPalette = ["#24a665", "#0f766e", "#f59e0b", "#145537", "#7fd8ab"];

export const DashboardPage = () => {
  const { data, loading, error, reload } = usePollingResource(() => scmService.getDashboard(), 30000);

  if (loading && !data) {
    return <Loader label="Loading operational KPIs..." />;
  }

  if (error && !data) {
    return <ErrorState message={error} onRetry={() => void reload()} />;
  }

  if (!data) {
    return null;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Supply Chain Dashboard"
        description="Track inventory health, purchasing velocity, and shipment throughput from one live control surface."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Inventory"
          value={data.kpis.total_inventory}
          helper="Units across all warehouses"
          icon={<Boxes className="h-5 w-5" />}
        />
        <MetricCard
          title="Pending Orders"
          value={data.kpis.pending_orders}
          helper="Procurement requests awaiting fulfillment"
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <MetricCard
          title="Delivered Shipments"
          value={data.kpis.delivered_shipments}
          helper="Successfully closed shipment records"
          icon={<Truck className="h-5 w-5" />}
        />
        <MetricCard
          title="Low Stock Alerts"
          value={data.kpis.low_stock_items}
          helper="Products at or below reorder threshold"
          icon={<AlertTriangle className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <Card>
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-ink">Inventory by category</h2>
            <p className="mt-1 text-sm text-slate-500">Warehouse stock concentration by product category.</p>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.inventoryByCategory}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fill: "#475569", fontSize: 12 }} />
                <YAxis tick={{ fill: "#475569", fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" radius={[12, 12, 0, 0]}>
                  {data.charts.inventoryByCategory.map((entry, index) => (
                    <Cell key={`${entry.name}-${index}`} fill={chartPalette[index % chartPalette.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-ink">Order status mix</h2>
            <p className="mt-1 text-sm text-slate-500">Distribution of order progression through the pipeline.</p>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.charts.orderStatus}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={110}
                  innerRadius={55}
                  paddingAngle={4}
                >
                  {data.charts.orderStatus.map((entry, index) => (
                    <Cell key={`${entry.name}-${index}`} fill={chartPalette[index % chartPalette.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-ink">Live stock levels</h2>
          <p className="mt-1 text-sm text-slate-500">Updated with polling every 30 seconds for lightweight real-time awareness.</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {data.charts.stockLevels.map((item) => (
            <div
              key={item.name}
              className={`rounded-2xl border p-4 ${
                item.lowStock ? "border-red-200 bg-red-50" : "border-emerald-200 bg-emerald-50"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-ink">{item.name}</p>
                  <p className="mt-1 text-sm text-slate-600">Available units: {item.available ?? 0}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    item.lowStock ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {item.lowStock ? "Low stock" : "Healthy"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
