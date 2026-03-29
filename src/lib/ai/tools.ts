import { tool } from "ai";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";

export function createOrderingTools(sessionId: string, tableId: string, restaurantId: string) {
  return {
    place_order: tool({
      description:
        "Place an order for the guest. Call this after the guest confirms their order. Include all items with quantities and any modifications.",
      inputSchema: z.object({
        items: z
          .array(
            z.object({
              menu_item_id: z.string().describe("The menu item UUID"),
              name: z.string().describe("Item name for display"),
              quantity: z.number().default(1),
              modifiers: z
                .array(z.string())
                .default([])
                .describe("Modifications like 'no onions', 'extra cheese'"),
              notes: z
                .string()
                .optional()
                .describe("Special instructions"),
            })
          )
          .describe("List of items to order"),
      }),
      execute: async ({ items }) => {
        // Calculate total
        const menuItemIds = items.map((i) => i.menu_item_id);
        const { data: menuItems } = await supabaseAdmin
          .from("menu_items")
          .select("id, price")
          .in("id", menuItemIds);

        const priceMap = new Map(
          menuItems?.map((mi) => [mi.id, Number(mi.price)]) ?? []
        );

        const total = items.reduce((sum, item) => {
          const price = priceMap.get(item.menu_item_id) ?? 0;
          return sum + price * item.quantity;
        }, 0);

        // Create order
        const { data: order, error: orderError } = await supabaseAdmin
          .from("orders")
          .insert({
            session_id: sessionId,
            restaurant_id: restaurantId,
            table_id: tableId,
            status: "pending",
            total,
          })
          .select()
          .single();

        if (orderError || !order) {
          return { success: false, error: "Failed to create order" };
        }

        // Create order items
        const orderItems = items.map((item) => ({
          order_id: order.id,
          menu_item_id: item.menu_item_id,
          name: item.name,
          quantity: item.quantity,
          unit_price: priceMap.get(item.menu_item_id) ?? 0,
          modifiers: item.modifiers,
          notes: item.notes || null,
        }));

        await supabaseAdmin.from("order_items").insert(orderItems);

        // Update table status
        await supabaseAdmin
          .from("tables")
          .update({ status: "occupied" })
          .eq("id", tableId);

        return {
          success: true,
          order_id: order.id,
          total: total.toFixed(2),
          item_count: items.reduce((sum, i) => sum + i.quantity, 0),
        };
      },
    }),

    request_check: tool({
      description:
        "Generate the check/bill for the guest. Call this when they ask for the check, bill, or want to pay.",
      inputSchema: z.object({}),
      execute: async () => {
        // Get all orders for the session
        const { data: orders } = await supabaseAdmin
          .from("orders")
          .select("id, total, status, created_at")
          .eq("session_id", sessionId)
          .neq("status", "cancelled");

        if (!orders?.length) {
          return { success: false, error: "No orders found for this session" };
        }

        // Get all order items
        const orderIds = orders.map((o) => o.id);
        const { data: items } = await supabaseAdmin
          .from("order_items")
          .select("name, quantity, unit_price")
          .in("order_id", orderIds);

        const grandTotal = orders.reduce(
          (sum, o) => sum + Number(o.total ?? 0),
          0
        );

        // Update session status
        await supabaseAdmin
          .from("sessions")
          .update({ status: "check_requested" })
          .eq("id", sessionId);

        const itemSummary =
          items
            ?.map(
              (i) =>
                `${i.quantity}x ${i.name} — $${(Number(i.unit_price) * i.quantity).toFixed(2)}`
            )
            .join("\n") ?? "";

        return {
          success: true,
          total: grandTotal.toFixed(2),
          items: itemSummary,
          message: "The guest can pay using the Pay tab in their app.",
        };
      },
    }),
  };
}
