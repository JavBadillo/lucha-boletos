-- LuchaBoletos: lugares disponibles en la entrada general de un evento.
-- Los pedidos están protegidos por RLS, así que esta función los cuenta por su
-- cuenta (security definer) y solo devuelve un número, sin mostrar ningún pedido.

create or replace function public.general_disponibles(p_slug text)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select greatest(
    coalesce(z.capacity, 0) - coalesce((
      select sum(oi.quantity)
      from public.order_items oi
      join public.orders o on o.id = oi.order_id
      where o.event_id = e.id
        and oi.zone_id = z.id
        and (
          o.status = 'paid'
          or (o.status = 'pending' and o.expires_at > now())
        )
    ), 0),
    0
  )::integer
  from public.events e
  join public.zones z on z.venue_id = e.venue_id and z.kind = 'general'
  where e.slug = p_slug
    and e.status = 'published';
$$;

revoke all on function public.general_disponibles(text) from public;
grant execute on function public.general_disponibles(text) to anon, authenticated;