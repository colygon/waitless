import { createClient } from "@/lib/supabase/server";
import { OrderQueue } from "@/components/dashboard/order-queue";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();

  // Get the first restaurant (prototype: single restaurant)
  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("id, name")
    .limit(1)
    .single();

  if (!restaurant) {
    redirect("/admin/setup");
  }

  return (
    <div className="mx-auto max-w-6xl p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{restaurant.name}</h1>
        <p className="text-sm text-muted-foreground">Order Queue</p>
      </div>
      <OrderQueue restaurantId={restaurant.id} />
    </div>
  );
}
