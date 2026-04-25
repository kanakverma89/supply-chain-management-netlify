import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertTriangle, Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Input } from "@/components/ui/Input";
import { Loader } from "@/components/ui/Loader";
import { PageHeader } from "@/components/ui/PageHeader";
import { Select } from "@/components/ui/Select";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { usePollingResource } from "@/hooks/usePollingResource";
import { scmService } from "@/services/scmService";
import { useAuthStore } from "@/store/authStore";
import type { InventoryRecord, Product, WarehouseOption } from "@/types";
import { downloadCsv } from "@/utils/csv";
import { formatDate } from "@/utils/format";

export const InventoryPage = () => {
  const role = useAuthStore((state) => state.profile?.role);
  const canEdit = role === "admin" || role === "warehouse_manager";
  const { data, loading, error, reload } = usePollingResource(() => scmService.getInventory(), 30000);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseOption[]>([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    id: "",
    product_id: "",
    warehouse_id: "",
    quantity: 0,
    reserved_quantity: 0,
  });
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const loadReferences = async () => {
      try {
        const [productData, referenceData] = await Promise.all([
          scmService.getProducts(),
          scmService.getReferenceData(),
        ]);
        setProducts(productData);
        setWarehouses(referenceData.warehouses);
      } catch (err) {
        setFormError(err instanceof Error ? err.message : "Could not load reference data");
      }
    };

    void loadReferences();
  }, []);

  const records = data ?? [];
  const lowStockCount = useMemo(
    () => records.filter((item) => item.quantity - item.reserved_quantity <= item.product.reorder_threshold).length,
    [records],
  );

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setFormError(null);

    try {
      await scmService.saveInventory(form);
      setForm({
        id: "",
        product_id: "",
        warehouse_id: "",
        quantity: 0,
        reserved_quantity: 0,
      });
      await reload();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save inventory");
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    downloadCsv(
      "inventory-report.csv",
      records.map((record) => ({
        sku: record.product.sku,
        product: record.product.name,
        warehouse: record.warehouse.name,
        quantity: record.quantity,
        reserved: record.reserved_quantity,
        available: record.quantity - record.reserved_quantity,
        low_stock: record.quantity - record.reserved_quantity <= record.product.reorder_threshold ? "Yes" : "No",
        updated_at: formatDate(record.updated_at),
      })),
    );
  };

  if (loading && !data) {
    return <Loader label="Loading inventory positions..." />;
  }

  if (error && !data) {
    return <ErrorState message={error} onRetry={() => void reload()} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Management"
        description="Track real-time stock by warehouse, reserve quantities for orders, and spot low-stock risks early."
        actions={
          <Button variant="secondary" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        }
      />

      <Card className="bg-gradient-to-r from-red-50 to-amber-50">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-red-100 p-3 text-red-700">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-ink">Low stock notifications</p>
            <p className="text-sm text-slate-600">
              {lowStockCount} inventory records are currently at or below their reorder threshold.
            </p>
          </div>
        </div>
      </Card>

      {formError ? <ErrorState message={formError} /> : null}

      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <h2 className="text-lg font-semibold text-ink">{form.id ? "Edit stock entry" : "Create stock entry"}</h2>
          <form className="mt-6 space-y-4" onSubmit={handleSave}>
            <Select
              label="Product"
              value={form.product_id}
              onChange={(event) => setForm((current) => ({ ...current, product_id: event.target.value }))}
              disabled={!canEdit}
              required
            >
              <option value="">Select a product</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} ({product.sku})
                </option>
              ))}
            </Select>
            <Select
              label="Warehouse"
              value={form.warehouse_id}
              onChange={(event) => setForm((current) => ({ ...current, warehouse_id: event.target.value }))}
              disabled={!canEdit}
              required
            >
              <option value="">Select a warehouse</option>
              {warehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>
                  {warehouse.name} - {warehouse.location}
                </option>
              ))}
            </Select>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Quantity"
                type="number"
                min="0"
                value={form.quantity}
                onChange={(event) => setForm((current) => ({ ...current, quantity: Number(event.target.value) }))}
                disabled={!canEdit}
                required
              />
              <Input
                label="Reserved quantity"
                type="number"
                min="0"
                value={form.reserved_quantity}
                onChange={(event) =>
                  setForm((current) => ({ ...current, reserved_quantity: Number(event.target.value) }))
                }
                disabled={!canEdit}
                required
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={!canEdit || saving}>
                {saving ? "Saving..." : form.id ? "Update stock" : "Add stock"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  setForm({
                    id: "",
                    product_id: "",
                    warehouse_id: "",
                    quantity: 0,
                    reserved_quantity: 0,
                  })
                }
              >
                Clear
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-ink">Warehouse stock</h2>
          <p className="mt-2 text-sm text-slate-500">Live list of inventory records grouped at warehouse level.</p>

          {records.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                title="No stock records yet"
                description="Create warehouse stock entries to unlock alerting, order planning, and shipment execution."
              />
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="pb-3 font-medium">Product</th>
                    <th className="pb-3 font-medium">Warehouse</th>
                    <th className="pb-3 font-medium">Available</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">Updated</th>
                    <th className="pb-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => {
                    const available = record.quantity - record.reserved_quantity;
                    const lowStock = available <= record.product.reorder_threshold;

                    return (
                      <tr key={record.id} className="border-b border-slate-100 align-top">
                        <td className="py-4">
                          <p className="font-semibold text-ink">{record.product.name}</p>
                          <p className="text-xs text-slate-500">{record.product.sku}</p>
                        </td>
                        <td className="py-4">
                          <p>{record.warehouse.name}</p>
                          <p className="text-xs text-slate-500">{record.warehouse.location}</p>
                        </td>
                        <td className="py-4">
                          <p className="font-semibold">{available}</p>
                          <p className="text-xs text-slate-500">
                            Total {record.quantity} / Reserved {record.reserved_quantity}
                          </p>
                        </td>
                        <td className="py-4">
                          <StatusBadge status={lowStock ? "low" : "healthy"} />
                        </td>
                        <td className="py-4">{formatDate(record.updated_at)}</td>
                        <td className="py-4">
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() =>
                              setForm({
                                id: record.id,
                                product_id: record.product.id,
                                warehouse_id: record.warehouse.id,
                                quantity: record.quantity,
                                reserved_quantity: record.reserved_quantity,
                              })
                            }
                          >
                            Edit
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
