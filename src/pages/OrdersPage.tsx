import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Input } from "@/components/ui/Input";
import { Loader } from "@/components/ui/Loader";
import { PageHeader } from "@/components/ui/PageHeader";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { scmService } from "@/services/scmService";
import { useAuthStore } from "@/store/authStore";
import type { Order, OrderStatus, Product, SupplierOption, WarehouseOption } from "@/types";
import { formatCurrency, formatDate } from "@/utils/format";

const orderStatuses: OrderStatus[] = ["pending", "shipped", "delivered"];

export const OrdersPage = () => {
  const role = useAuthStore((state) => state.profile?.role);
  const canEdit = role === "admin" || role === "warehouse_manager";
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierOption[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    id: "",
    order_number: "",
    product_id: "",
    supplier_id: "",
    warehouse_id: "",
    quantity: 1,
    unit_cost: 0,
    status: "pending" as OrderStatus,
    expected_delivery: "",
    notes: "",
  });

  useEffect(() => {
    const load = async () => {
      try {
        const [ordersData, productData, references] = await Promise.all([
          scmService.getOrders(),
          scmService.getProducts(),
          scmService.getReferenceData(),
        ]);
        setOrders(ordersData);
        setProducts(productData);
        setSuppliers(references.suppliers);
        setWarehouses(references.warehouses);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load orders");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const saved = await scmService.saveOrder({
        ...form,
        expected_delivery: form.expected_delivery || null,
        notes: form.notes || null,
      });

      setOrders((current) => {
        const exists = current.some((item) => item.id === saved.id);
        return exists ? current.map((item) => (item.id === saved.id ? saved : item)) : [saved, ...current];
      });
      setForm({
        id: "",
        order_number: "",
        product_id: "",
        supplier_id: "",
        warehouse_id: "",
        quantity: 1,
        unit_cost: 0,
        status: "pending",
        expected_delivery: "",
        notes: "",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save order");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader label="Loading procurement pipeline..." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders & Procurement"
        description="Create purchase orders, assign suppliers, and manage fulfillment status from pending through delivered."
      />

      {error ? <ErrorState message={error} /> : null}

      <div className="grid gap-6 xl:grid-cols-[0.88fr_1.12fr]">
        <Card>
          <h2 className="text-lg font-semibold text-ink">{form.id ? "Update order" : "Create purchase order"}</h2>
          <form className="mt-6 space-y-4" onSubmit={handleSave}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="PO number"
                value={form.order_number}
                onChange={(event) => setForm((current) => ({ ...current, order_number: event.target.value }))}
                disabled={!canEdit}
                required
              />
              <Select
                label="Status"
                value={form.status}
                onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as OrderStatus }))}
                disabled={!canEdit}
              >
                {orderStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </Select>
            </div>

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

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Supplier"
                value={form.supplier_id}
                onChange={(event) => setForm((current) => ({ ...current, supplier_id: event.target.value }))}
                disabled={!canEdit}
                required
              >
                <option value="">Select a supplier</option>
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.full_name}
                    {supplier.company_name ? ` - ${supplier.company_name}` : ""}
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
                    {warehouse.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Quantity"
                type="number"
                min="1"
                value={form.quantity}
                onChange={(event) => setForm((current) => ({ ...current, quantity: Number(event.target.value) }))}
                disabled={!canEdit}
                required
              />
              <Input
                label="Unit cost"
                type="number"
                min="0"
                step="0.01"
                value={form.unit_cost}
                onChange={(event) => setForm((current) => ({ ...current, unit_cost: Number(event.target.value) }))}
                disabled={!canEdit}
                required
              />
            </div>

            <Input
              label="Expected delivery"
              type="date"
              value={form.expected_delivery}
              onChange={(event) => setForm((current) => ({ ...current, expected_delivery: event.target.value }))}
              disabled={!canEdit}
            />
            <Textarea
              label="Notes"
              value={form.notes}
              onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
              disabled={!canEdit}
            />

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={!canEdit || saving}>
                {saving ? "Saving..." : form.id ? "Update order" : "Create order"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  setForm({
                    id: "",
                    order_number: "",
                    product_id: "",
                    supplier_id: "",
                    warehouse_id: "",
                    quantity: 1,
                    unit_cost: 0,
                    status: "pending",
                    expected_delivery: "",
                    notes: "",
                  })
                }
              >
                Clear
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-ink">Procurement queue</h2>
          <p className="mt-2 text-sm text-slate-500">Track open and completed purchase orders across suppliers and locations.</p>

          {orders.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                title="No purchase orders yet"
                description="Create your first purchase order to begin supplier assignment and shipment tracking."
              />
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="pb-3 font-medium">Order</th>
                    <th className="pb-3 font-medium">Supplier</th>
                    <th className="pb-3 font-medium">Warehouse</th>
                    <th className="pb-3 font-medium">Cost</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">ETA</th>
                    <th className="pb-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-b border-slate-100 align-top">
                      <td className="py-4">
                        <p className="font-semibold text-ink">{order.order_number}</p>
                        <p className="text-xs text-slate-500">
                          {order.product?.name ?? "Product"} x {order.quantity}
                        </p>
                      </td>
                      <td className="py-4">
                        <p>{order.supplier?.full_name ?? "Supplier"}</p>
                        {order.supplier?.company_name ? (
                          <p className="text-xs text-slate-500">{order.supplier.company_name}</p>
                        ) : null}
                      </td>
                      <td className="py-4">{order.warehouse?.name ?? "Warehouse"}</td>
                      <td className="py-4">{formatCurrency(order.quantity * order.unit_cost)}</td>
                      <td className="py-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="py-4">{formatDate(order.expected_delivery)}</td>
                      <td className="py-4">
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() =>
                            setForm({
                              id: order.id,
                              order_number: order.order_number,
                              product_id: order.product_id,
                              supplier_id: order.supplier_id,
                              warehouse_id: order.warehouse_id,
                              quantity: order.quantity,
                              unit_cost: order.unit_cost,
                              status: order.status,
                              expected_delivery: order.expected_delivery ?? "",
                              notes: order.notes ?? "",
                            })
                          }
                        >
                          Edit
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
