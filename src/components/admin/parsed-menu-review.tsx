"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Trash2, Save, Loader2 } from "lucide-react";

export type ParsedItem = {
  name: string;
  description?: string;
  price: number;
  category: string;
  allergens?: string[];
  dietary_tags?: string[];
};

type Props = {
  items: ParsedItem[];
  restaurantId: string;
  onSaved: () => void;
  onCancel: () => void;
};

export function ParsedMenuReview({ items: initialItems, restaurantId, onSaved, onCancel }: Props) {
  const [items, setItems] = useState<ParsedItem[]>(initialItems);
  const [saving, setSaving] = useState(false);

  function updateItem(index: number, field: keyof ParsedItem, value: unknown) {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restaurant_id: restaurantId, items }),
      });

      if (!res.ok) throw new Error("Failed to save menu items");
      onSaved();
    } catch (err) {
      console.error(err);
      alert("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const categories = [...new Set(items.map((i) => i.category))];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">
            Review Parsed Menu ({items.length} items)
          </h3>
          <p className="text-sm text-muted-foreground">
            Edit any items before saving. Remove incorrect entries.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || items.length === 0}>
            {saving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Save {items.length} Items
          </Button>
        </div>
      </div>

      {categories.map((category) => (
        <div key={category}>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {category}
          </h4>
          <div className="space-y-2">
            {items
              .map((item, index) => ({ item, index }))
              .filter(({ item }) => item.category === category)
              .map(({ item, index }) => (
                <Card key={index}>
                  <CardContent className="flex items-center gap-3 py-3">
                    <div className="flex-1 space-y-1">
                      <Input
                        value={item.name}
                        onChange={(e) =>
                          updateItem(index, "name", e.target.value)
                        }
                        className="font-medium h-8"
                      />
                      <Input
                        value={item.description || ""}
                        onChange={(e) =>
                          updateItem(index, "description", e.target.value)
                        }
                        placeholder="Description"
                        className="text-sm h-7 text-muted-foreground"
                      />
                      <div className="flex gap-1 flex-wrap">
                        {item.dietary_tags?.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {item.allergens?.map((a) => (
                          <Badge key={a} variant="outline" className="text-xs">
                            {a}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Input
                      type="number"
                      step="0.01"
                      value={item.price}
                      onChange={(e) =>
                        updateItem(index, "price", parseFloat(e.target.value) || 0)
                      }
                      className="w-24 text-right font-mono h-8"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeItem(index)}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
