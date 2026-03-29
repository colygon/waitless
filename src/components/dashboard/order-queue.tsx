"use client";

import { useState, useEffect, useCallback } from "react";
import { OrderCard } from "./order-card";

type OrderItem = {
  name: string;
  quantity: number;
  unit_price: number;
  modifiers: string[];
  notes: string | null;
};

type Order = {
  id: string;
  status: string;
  total: number | null;
  created_at: string;
  order_items: OrderItem[];
  tables?: { table_number: string } | null;
};

type Props = {
  restaurantId: string;
};

const columns = [
  { key: "pending", label: "New" },
  { key: "preparing", label: "Preparing" },
  { key: "ready", label: "Ready" },
  { key: "delivered", label: "Delivered" },
];

export function OrderQueue({ restaurantId }: Props) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    const res = await fetch(`/api/orders?restaurant_id=${restaurantId}`);
    if (res.ok) {
      const data = await res.json();
      setOrders(data);
    }
    setLoading(false);
  }, [restaurantId]);

  useEffect(() => {
    loadOrders();
    // Poll for updates (Realtime added in Phase 6)
    const interval = setInterval(loadOrders, 3000);
    return () => clearInterval(interval);
  }, [loadOrders]);

  async function handleStatusChange(orderId: string, newStatus: string) {
    // Optimistic update
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );

    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    if (!res.ok) {
      // Revert on failure
      loadOrders();
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
      {columns.map((col) => {
        const columnOrders = orders.filter((o) => o.status === col.key);
        return (
          <div key={col.key}>
            <div className="mb-3 flex items-center gap-2">
              <h3 className="text-sm font-semibold">{col.label}</h3>
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
                {columnOrders.length}
              </span>
            </div>
            <div className="space-y-3">
              {columnOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onStatusChange={handleStatusChange}
                />
              ))}
              {columnOrders.length === 0 && (
                <p className="py-8 text-center text-xs text-muted-foreground">
                  No orders
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
