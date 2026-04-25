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
import { scmService } from "@/services/scmService";
import { useAuthStore } from "@/store/authStore";
import type { Product, SupplierOption } from "@/types";
import { formatCurrency } from "@/utils/format";

const emptyForm = {
  id: "",
  name: "",
  sku: "",
  category: "",
  price: 0,
  description: "",
  reorder_threshold: 20,
  supplier_id: "",
};

export const ProductsPage = () => {
  const role = useAuthStore((state) => state.profile?.role);
  const canEdit = role === "admin";
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    const load = async () => {
      try {
        const [productData, references] = await Promise.all([
          scmService.getProducts(),
          scmService.getReferenceData(),
        ]);
        setProducts(productData);
        setSuppliers(references.suppliers);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load products");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  const resetForm = () => setForm(emptyForm);

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const saved = await scmService.saveProduct({
        ...form,
        supplier_id: form.supplier_id || null,
      });

      setProducts((current) => {
        const exists = current.some((item) => item.id === saved.id);
        return exists ? current.map((item) => (item.id === saved.id ? saved : item)) : [saved, ...current];
      });
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save product");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);

    try {
      await scmService.deleteProduct(id);
      setProducts((current) => current.filter((item) => item.id !== id));
      if (form.id === id) {
        resetForm();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete product");
    }
  };

  if (loading) {
    return <Loader label="Loading product catalog..." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Management"
        description="Maintain SKU-level product records, pricing, supplier assignment, and reorder thresholds."
      />

      {error ? <ErrorState message={error} /> : null}

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <h2 className="text-lg font-semibold text-ink">{form.id ? "Edit product" : "Create product"}</h2>
          <p className="mt-2 text-sm text-slate-500">Admins can manage the master product catalog for all downstream workflows.</p>

          <form className="mt-6 space-y-4" onSubmit={handleSave}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Product name"
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                disabled={!canEdit}
                required
              />
              <Input
                label="SKU"
                value={form.sku}
                onChange={(event) => setForm((current) => ({ ...current, sku: event.target.value }))}
                disabled={!canEdit}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Category"
                value={form.category}
                onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
                disabled={!canEdit}
                required
              />
              <Input
                label="Unit price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(event) => setForm((current) => ({ ...current, price: Number(event.target.value) }))}
                disabled={!canEdit}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Reorder threshold"
                type="number"
                min="0"
                value={form.reorder_threshold}
                onChange={(event) =>
                  setForm((current) => ({ ...current, reorder_threshold: Number(event.target.value) }))
                }
                disabled={!canEdit}
                required
              />
              <Select
                label="Supplier"
                value={form.supplier_id}
                onChange={(event) => setForm((current) => ({ ...current, supplier_id: event.target.value }))}
                disabled={!canEdit}
              >
                <option value="">Unassigned</option>
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.full_name}
                    {supplier.company_name ? ` - ${supplier.company_name}` : ""}
                  </option>
                ))}
              </Select>
            </div>

            <Textarea
              label="Description"
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
              disabled={!canEdit}
            />

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={!canEdit || saving}>
                {saving ? "Saving..." : form.id ? "Update product" : "Create product"}
              </Button>
              <Button type="button" variant="secondary" onClick={resetForm}>
                Clear
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-ink">Catalog list</h2>
              <p className="mt-1 text-sm text-slate-500">{products.length} products currently tracked.</p>
            </div>
          </div>

          {products.length === 0 ? (
            <EmptyState
              title="No products yet"
              description="Create your first SKU to unlock inventory, procurement, and shipment flows."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="pb-3 font-medium">Product</th>
                    <th className="pb-3 font-medium">Category</th>
                    <th className="pb-3 font-medium">Price</th>
                    <th className="pb-3 font-medium">Supplier</th>
                    <th className="pb-3 font-medium">Threshold</th>
                    <th className="pb-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id} className="border-b border-slate-100 align-top">
                      <td className="py-4">
                        <p className="font-semibold text-ink">{product.name}</p>
                        <p className="text-xs text-slate-500">{product.sku}</p>
                      </td>
                      <td className="py-4">{product.category}</td>
                      <td className="py-4">{formatCurrency(product.price)}</td>
                      <td className="py-4">
                        {product.supplier?.full_name ?? "Unassigned"}
                        {product.supplier?.company_name ? (
                          <p className="text-xs text-slate-500">{product.supplier.company_name}</p>
                        ) : null}
                      </td>
                      <td className="py-4">{product.reorder_threshold}</td>
                      <td className="py-4">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() =>
                              setForm({
                                id: product.id,
                                name: product.name,
                                sku: product.sku,
                                category: product.category,
                                price: product.price,
                                description: product.description ?? "",
                                reorder_threshold: product.reorder_threshold,
                                supplier_id: product.supplier_id ?? "",
                              })
                            }
                          >
                            Edit
                          </Button>
                          {canEdit ? (
                            <Button type="button" variant="danger" onClick={() => void handleDelete(product.id)}>
                              Delete
                            </Button>
                          ) : null}
                        </div>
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
