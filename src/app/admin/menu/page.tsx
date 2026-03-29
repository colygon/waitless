"use client";

import { useState, useEffect, useCallback } from "react";
import { MenuUpload } from "@/components/admin/menu-upload";
import { ParsedMenuReview, type ParsedItem } from "@/components/admin/parsed-menu-review";
import { MenuItemEditor } from "@/components/admin/menu-item-editor";
import { createClient } from "@/lib/supabase/client";
import type { MenuItem } from "@/types/database";

export default function AdminMenuPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [parsedItems, setParsedItems] = useState<ParsedItem[] | null>(null);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadMenu = useCallback(async (restId: string) => {
    const res = await fetch(`/api/menu?restaurant_id=${restId}`);
    if (res.ok) {
      const data = await res.json();
      setMenuItems(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    async function init() {
      const supabase = createClient();
      // Get the first restaurant (prototype: single restaurant)
      const { data } = await supabase
        .from("restaurants")
        .select("id")
        .limit(1)
        .single();

      if (data) {
        setRestaurantId(data.id);
        loadMenu(data.id);
      } else {
        setLoading(false);
      }
    }
    init();
  }, [loadMenu]);

  async function handleUpdate(id: string, updates: Partial<MenuItem>) {
    const res = await fetch("/api/menu", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...updates }),
    });
    if (res.ok) {
      const updated = await res.json();
      setMenuItems((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/menu?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setMenuItems((prev) => prev.filter((item) => item.id !== id));
    }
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
          No restaurant found. Set up your restaurant first.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 p-6">
      <div>
        <h1 className="text-2xl font-bold">Menu Management</h1>
        <p className="text-sm text-muted-foreground">
          Upload a photo of your menu to auto-extract items, or manage items
          manually.
        </p>
      </div>

      {parsedItems ? (
        <ParsedMenuReview
          items={parsedItems}
          restaurantId={restaurantId}
          onSaved={() => {
            setParsedItems(null);
            loadMenu(restaurantId);
          }}
          onCancel={() => setParsedItems(null)}
        />
      ) : (
        <>
          <MenuUpload
            onParsed={(items) => setParsedItems(items)}
          />

          {menuItems.length > 0 && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold">
                Current Menu ({menuItems.length} items)
              </h2>
              {Object.entries(
                menuItems.reduce<Record<string, MenuItem[]>>((acc, item) => {
                  const cat = item.category;
                  if (!acc[cat]) acc[cat] = [];
                  acc[cat].push(item);
                  return acc;
                }, {})
              ).map(([category, items]) => (
                <div key={category}>
                  <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    {category}
                  </h3>
                  <div className="space-y-2">
                    {items.map((item) => (
                      <MenuItemEditor
                        key={item.id}
                        item={item}
                        onUpdate={handleUpdate}
                        onDelete={handleDelete}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
