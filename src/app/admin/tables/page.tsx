"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { Plus, Trash2, QrCode } from "lucide-react";
import QRCode from "react-qr-code";

type TableData = {
  id: string;
  table_number: string;
  qr_code_url: string | null;
  status: string;
};

export default function AdminTablesPage() {
  const [tables, setTables] = useState<TableData[]>([]);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [newTableNumber, setNewTableNumber] = useState("");
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState<string | null>(null);

  const loadTables = useCallback(async (restId: string) => {
    const res = await fetch(`/api/tables?restaurant_id=${restId}`);
    if (res.ok) {
      const data = await res.json();
      setTables(data);
    }
  }, []);

  useEffect(() => {
    async function init() {
      const supabase = createClient();
      const { data } = await supabase
        .from("restaurants")
        .select("id")
        .limit(1)
        .single();

      if (data) {
        setRestaurantId(data.id);
        await loadTables(data.id);
      }
      setLoading(false);
    }
    init();
  }, [loadTables]);

  async function addTable() {
    if (!restaurantId || !newTableNumber.trim()) return;

    const res = await fetch("/api/tables", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        restaurant_id: restaurantId,
        table_number: newTableNumber.trim(),
      }),
    });

    if (res.ok) {
      setNewTableNumber("");
      loadTables(restaurantId);
    }
  }

  async function deleteTable(id: string) {
    await fetch(`/api/tables?id=${id}`, { method: "DELETE" });
    if (restaurantId) loadTables(restaurantId);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!restaurantId) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-muted-foreground">
          Set up your restaurant first.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">Tables & QR Codes</h1>
        <p className="text-sm text-muted-foreground">
          Add tables and generate QR codes for each one.
        </p>
      </div>

      {/* Add Table */}
      <div className="flex gap-2">
        <Input
          value={newTableNumber}
          onChange={(e) => setNewTableNumber(e.target.value)}
          placeholder="Table number (e.g. 1, 2, A1)"
          onKeyDown={(e) => e.key === "Enter" && addTable()}
        />
        <Button onClick={addTable} disabled={!newTableNumber.trim()}>
          <Plus className="mr-2 h-4 w-4" /> Add Table
        </Button>
      </div>

      {/* Table List */}
      <div className="space-y-3">
        {tables.map((table) => (
          <Card key={table.id}>
            <CardContent className="flex items-center justify-between py-3">
              <div>
                <p className="font-medium">Table {table.table_number}</p>
                {table.qr_code_url && (
                  <p className="text-xs text-muted-foreground truncate max-w-[300px]">
                    {table.qr_code_url}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setShowQR(showQR === table.id ? null : table.id)
                  }
                >
                  <QrCode className="mr-1 h-4 w-4" />
                  QR
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteTable(table.id)}
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>
            </CardContent>
            {showQR === table.id && table.qr_code_url && (
              <CardContent className="flex flex-col items-center gap-3 border-t py-4">
                <QRCode value={table.qr_code_url} size={200} />
                <p className="text-xs text-muted-foreground">
                  Table {table.table_number} — Scan to order
                </p>
              </CardContent>
            )}
          </Card>
        ))}

        {tables.length === 0 && (
          <p className="py-8 text-center text-muted-foreground">
            No tables yet. Add your first table above.
          </p>
        )}
      </div>
    </div>
  );
}
