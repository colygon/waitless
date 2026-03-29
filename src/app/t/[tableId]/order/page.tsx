import { supabaseAdmin } from "@/lib/supabase/admin";
import { OrderList } from "@/components/guest/order-list";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function GuestOrderPage({
  params,
}: {
  params: Promise<{ tableId: string }>;
}) {
  const { tableId } = await params;

  // Get active session
  const { data: session } = await supabaseAdmin
    .from("sessions")
    .select("id")
    .eq("table_id", tableId)
    .eq("status", "active")
    .order("started_at", { ascending: false })
    .limit(1)
    .single();

  if (!session) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 pb-20 text-center">
        <p className="text-muted-foreground">
          No active session. Start by chatting with your AI server.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-6 pb-20">
      <h1 className="mb-4 text-xl font-bold">Your Orders</h1>
      <OrderList sessionId={session.id} />
    </div>
  );
}
