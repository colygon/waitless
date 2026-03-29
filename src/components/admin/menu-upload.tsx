"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, Loader2 } from "lucide-react";

type ParsedItem = {
  name: string;
  description?: string;
  price: number;
  category: string;
  allergens?: string[];
  dietary_tags?: string[];
};

type Props = {
  onParsed: (items: ParsedItem[], restaurantName?: string) => void;
};

export function MenuUpload({ onParsed }: Props) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file (JPEG, PNG, etc.)");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/menu/parse", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to parse menu");

      const data = await res.json();
      onParsed(data.items, data.restaurant_name);
    } catch (err) {
      console.error(err);
      alert("Failed to parse menu. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div
      className={`relative rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
        dragOver
          ? "border-primary bg-primary/5"
          : "border-muted-foreground/25 hover:border-muted-foreground/50"
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
      {uploading ? (
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            AI is reading your menu...
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <Upload className="h-8 w-8 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">
              Drop a menu photo here, or click to upload
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Supports JPEG, PNG. AI will extract items, prices, and categories.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
          >
            Choose File
          </Button>
        </div>
      )}
    </div>
  );
}
