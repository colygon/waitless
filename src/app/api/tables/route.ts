import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const restaurantId = request.nextUrl.searchParams.get("restaurant_id");

  if (!restaurantId) {
    return NextResponse.json(
      { error: "restaurant_id is required" },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("tables")
    .select("*")
    .eq("restaurant_id", restaurantId)
    .order("table_number");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const { restaurant_id, table_number } = await request.json();

  if (!restaurant_id || !table_number) {
    return NextResponse.json(
      { error: "restaurant_id and table_number are required" },
      { status: 400 }
    );
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const { data, error } = await supabaseAdmin
    .from("tables")
    .insert({
      restaurant_id,
      table_number,
      status: "available",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Update QR code URL with the table's ID
  const qrUrl = `${appUrl}/t/${data.id}`;
  await supabaseAdmin
    .from("tables")
    .update({ qr_code_url: qrUrl })
    .eq("id", data.id);

  return NextResponse.json({ ...data, qr_code_url: qrUrl });
}

export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const { error } = await supabaseAdmin
    .from("tables")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
