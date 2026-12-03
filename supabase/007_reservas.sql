-- LuchaBoletos: reservas temporales y pedidos (carrito).
-- Todas las operaciones que cambian el inventario de una función bloquean
-- primero la fila del evento (for update). Así, si dos personas reservan
-- al mismo tiempo, una espera a la otra y nunca se aparta dos veces lo mismo.

-- ===== Funciones internas (solo las usa el servidor) =====

-- Marca como vencidos los pedidos pendientes que no se pagaron a tiempo
-- y regresa sus asientos a disponibles.
create or replace function public.liberar_reservas_vencidas(p_evento uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.orders
  set status = 'expired'
  where event_id = p_evento
    and status = 'pending'
    and expires_at < now();

  update public.event_seats
  set status = 'available', reserved_until = null
  where event_id = p_evento
    and status = 'reserved'
    and reserved_until < now();
end;
$$;

-- Cancela los pedidos pendientes de una persona para una función
-- y libera los asientos que tenían apartados.
create or replace function public.cancelar_pedidos_pendientes(
  p_usuario uuid,
  p_evento uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.event_seats es
  set status = 'available', reserved_until = null
  from public.order_items oi
  join public.orders o on o.id = oi.order_id
  where oi.event_seat_id = es.id
    and o.user_id = p_usuario
    and o.event_id = p_evento
    and o.status = 'pending'
    and es.status = 'reserved';

  update public.orders
  set status = 'cancelled'
  where user_id = p_usuario
    and event_id = p_evento
    and status = 'pending';
end;
$$;

revoke all on function public.liberar_reservas_vencidas(uuid)
  from public, anon, authenticated;
revoke all on function public.cancelar_pedidos_pendientes(uuid, uuid)
  from public, anon, authenticated;

-- ===== reservar_boletos: crea el carrito y aparta los boletos =====

create or replace function public.reservar_boletos(
  p_slug text,
  p_asientos uuid[] default '{}',
  p_adultos integer default 0,
  p_ninos integer default 0
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_minutos constant integer := 10;
  v_usuario uuid := auth.uid();
  v_evento public.events%rowtype;
  v_ids uuid[] := coalesce(p_asientos, '{}');
  v_vence timestamptz := now() + make_interval(mins => v_minutos);
  v_cotizacion jsonb;
  v_pedido uuid;
  v_zona_general uuid;
  v_asiento jsonb;
  v_general jsonb;
begin
  if v_usuario is null then
    raise exception 'Inicia sesión para reservar tus boletos.';
  end if;

  -- 1) Bloquea el evento: quien llegue después espera su turno.
  select * into v_evento
  from public.events
  where slug = p_slug and status = 'published'
  for update;

  if not found then
    raise exception 'La función no existe o no está publicada.';
  end if;

  if v_evento.starts_at <= now() then
    raise exception 'La venta de esta función ya terminó.';
  end if;

  -- 2) Limpia reservas vencidas y reemplaza el carrito anterior de esta persona.
  perform public.liberar_reservas_vencidas(v_evento.id);
  perform public.cancelar_pedidos_pendientes(v_usuario, v_evento.id);

  -- 3) Revisa todo y calcula precios con la misma función de la Etapa 9.
  v_cotizacion := public.cotizar_compra(p_slug, v_ids, p_adultos, p_ninos);

  -- 4) Crea el pedido pendiente.
  insert into public.orders (
    user_id, event_id, channel, status, total, expires_at, created_by
  )
  values (
    v_usuario, v_evento.id, 'online', 'pending',
    (v_cotizacion ->> 'total')::numeric, v_vence, v_usuario
  )
  returning id into v_pedido;

  -- 5) Un renglón por asiento, y cada asiento queda reservado.
  for v_asiento in
    select value from jsonb_array_elements(v_cotizacion -> 'asientos')
  loop
    insert into public.order_items (
      order_id, event_seat_id, zone_id, ticket_type, quantity, unit_price
    )
    select v_pedido, es.id, s.zone_id, 'standard', 1,
           (v_asiento ->> 'precio')::numeric
    from public.event_seats es
    join public.seats s on s.id = es.seat_id
    where es.id = (v_asiento ->> 'event_seat_id')::uuid;

    update public.event_seats
    set status = 'reserved', reserved_until = v_vence
    where id = (v_asiento ->> 'event_seat_id')::uuid;
  end loop;

  -- 6) Un renglón por cada tipo de entrada general (adultos, niños).
  if jsonb_array_length(v_cotizacion -> 'generales') > 0 then
    select z.id into v_zona_general
    from public.zones z
    where z.venue_id = v_evento.venue_id and z.kind = 'general';

    for v_general in
      select value from jsonb_array_elements(v_cotizacion -> 'generales')
    loop
      insert into public.order_items (
        order_id, event_seat_id, zone_id, ticket_type, quantity, unit_price
      )
      values (
        v_pedido, null, v_zona_general,
        v_general ->> 'tipo',
        (v_general ->> 'cantidad')::integer,
        (v_general ->> 'precio_unitario')::numeric
      );
    end loop;
  end if;

  return v_pedido;
end;
$$;

-- ===== cancelar_pedido: la persona cancela su carrito =====

create or replace function public.cancelar_pedido(p_pedido uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_evento uuid;
  v_pedido public.orders%rowtype;
begin
  select event_id into v_evento
  from public.orders
  where id = p_pedido;

  if not found then
    raise exception 'No se encontró el pedido.';
  end if;

  -- Mismo orden de bloqueo que reservar_boletos: primero el evento.
  perform 1 from public.events where id = v_evento for update;

  select * into v_pedido
  from public.orders
  where id = p_pedido
  for update;

  if v_pedido.user_id is distinct from auth.uid() then
    raise exception 'No se encontró el pedido.';
  end if;

  if v_pedido.status <> 'pending' then
    raise exception 'Este pedido ya no se puede cancelar.';
  end if;

  update public.event_seats es
  set status = 'available', reserved_until = null
  from public.order_items oi
  where oi.order_id = p_pedido
    and oi.event_seat_id = es.id
    and es.status = 'reserved';

  update public.orders
  set status = 'cancelled'
  where id = p_pedido;
end;
$$;

-- Solo las personas con sesión iniciada pueden reservar y cancelar.
revoke all on function public.reservar_boletos(text, uuid[], integer, integer)
  from public, anon;
grant execute on function public.reservar_boletos(text, uuid[], integer, integer)
  to authenticated;

revoke all on function public.cancelar_pedido(uuid) from public, anon;
grant execute on function public.cancelar_pedido(uuid) to authenticated;