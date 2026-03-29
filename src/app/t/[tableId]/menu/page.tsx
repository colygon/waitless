import { supabaseAdmin } from "@/lib/supabase/admin";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import type { MenuItem } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function GuestMenuPage({
  params,
}: {
  params: Promise<{ tableId: string }>;
}) {
  const { tableId } = await params;

  // Get table and restaurant
  const { data: table } = await supabaseAdmin
    .from("tables")
    .select("restaurant_id")
    .eq("id", tableId)
    .single();

  if (!table) notFound();

  // Get menu items
  const { data: menuItems } = await supabaseAdmin
    .from("menu_items")
    .select("*")
    .eq("restaurant_id", table.restaurant_id)
    .eq("available", true)
    .order("category")
    .order("sort_order");

  const items = (menuItems ?? []) as MenuItem[];

  const categories = items.reduce<Record<string, MenuItem[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-lg px-4 py-6 pb-20">
      <h1 className="mb-4 text-xl font-bold">Menu</h1>

      {Object.entries(categories).map(([category, items]) => (
        <div key={category} className="mb-6">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {category}
          </h2>
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium">{item.name}</p>
                  {item.description && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {item.description}
                    </p>
                  )}
                  {item.dietary_tags?.length > 0 && (
                    <div className="flex gap-1 mt-1 flex-wrap">
                      {item.dietary_tags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="text-[10px] px-1.5 py-0"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
                <span className="text-sm font-mono whitespace-nowrap">
                  ${Number(item.price).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}

      {items.length === 0 && (
        <p className="text-center text-muted-foreground py-12">
          Menu is being prepared...
        </p>
      )}
    </div>
  );
}
