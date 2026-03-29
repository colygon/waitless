import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const restaurantId = request.nextUrl.searchParams.get("restaurant_id");
  const status = request.nextUrl.searchParams.get("status");

  if (!restaurantId) {
    return NextResponse.json(
      { error: "restaurant_id is required" },
      { status: 400 }
    );
  }

  let query = supabaseAdmin
    .from("orders")
    .select("*, order_items(*), tables(table_number), sessions(id)")
    .eq("restaurant_id", restaurantId)
    .order("created_at", { ascending: false });

  if (status) {
    query = query.eq("status", status);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
