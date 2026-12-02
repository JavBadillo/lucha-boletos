-- LuchaBoletos: datos iniciales de la arena, sus asientos y los eventos de prueba.
-- Se ejecuta UNA sola vez, después de 001 y 002. Si se repite, duplica datos.

-- 1) Recinto
insert into public.venues (name, address, city)
values ('Arena Pepe Cisneros', 'Calzada Madero 113, Centro', 'Oaxaca');

-- 2) Zonas
insert into public.zones (venue_id, name, kind, capacity, sort_order)
select v.id, z.name, z.kind, z.capacity, z.sort_order
from public.venues v
cross join (
  values
    ('Filas', 'numbered', null::integer, 1),
    ('Zona especial', 'numbered', null::integer, 2),
    ('Entrada general', 'general', 200, 3)
) as z (name, kind, capacity, sort_order)
where v.name = 'Arena Pepe Cisneros';

-- 3) Asientos de las Filas: 4 filas de 80.
-- Etiquetas: fila 1 = 1 a 80, fila 2 = 101 a 180, fila 3 = 201 a 280, fila 4 = 301 a 380.
insert into public.seats (zone_id, row_number, seat_number, label)
select z.id, r.n, s.n, ((r.n - 1) * 100 + s.n)::text
from public.zones z
cross join generate_series(1, 4) as r (n)
cross join generate_series(1, 80) as s (n)
where z.name = 'Filas';

-- 4) Asientos de la Zona especial: 3 filas de 30.
-- Etiquetas: fila 1 = 1 a 30, fila 2 = 31 a 60, fila 3 = 61 a 90.
insert into public.seats (zone_id, row_number, seat_number, label)
select z.id, r.n, s.n, ((r.n - 1) * 30 + s.n)::text
from public.zones z
cross join generate_series(1, 3) as r (n)
cross join generate_series(1, 30) as s (n)
where z.name = 'Zona especial';

-- 5) Eventos de prueba (hora de Oaxaca, UTC-6)
insert into public.events (venue_id, slug, name, starts_at, poster_url, status)
select v.id, e.slug, e.name, e.starts_at::timestamptz, e.poster_url, 'published'
from public.venues v
cross join (
  values
    (
      'dia-de-la-lucha-libre',
      'Celebrando el Día de la Lucha Libre',
      '2026-09-27 17:30:00-06',
      '/images/events/2026-09-27-dia-de-la-lucha-libre.jpg'
    ),
    (
      'ofrenda-extrema',
      'Ofrenda Extrema en el Ring',
      '2026-11-29 17:30:00-06',
      '/images/events/2026-11-29-ofrenda-extrema.jpg'
    )
) as e (slug, name, starts_at, poster_url)
where v.name = 'Arena Pepe Cisneros';

-- 6) Precios de Ofrenda Extrema (tomados del cartel)
insert into public.event_prices (event_id, zone_id, row_number, ticket_type, price)
select ev.id, z.id, p.fila, p.tipo, p.precio
from public.events ev
join (
  values
    ('Filas', 1, 'standard', 450.00),
    ('Filas', 2, 'standard', 400.00),
    ('Filas', 3, 'standard', 380.00),
    ('Filas', 4, 'standard', 350.00),
    ('Zona especial', 1, 'standard', 380.00),
    ('Zona especial', 2, 'standard', 350.00),
    ('Zona especial', 3, 'standard', 300.00),
    ('Entrada general', null, 'adult', 250.00),
    ('Entrada general', null, 'child', 100.00)
) as p (zona, fila, tipo, precio) on true
join public.zones z on z.name = p.zona
where ev.slug = 'ofrenda-extrema';

-- 7) Disponibilidad: cada asiento numerado queda disponible en cada evento.
insert into public.event_seats (event_id, seat_id)
select e.id, s.id
from public.events e
cross join public.seats s;