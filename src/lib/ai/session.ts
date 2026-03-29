import { supabaseAdmin } from "@/lib/supabase/admin";
import type { Session, Message } from "@/types/database";

export async function getOrCreateSession(
  tableId: string
): Promise<Session | null> {
  // Check for an existing active session
  const { data: existing } = await supabaseAdmin
    .from("sessions")
    .select("*")
    .eq("table_id", tableId)
    .eq("status", "active")
    .order("started_at", { ascending: false })
    .limit(1)
    .single();

  if (existing) return existing as Session;

  // Get the table's restaurant_id
  const { data: table } = await supabaseAdmin
    .from("tables")
    .select("restaurant_id")
    .eq("id", tableId)
    .single();

  if (!table) return null;

  // Create a new session
  const { data: session } = await supabaseAdmin
    .from("sessions")
    .insert({
      table_id: tableId,
      restaurant_id: table.restaurant_id,
      status: "active",
    })
    .select()
    .single();

  // Mark table as occupied
  await supabaseAdmin
    .from("tables")
    .update({ status: "occupied" })
    .eq("id", tableId);

  return session as Session | null;
}

export async function getSessionMessages(
  sessionId: string
): Promise<Array<{ role: "user" | "assistant"; content: string }>> {
  const { data } = await supabaseAdmin
    .from("messages")
    .select("role, content")
    .eq("session_id", sessionId)
    .in("role", ["user", "assistant"])
    .order("created_at", { ascending: true })
    .limit(50);

  return (
    (data as Pick<Message, "role" | "content">[])?.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })) ?? []
  );
}

export async function saveMessage(
  sessionId: string,
  role: "user" | "assistant",
  content: string,
  metadata: Record<string, unknown> = {}
) {
  await supabaseAdmin.from("messages").insert({
    session_id: sessionId,
    role,
    content,
    metadata,
  });
}
