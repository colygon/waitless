import { NextRequest, NextResponse } from "next/server";
import { generateObject } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { z } from "zod";

const MenuItemSchema = z.object({
  name: z.string().describe("The name of the menu item"),
  description: z.string().optional().describe("A brief description"),
  price: z.number().describe("Price in dollars"),
  category: z.string().describe("Category like Appetizers, Entrees, Drinks, Desserts, etc."),
  allergens: z.array(z.string()).optional().describe("Common allergens: gluten, dairy, nuts, shellfish, soy, eggs"),
  dietary_tags: z.array(z.string()).optional().describe("Tags like vegetarian, vegan, gluten-free, spicy"),
});

const MenuExtractionSchema = z.object({
  items: z.array(MenuItemSchema),
  restaurant_name: z.string().optional().describe("Restaurant name if visible on the menu"),
});

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");
    const mimeType = file.type || "image/jpeg";

    const { object } = await generateObject({
      model: anthropic("claude-sonnet-4-5-20250514"),
      schema: MenuExtractionSchema,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Extract all menu items from this restaurant menu image. For each item, extract the name, description, price, category, any allergens mentioned, and dietary tags (vegetarian, vegan, gluten-free, spicy, etc.). Group items by their category as shown on the menu. If prices aren't clearly visible for some items, make your best estimate based on similar items. Return every item you can find.`,
            },
            {
              type: "image",
              image: `data:${mimeType};base64,${base64}`,
            },
          ],
        },
      ],
    });

    return NextResponse.json(object);
  } catch (error) {
    console.error("Menu parse error:", error);
    return NextResponse.json(
      { error: "Failed to parse menu" },
      { status: 500 }
    );
  }
}
