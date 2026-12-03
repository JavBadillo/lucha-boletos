-- LuchaBoletos: función de aniversario (20 de diciembre de 2026, 5:30 p.m.).
-- Cartelera por confirmar. Cartel y precios PROVISIONALES:
--   - El cartel es una imagen que dice "Cartel por publicar".
--   - Los precios se copian de Ofrenda Extrema hasta que la arena los confirme.
-- Se ejecuta UNA sola vez.

-- 1) La función
insert into public.events (venue_id, slug, name, description, starts_at, poster_url, status)
select
  v.id,
  'funcion-de-aniversario',
  'Función de Aniversario',
  'Cartelera por confirmar.',
  '2026-12-20 17:30:00-06'::timestamptz,
  '/images/events/cartel-por-publicar.svg',
  'published'
from public.venues v
where v.name = 'Arena Pepe Cisneros';

-- 2) Precios provisionales: copia de los de Ofrenda Extrema
insert into public.event_prices (event_id, zone_id, row_number, ticket_type, price)
select nuevo.id, ep.zone_id, ep.row_number, ep.ticket_type, ep.price
from public.event_prices ep
join public.events origen
  on origen.id = ep.event_id and origen.slug = 'ofrenda-extrema'
cross join public.events nuevo
where nuevo.slug = 'funcion-de-aniversario';

-- 3) Disponibilidad: todos los asientos numerados, disponibles
insert into public.event_seats (event_id, seat_id)
select e.id, s.id
from public.events e
cross join public.seats s
where e.slug = 'funcion-de-aniversario';