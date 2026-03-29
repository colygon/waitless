import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function GuestPayPage({
  params,
}: {
  params: Promise<{ tableId: string }>;
}) {
  const { tableId } = await params;

  // Get active session and its orders
  const { data: session } = await supabaseAdmin
    .from("sessions")
    .select("id, status, orders(id, total, status, order_items(name, quantity, unit_price))")
    .eq("table_id", tableId)
    .in("status", ["active", "check_requested"])
    .order("started_at", { ascending: false })
    .limit(1)
    .single();

  if (!session) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 pb-20 text-center">
        <p className="text-muted-foreground">No active session.</p>
      </div>
    );
  }

  const orders = (session.orders ?? []) as Array<{
    id: string;
    total: number;
    status: string;
    order_items: Array<{ name: string; quantity: number; unit_price: number }>;
  }>;

  const activeOrders = orders.filter((o) => o.status !== "cancelled");
  const grandTotal = activeOrders.reduce(
    (sum, o) => sum + Number(o.total ?? 0),
    0
  );

  const allItems = activeOrders.flatMap((o) => o.order_items ?? []);

  return (
    <div className="mx-auto max-w-lg px-4 py-6 pb-20">
      <h1 className="mb-4 text-xl font-bold">Your Bill</h1>

      {allItems.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">
          No items to pay for yet.
        </p>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            {allItems.map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span>
                  {item.quantity}x {item.name}
                </span>
                <span className="font-mono">
                  ${(Number(item.unit_price) * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t pt-3">
            <div className="flex justify-between font-medium">
              <span>Total</span>
              <span className="font-mono">${grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <p className="text-center text-sm text-muted-foreground pt-4">
            Payment integration coming soon. Ask your server for now.
          </p>
        </div>
      )}
    </div>
  );
}
