export type Restaurant = {
  id: string;
  name: string;
  description: string | null;
  settings: Record<string, unknown>;
  created_at: string;
};

export type Table = {
  id: string;
  restaurant_id: string;
  table_number: string;
  qr_code_url: string | null;
  status: "available" | "occupied" | "needs_service";
  created_at: string;
};

export type MenuItem = {
  id: string;
  restaurant_id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  allergens: string[];
  dietary_tags: string[];
  available: boolean;
  image_url: string | null;
  sort_order: number;
  created_at: string;
};

export type Session = {
  id: string;
  table_id: string;
  restaurant_id: string;
  status: "active" | "check_requested" | "paid" | "closed";
  started_at: string;
  ended_at: string | null;
};

export type Message = {
  id: string;
  session_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  metadata: Record<string, unknown>;
  created_at: string;
};

export type Order = {
  id: string;
  session_id: string;
  restaurant_id: string;
  table_id: string;
  status:
    | "pending"
    | "confirmed"
    | "preparing"
    | "ready"
    | "delivered"
    | "cancelled";
  total: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  menu_item_id: string;
  name: string;
  quantity: number;
  unit_price: number;
  modifiers: string[];
  notes: string | null;
  created_at: string;
};

export type Payment = {
  id: string;
  session_id: string;
  order_id: string | null;
  amount: number;
  method: "card" | "cash";
  stripe_session_id: string | null;
  stripe_payment_intent_id: string | null;
  status: "pending" | "completed" | "failed" | "refunded";
  created_at: string;
};

// Joined types for convenience
export type OrderWithItems = Order & {
  order_items: (OrderItem & { menu_item?: MenuItem })[];
};

export type SessionWithOrders = Session & {
  orders: OrderWithItems[];
  table?: Table;
};

export type TableWithSession = Table & {
  active_session?: Session | null;
};
