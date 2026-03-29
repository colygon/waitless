"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

type OrderItem = {
  name: string;
  quantity: number;
  unit_price: number;
  modifiers: string[];
};

type Order = {
  id: string;
  status: string;
  total: number | null;
  created_at: string;
  order_items: OrderItem[];
};

type Props = {
  sessionId: string;
};

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-orange-100 text-orange-800",
  ready: "bg-green-100 text-green-800",
  delivered: "bg-gray-100 text-gray-800",
};

const statusLabels: Record<string, string> = {
  pending: "Sent to kitchen",
  confirmed: "Confirmed",
  preparing: "Being prepared",
  ready: "Ready",
  delivered: "Delivered",
};

export function OrderList({ sessionId }: Props) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      const res = await fetch(`/api/sessions?id=${sessionId}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data?.orders ?? []);
      }
      setLoading(false);
    }
    loadOrders();

    // Poll for updates (Realtime added in Phase 6)
    const interval = setInterval(loadOrders, 5000);
    return () => clearInterval(interval);
  }, [sessionId]);

  const grandTotal = orders.reduce(
    (sum, o) => sum + Number(o.total ?? 0),
    0
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-sm text-muted-foreground">Loading orders...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-sm text-muted-foreground">
          No orders yet. Chat with your AI server to get started!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order, index) => (
        <Card key={order.id}>
          <CardContent className="py-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Order #{index + 1}
              </span>
              <Badge
                className={
                  statusColors[order.status] || "bg-gray-100 text-gray-800"
                }
              >
                {statusLabels[order.status] || order.status}
              </Badge>
            </div>
            <div className="space-y-1">
              {order.order_items?.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between text-sm"
                >
                  <span>
                    {item.quantity}x {item.name}
                    {item.modifiers?.length > 0 && (
                      <span className="text-muted-foreground text-xs ml-1">
                        ({item.modifiers.join(", ")})
                      </span>
                    )}
                  </span>
                  <span className="font-mono text-xs">
                    ${(Number(item.unit_price) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}

      <div className="flex items-center justify-between pt-2 border-t">
        <span className="font-medium">Total</span>
        <span className="font-mono font-medium">
          ${grandTotal.toFixed(2)}
        </span>
      </div>
    </div>
  );
}
