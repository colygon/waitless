import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  const { sessionId } = await request.json();

  if (!sessionId) {
    return NextResponse.json(
      { error: "sessionId is required" },
      { status: 400 }
    );
  }

  // Close the session
  const { data: session, error } = await supabaseAdmin
    .from("sessions")
    .update({
      status: "closed",
      ended_at: new Date().toISOString(),
    })
    .eq("id", sessionId)
    .select("table_id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Set table to available
  if (session) {
    await supabaseAdmin
      .from("tables")
      .update({ status: "available" })
      .eq("id", session.table_id);
  }

  return NextResponse.json({ success: true });
}
