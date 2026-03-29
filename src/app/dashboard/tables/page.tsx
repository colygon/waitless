import { createClient } from "@/lib/supabase/server";
import { TableGrid } from "@/components/dashboard/table-grid";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function DashboardTablesPage() {
  const supabase = await createClient();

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
        <h1 className="text-2xl font-bold">Tables</h1>
        <p className="text-sm text-muted-foreground">
          Live status of all tables
        </p>
      </div>
      <TableGrid restaurantId={restaurant.id} />
    </div>
  );
}
