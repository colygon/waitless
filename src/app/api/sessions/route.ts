import { NextRequest, NextResponse } from "next/server";
import { getOrCreateSession } from "@/lib/ai/session";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  const { tableId } = await request.json();

  if (!tableId) {
    return NextResponse.json(
      { error: "tableId is required" },
      { status: 400 }
    );
  }

  const session = await getOrCreateSession(tableId);

  if (!session) {
    return NextResponse.json(
      { error: "Failed to create session. Is the table ID valid?" },
      { status: 404 }
    );
  }

  return NextResponse.json(session);
}

export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("id");
  const tableId = request.nextUrl.searchParams.get("table_id");

  if (sessionId) {
    const { data, error } = await supabaseAdmin
      .from("sessions")
      .select("*, orders(*, order_items(*))")
      .eq("id", sessionId)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    return NextResponse.json(data);
  }

  if (tableId) {
    const { data } = await supabaseAdmin
      .from("sessions")
      .select("*")
      .eq("table_id", tableId)
      .eq("status", "active")
      .order("started_at", { ascending: false })
      .limit(1)
      .single();

    return NextResponse.json(data);
  }

  return NextResponse.json(
    { error: "id or table_id is required" },
    { status: 400 }
  );
}
