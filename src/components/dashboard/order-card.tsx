"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";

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
  order: Order;
  onStatusChange: (orderId: string, newStatus: string) => void;
};

const statusActions: Record<string, { label: string; next: string }> = {
  pending: { label: "Confirm", next: "preparing" },
  preparing: { label: "Mark Ready", next: "ready" },
  ready: { label: "Mark Delivered", next: "delivered" },
};

function timeAgo(date: string) {
  const diff = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

export function OrderCard({ order, onStatusChange }: Props) {
  const action = statusActions[order.status];
  const tableNumber = order.tables?.table_number ?? "?";

  return (
    <Card>
      <CardContent className="py-3 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold">T{tableNumber}</span>
            <Badge variant="secondary" className="text-xs">
              {order.status}
            </Badge>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {timeAgo(order.created_at)}
          </div>
        </div>

        <div className="space-y-1">
          {order.order_items?.map((item, i) => (
            <div key={i} className="text-sm">
              <span className="font-medium">
                {item.quantity}x {item.name}
              </span>
              {item.modifiers?.length > 0 && (
                <span className="text-muted-foreground ml-1">
                  ({item.modifiers.join(", ")})
                </span>
              )}
              {item.notes && (
                <p className="text-xs text-muted-foreground italic">
                  {item.notes}
                </p>
              )}
            </div>
          ))}
        </div>

        {action && (
          <Button
            size="sm"
            className="w-full"
            onClick={() => onStatusChange(order.id, action.next)}
          >
            {action.label}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
