import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Input } from "@/components/ui/Input";
import { Loader } from "@/components/ui/Loader";
import { PageHeader } from "@/components/ui/PageHeader";
import { Select } from "@/components/ui/Select";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Textarea } from "@/components/ui/Textarea";
import { scmService } from "@/services/scmService";
import { useAuthStore } from "@/store/authStore";
import type { Order, Shipment, ShipmentStatus, TimelineEntry } from "@/types";
import { formatDate } from "@/utils/format";

const shipmentStatuses: ShipmentStatus[] = ["pending", "in_transit", "delivered"];

const toTimelineText = (timeline?: TimelineEntry[]) =>
  (timeline ?? [])
    .map((entry) => `${entry.label}|${entry.timestamp}|${entry.note ?? ""}`)
    .join("\n");

const fromTimelineText = (timelineText: string): TimelineEntry[] =>
  timelineText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, timestamp, note] = line.split("|");
      return { label, timestamp, note };
    });

export const ShipmentsPage = () => {
  const role = useAuthStore((state) => state.profile?.role);
  const canEdit = role === "admin" || role === "warehouse_manager";
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timelineText, setTimelineText] = useState("");
  const [form, setForm] = useState({
    id: "",
    order_id: "",
    tracking_number: "",
    carrier: "",
    status: "pending" as ShipmentStatus,
    dispatched_at: "",
    delivered_at: "",
  });

  useEffect(() => {
    const load = async () => {
      try {
        const [shipmentData, orderData] = await Promise.all([
          scmService.getShipments(),
          scmService.getOrders(),
        ]);
        setShipments(shipmentData);
        setOrders(orderData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load shipments");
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
      const saved = await scmService.saveShipment({
        ...form,
        dispatched_at: form.dispatched_at || null,
        delivered_at: form.delivered_at || null,
        timeline: fromTimelineText(timelineText),
      });
      setShipments((current) => {
        const exists = current.some((item) => item.id === saved.id);
        return exists ? current.map((item) => (item.id === saved.id ? saved : item)) : [saved, ...current];
      });
      setForm({
        id: "",
        order_id: "",
        tracking_number: "",
        carrier: "",
        status: "pending",
        dispatched_at: "",
        delivered_at: "",
      });
      setTimelineText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save shipment");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader label="Loading shipment records..." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shipment Tracking"
        description="Manage carrier assignments, delivery status, and timeline-based milestones for each shipment."
      />

      {error ? <ErrorState message={error} /> : null}

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <h2 className="text-lg font-semibold text-ink">{form.id ? "Update shipment" : "Create shipment"}</h2>
          <form className="mt-6 space-y-4" onSubmit={handleSave}>
            <Select
              label="Source order"
              value={form.order_id}
              onChange={(event) => setForm((current) => ({ ...current, order_id: event.target.value }))}
              disabled={!canEdit}
              required
            >
              <option value="">Select an order</option>
              {orders.map((order) => (
                <option key={order.id} value={order.id}>
                  {order.order_number} - {order.product?.name ?? "Product"}
                </option>
              ))}
            </Select>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Tracking number"
                value={form.tracking_number}
                onChange={(event) => setForm((current) => ({ ...current, tracking_number: event.target.value }))}
                disabled={!canEdit}
                required
              />
              <Input
                label="Carrier"
                value={form.carrier}
                onChange={(event) => setForm((current) => ({ ...current, carrier: event.target.value }))}
                disabled={!canEdit}
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Select
                label="Status"
                value={form.status}
                onChange={(event) =>
                  setForm((current) => ({ ...current, status: event.target.value as ShipmentStatus }))
                }
                disabled={!canEdit}
              >
                {shipmentStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </Select>
              <Input
                label="Dispatched"
                type="datetime-local"
                value={form.dispatched_at}
                onChange={(event) => setForm((current) => ({ ...current, dispatched_at: event.target.value }))}
                disabled={!canEdit}
              />
              <Input
                label="Delivered"
                type="datetime-local"
                value={form.delivered_at}
                onChange={(event) => setForm((current) => ({ ...current, delivered_at: event.target.value }))}
                disabled={!canEdit}
              />
            </div>
            <Textarea
              label="Timeline entries"
              value={timelineText}
              onChange={(event) => setTimelineText(event.target.value)}
              placeholder={"Format: Label|2026-04-24T18:00:00Z|Optional note"}
              disabled={!canEdit}
            />

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={!canEdit || saving}>
                {saving ? "Saving..." : form.id ? "Update shipment" : "Create shipment"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setForm({
                    id: "",
                    order_id: "",
                    tracking_number: "",
                    carrier: "",
                    status: "pending",
                    dispatched_at: "",
                    delivered_at: "",
                  });
                  setTimelineText("");
                }}
              >
                Clear
              </Button>
            </div>
          </form>
        </Card>

        <div className="space-y-6">
          {shipments.length === 0 ? (
            <EmptyState
              title="No shipments yet"
              description="Create shipment records after a purchase order moves into dispatch."
            />
          ) : (
            shipments.map((shipment) => (
              <Card key={shipment.id}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold text-ink">{shipment.tracking_number}</h3>
                      <StatusBadge status={shipment.status} />
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      {shipment.carrier} | Order {shipment.order?.order_number ?? "Unknown"} |{" "}
                      {shipment.order?.product?.name ?? "Product"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setForm({
                        id: shipment.id,
                        order_id: shipment.order_id,
                        tracking_number: shipment.tracking_number,
                        carrier: shipment.carrier,
                        status: shipment.status,
                        dispatched_at: shipment.dispatched_at ? shipment.dispatched_at.slice(0, 16) : "",
                        delivered_at: shipment.delivered_at ? shipment.delivered_at.slice(0, 16) : "",
                      });
                      setTimelineText(toTimelineText(shipment.timeline));
                    }}
                  >
                    Edit
                  </Button>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Dispatch</p>
                    <p className="mt-2 font-semibold text-ink">{formatDate(shipment.dispatched_at)}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Delivery</p>
                    <p className="mt-2 font-semibold text-ink">{formatDate(shipment.delivered_at)}</p>
                  </div>
                </div>

                <div className="mt-6">
                  <p className="text-sm font-semibold text-ink">Timeline</p>
                  <div className="mt-4 space-y-4">
                    {shipment.timeline?.length ? (
                      shipment.timeline.map((entry, index) => (
                        <div key={`${entry.label}-${index}`} className="flex gap-4">
                          <div className="mt-1 h-3 w-3 rounded-full bg-brand-500" />
                          <div>
                            <p className="font-medium text-ink">{entry.label}</p>
                            <p className="text-xs text-slate-500">{formatDate(entry.timestamp)}</p>
                            {entry.note ? <p className="mt-1 text-sm text-slate-600">{entry.note}</p> : null}
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">No timeline events recorded yet.</p>
                    )}
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

