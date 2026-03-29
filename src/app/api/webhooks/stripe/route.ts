import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase/admin";
import Stripe from "stripe";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const checkoutSession = event.data.object as Stripe.Checkout.Session;
    const waitlessSessionId = checkoutSession.metadata?.waitless_session_id;

    if (waitlessSessionId) {
      // Record payment
      await supabaseAdmin.from("payments").insert({
        session_id: waitlessSessionId,
        amount: (checkoutSession.amount_total ?? 0) / 100,
        method: "card",
        stripe_session_id: checkoutSession.id,
        stripe_payment_intent_id:
          typeof checkoutSession.payment_intent === "string"
            ? checkoutSession.payment_intent
            : null,
        status: "completed",
      });

      // Update session status
      await supabaseAdmin
        .from("sessions")
        .update({ status: "paid" })
        .eq("id", waitlessSessionId);

      // Get the table ID to update its status
      const { data: session } = await supabaseAdmin
        .from("sessions")
        .select("table_id")
        .eq("id", waitlessSessionId)
        .single();

      if (session) {
        await supabaseAdmin
          .from("tables")
          .update({ status: "available" })
          .eq("id", session.table_id);
      }
    }
  }

  return NextResponse.json({ received: true });
}
