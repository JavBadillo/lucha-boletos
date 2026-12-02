-- LuchaBoletos: tablas del recinto, los eventos y los precios.
-- Se ejecuta UNA sola vez en el SQL Editor de Supabase.

-- Perfiles: una fila por usuario con cuenta, ligada a Supabase Auth.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role text not null default 'customer'
    check (role in ('customer', 'box_office', 'admin')),
  created_at timestamptz not null default now()
);

-- Recintos (por ahora solo uno).
create table public.venues (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  city text,
  created_at timestamptz not null default now()
);

-- Zonas de un recinto: con asientos numerados o de entrada general.
create table public.zones (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references public.venues (id) on delete cascade,
  name text not null,
  kind text not null check (kind in ('numbered', 'general')),
  capacity integer check (capacity is null or capacity > 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (venue_id, name)
);

-- Asientos físicos: se crean una vez y sirven para todas las funciones.
create table public.seats (
  id uuid primary key default gen_random_uuid(),
  zone_id uuid not null references public.zones (id) on delete cascade,
  row_number integer not null check (row_number > 0),
  seat_number integer not null check (seat_number > 0),
  label text not null,
  created_at timestamptz not null default now(),
  unique (zone_id, row_number, seat_number),
  unique (zone_id, label)
);

-- Eventos (funciones).
create table public.events (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references public.venues (id),
  slug text not null unique,
  name text not null,
  description text,
  starts_at timestamptz not null,
  poster_url text,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'cancelled')),
  created_at timestamptz not null default now()
);

-- Precios por evento, zona, fila y tipo de boleto.
-- row_number vacío significa "toda la zona" (por ejemplo, la entrada general).
create table public.event_prices (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  zone_id uuid not null references public.zones (id),
  row_number integer check (row_number is null or row_number > 0),
  ticket_type text not null default 'standard'
    check (ticket_type in ('standard', 'adult', 'child')),
  price numeric(10, 2) not null check (price >= 0),
  created_at timestamptz not null default now()
);

create unique index event_prices_unico
  on public.event_prices (event_id, zone_id, coalesce(row_number, 0), ticket_type);

-- Disponibilidad: una fila por asiento en cada evento.
-- La regla unique impide tener dos veces el mismo asiento en el mismo evento.
create table public.event_seats (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  seat_id uuid not null references public.seats (id) on delete cascade,
  status text not null default 'available'
    check (status in ('available', 'reserved', 'sold')),
  reserved_until timestamptz,
  created_at timestamptz not null default now(),
  unique (event_id, seat_id)
);

create index event_seats_evento_estado on public.event_seats (event_id, status);
create index event_seats_asiento on public.event_seats (seat_id);
create index events_recinto on public.events (venue_id);

-- Seguridad: con RLS activo, nadie puede leer ni escribir hasta que
-- creemos las políticas (paso 6.5).
alter table public.profiles enable row level security;
alter table public.venues enable row level security;
alter table public.zones enable row level security;
alter table public.seats enable row level security;
alter table public.events enable row level security;
alter table public.event_prices enable row level security;
alter table public.event_seats enable row level security;