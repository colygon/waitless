"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type TableData = {
  id: string;
  table_number: string;
  status: string;
};

type Props = {
  restaurantId: string;
};

const statusStyles: Record<string, string> = {
  available: "border-green-200 bg-green-50",
  occupied: "border-yellow-200 bg-yellow-50",
  needs_service: "border-red-200 bg-red-50",
};

const statusLabels: Record<string, string> = {
  available: "Available",
  occupied: "Occupied",
  needs_service: "Needs Service",
};

export function TableGrid({ restaurantId }: Props) {
  const [tables, setTables] = useState<TableData[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTables = useCallback(async () => {
    const res = await fetch(`/api/tables?restaurant_id=${restaurantId}`);
    if (res.ok) {
      const data = await res.json();
      setTables(data);
    }
    setLoading(false);
  }, [restaurantId]);

  useEffect(() => {
    loadTables();
    const interval = setInterval(loadTables, 5000);
    return () => clearInterval(interval);
  }, [loadTables]);

  if (loading) {
    return <p className="text-muted-foreground py-12 text-center">Loading tables...</p>;
  }

  if (tables.length === 0) {
    return (
      <p className="text-muted-foreground py-12 text-center">
        No tables configured. Go to Admin &rarr; Tables to add tables.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {tables.map((table) => (
        <Card
          key={table.id}
          className={cn(
            "cursor-pointer transition-colors hover:shadow-md",
            statusStyles[table.status] || ""
          )}
        >
          <CardContent className="flex flex-col items-center gap-2 py-4">
            <span className="text-2xl font-bold">T{table.table_number}</span>
            <Badge variant="outline" className="text-xs">
              {statusLabels[table.status] || table.status}
            </Badge>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
