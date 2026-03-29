import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  const { sessionId } = await request.json();

  if (!sessionId) {
    return NextResponse.json(
      { error: "sessionId is required" },
      { status: 400 }
    );
  }

  // Get session with table info
  const { data: session } = await supabaseAdmin
    .from("sessions")
    .select("*, tables(id, table_number)")
    .eq("id", sessionId)
    .single();

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  // Get all orders for the session
  const { data: orders } = await supabaseAdmin
    .from("orders")
    .select("id, total, order_items(name, quantity, unit_price)")
    .eq("session_id", sessionId)
    .neq("status", "cancelled");

  if (!orders?.length) {
    return NextResponse.json({ error: "No orders to pay" }, { status: 400 });
  }

  // Build line items
  const lineItems = orders.flatMap((order) =>
    (order.order_items as Array<{ name: string; quantity: number; unit_price: number }>).map((item) => ({
      price_data: {
        currency: "usd",
        product_data: { name: item.name },
        unit_amount: Math.round(Number(item.unit_price) * 100),
      },
      quantity: item.quantity,
    }))
  );

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const tableId = session.table_id;

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
    success_url: `${appUrl}/t/${tableId}/pay/success?checkout_session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/t/${tableId}/pay`,
    metadata: {
      waitless_session_id: sessionId,
    },
  });

  return NextResponse.json({ url: checkoutSession.url });
}
