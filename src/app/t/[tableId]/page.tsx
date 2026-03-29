import { supabaseAdmin } from "@/lib/supabase/admin";
import { getOrCreateSession, getSessionMessages } from "@/lib/ai/session";
import { ChatInterface } from "@/components/guest/chat-interface";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function GuestChatPage({
  params,
}: {
  params: Promise<{ tableId: string }>;
}) {
  const { tableId } = await params;

  // Validate the table exists
  const { data: table } = await supabaseAdmin
    .from("tables")
    .select("*, restaurants(name)")
    .eq("id", tableId)
    .single();

  if (!table) {
    notFound();
  }

  // Get or create session
  const session = await getOrCreateSession(tableId);

  if (!session) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-muted-foreground">
          Unable to start session. Please try scanning the QR code again.
        </p>
      </div>
    );
  }

  // Load existing messages
  const messages = await getSessionMessages(session.id);

  const restaurantName =
    (table.restaurants as { name: string } | null)?.name ?? "the restaurant";

  return (
    <ChatInterface
      sessionId={session.id}
      restaurantName={restaurantName}
      initialMessages={messages}
    />
  );
}
