-- Restaurants
create table restaurants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  settings jsonb default '{}',
  created_at timestamptz default now()
);

-- Tables
create table tables (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references restaurants(id) on delete cascade not null,
  table_number text not null,
  qr_code_url text,
  status text default 'available' check (status in ('available', 'occupied', 'needs_service')),
  created_at timestamptz default now(),
  unique(restaurant_id, table_number)
);

-- Menu Items
create table menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references restaurants(id) on delete cascade not null,
  name text not null,
  description text,
  price numeric(10,2) not null,
  category text not null,
  allergens text[] default '{}',
  dietary_tags text[] default '{}',
  available boolean default true,
  image_url text,
  sort_order integer default 0,
  created_at timestamptz default now()
);

-- Sessions (one per table visit)
create table sessions (
  id uuid primary key default gen_random_uuid(),
  table_id uuid references tables(id) on delete cascade not null,
  restaurant_id uuid references restaurants(id) on delete cascade not null,
  status text default 'active' check (status in ('active', 'check_requested', 'paid', 'closed')),
  started_at timestamptz default now(),
  ended_at timestamptz
);

-- Messages (conversation history)
create table messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references sessions(id) on delete cascade not null,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

-- Orders
create table orders (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references sessions(id) on delete cascade not null,
  restaurant_id uuid references restaurants(id) on delete cascade not null,
  table_id uuid references tables(id) on delete cascade not null,
  status text default 'pending' check (status in ('pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled')),
  total numeric(10,2),
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Order Items
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade not null,
  menu_item_id uuid references menu_items(id) not null,
  name text not null,
  quantity integer not null default 1,
  unit_price numeric(10,2) not null,
  modifiers text[] default '{}',
  notes text,
  created_at timestamptz default now()
);

-- Payments
create table payments (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references sessions(id) on delete cascade not null,
  order_id uuid references orders(id),
  amount numeric(10,2) not null,
  method text default 'card' check (method in ('card', 'cash')),
  stripe_session_id text,
  stripe_payment_intent_id text,
  status text default 'pending' check (status in ('pending', 'completed', 'failed', 'refunded')),
  created_at timestamptz default now()
);

-- Enable Realtime on key tables
alter publication supabase_realtime add table orders;
alter publication supabase_realtime add table sessions;
alter publication supabase_realtime add table messages;

-- RLS (permissive for prototype)
alter table restaurants enable row level security;
alter table tables enable row level security;
alter table menu_items enable row level security;
alter table sessions enable row level security;
alter table messages enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table payments enable row level security;

-- Public read access for guest-facing data
create policy "Public read restaurants" on restaurants for select using (true);
create policy "Public read tables" on tables for select using (true);
create policy "Public read menu_items" on menu_items for select using (true);
create policy "Public read sessions" on sessions for select using (true);
create policy "Public read messages" on messages for select using (true);
create policy "Public read orders" on orders for select using (true);
create policy "Public read order_items" on order_items for select using (true);
create policy "Public read payments" on payments for select using (true);

-- Authenticated write for staff
create policy "Auth manage restaurants" on restaurants for all using (auth.role() = 'authenticated');
create policy "Auth manage tables" on tables for all using (auth.role() = 'authenticated');
create policy "Auth manage menu_items" on menu_items for all using (auth.role() = 'authenticated');
create policy "Auth manage sessions" on sessions for all using (auth.role() = 'authenticated');
create policy "Auth manage messages" on messages for all using (auth.role() = 'authenticated');
create policy "Auth manage orders" on orders for all using (auth.role() = 'authenticated');
create policy "Auth manage order_items" on order_items for all using (auth.role() = 'authenticated');
create policy "Auth manage payments" on payments for all using (auth.role() = 'authenticated');

-- Allow anonymous inserts for guest sessions/messages (handled via service role in API routes)
create policy "Anon insert sessions" on sessions for insert with check (true);
create policy "Anon insert messages" on messages for insert with check (true);
