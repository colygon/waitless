"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Trash2, Check, X } from "lucide-react";
import type { MenuItem } from "@/types/database";

type Props = {
  item: MenuItem;
  onUpdate: (id: string, updates: Partial<MenuItem>) => void;
  onDelete: (id: string) => void;
};

export function MenuItemEditor({ item, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const [price, setPrice] = useState(item.price);
  const [description, setDescription] = useState(item.description || "");

  function handleSave() {
    onUpdate(item.id, { name, price, description: description || null });
    setEditing(false);
  }

  function handleCancel() {
    setName(item.name);
    setPrice(item.price);
    setDescription(item.description || "");
    setEditing(false);
  }

  return (
    <Card className={!item.available ? "opacity-50" : ""}>
      <CardContent className="flex items-center gap-3 py-3">
        {editing ? (
          <>
            <div className="flex-1 space-y-1">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="font-medium h-8"
              />
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description"
                className="text-sm h-7"
              />
            </div>
            <Input
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
              className="w-24 text-right font-mono h-8"
            />
            <Button variant="ghost" size="icon" onClick={handleSave}>
              <Check className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleCancel}>
              <X className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <>
            <div
              className="flex-1 cursor-pointer"
              onClick={() => setEditing(true)}
            >
              <p className="font-medium text-sm">{item.name}</p>
              {item.description && (
                <p className="text-xs text-muted-foreground">
                  {item.description}
                </p>
              )}
              <div className="flex gap-1 flex-wrap mt-1">
                {item.dietary_tags?.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
            <span className="text-sm font-mono">
              ${item.price.toFixed(2)}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() =>
                onUpdate(item.id, { available: !item.available })
              }
            >
              <Badge variant={item.available ? "secondary" : "outline"}>
                {item.available ? "On" : "Off"}
              </Badge>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(item.id)}
            >
              <Trash2 className="h-4 w-4 text-muted-foreground" />
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
