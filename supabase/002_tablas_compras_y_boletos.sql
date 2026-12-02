-- LuchaBoletos: tablas de pedidos, pagos, boletos y entradas.
-- Se ejecuta UNA sola vez, después de 001_tablas_recinto_y_eventos.sql.

-- Pedidos: una compra completa, en línea o en taquilla.
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id),
  event_id uuid not null references public.events (id),
  channel text not null check (channel in ('online', 'box_office')),
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'cancelled', 'expired')),
  customer_name text,
  total numeric(10, 2) not null default 0 check (total >= 0),
  created_by uuid references public.profiles (id),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- Renglones de un pedido: un asiento numerado, o una cantidad de entradas generales.
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  event_seat_id uuid references public.event_seats (id),
  zone_id uuid not null references public.zones (id),
  ticket_type text not null
    check (ticket_type in ('standard', 'adult', 'child')),
  quantity integer not null default 1 check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  subtotal numeric(10, 2) generated always as (unit_price * quantity) stored,
  created_at timestamptz not null default now(),
  -- Un asiento numerado siempre cuenta como 1.
  check (event_seat_id is null or quantity = 1)
);

-- Pagos de un pedido. Nunca se guardan datos de tarjetas.
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  provider text not null default 'simulated'
    check (provider in ('simulated', 'cash', 'card_terminal', 'mercadopago')),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'refunded')),
  amount numeric(10, 2) not null check (amount >= 0),
  reference text,
  created_at timestamptz not null default now()
);

-- Boletos: uno por persona. El código QR llevará "code", que no se puede adivinar.
create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null references public.order_items (id) on delete cascade,
  event_id uuid not null references public.events (id),
  code uuid not null unique default gen_random_uuid(),
  status text not null default 'valid'
    check (status in ('valid', 'used', 'cancelled')),
  issued_at timestamptz not null default now()
);

-- Entradas registradas. La regla unique impide registrar dos veces el mismo boleto.
create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null unique references public.tickets (id),
  checked_in_at timestamptz not null default now(),
  checked_in_by uuid references public.profiles (id)
);

create index orders_usuario on public.orders (user_id);
create index orders_evento on public.orders (event_id);
create index order_items_pedido on public.order_items (order_id);
create index order_items_asiento on public.order_items (event_seat_id);
create index payments_pedido on public.payments (order_id);
create index tickets_renglon on public.tickets (order_item_id);
create index tickets_evento on public.tickets (event_id);

-- Seguridad: con RLS activo, nadie puede leer ni escribir hasta que
-- creemos las políticas (paso 6.5).
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.tickets enable row level security;
alter table public.check_ins enable row level security;