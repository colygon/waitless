import { NextRequest } from "next/server";
import { streamText, stepCountIs } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { buildSystemPrompt } from "@/lib/ai/prompts";
import { createOrderingTools } from "@/lib/ai/tools";
import { getSessionMessages, saveMessage } from "@/lib/ai/session";
import type { MenuItem, Restaurant } from "@/types/database";

export async function POST(request: NextRequest) {
  const { sessionId, message } = await request.json();

  if (!sessionId || !message) {
    return new Response("sessionId and message are required", { status: 400 });
  }

  // Load session
  const { data: session } = await supabaseAdmin
    .from("sessions")
    .select("*, tables(*)")
    .eq("id", sessionId)
    .single();

  if (!session) {
    return new Response("Session not found", { status: 404 });
  }

  // Load restaurant and menu
  const [{ data: restaurant }, { data: menuItems }] = await Promise.all([
    supabaseAdmin
      .from("restaurants")
      .select("*")
      .eq("id", session.restaurant_id)
      .single(),
    supabaseAdmin
      .from("menu_items")
      .select("*")
      .eq("restaurant_id", session.restaurant_id)
      .eq("available", true)
      .order("category")
      .order("sort_order"),
  ]);

  if (!restaurant) {
    return new Response("Restaurant not found", { status: 404 });
  }

  // Load conversation history
  const history = await getSessionMessages(sessionId);

  // Save user message
  await saveMessage(sessionId, "user", message);

  // Build system prompt with menu context
  const systemPrompt = buildSystemPrompt(
    restaurant as Restaurant,
    (menuItems ?? []) as MenuItem[]
  );

  // Add menu item IDs to system prompt for tool use
  const menuReference = (menuItems ?? [])
    .map(
      (item: MenuItem) =>
        `ID: ${item.id} | ${item.name} | $${Number(item.price).toFixed(2)}`
    )
    .join("\n");

  const fullSystemPrompt = `${systemPrompt}\n\n## Menu Item IDs (for placing orders)\n${menuReference}`;

  // Create tools
  const tools = createOrderingTools(
    sessionId,
    session.table_id,
    session.restaurant_id
  );

  // Stream response
  const result = streamText({
    model: anthropic("claude-sonnet-4-5-20250514"),
    system: fullSystemPrompt,
    messages: [
      ...history,
      { role: "user", content: message },
    ],
    tools,
    stopWhen: stepCountIs(3),
    onFinish: async ({ text }) => {
      if (text) {
        await saveMessage(sessionId, "assistant", text);
      }
    },
  });

  return result.toUIMessageStreamResponse();
}
