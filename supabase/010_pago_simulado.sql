-- LuchaBoletos: pago simulado (demostración, sin cobro real).
-- Confirma un pedido pendiente: asientos vendidos, pedido pagado,
-- registro del pago y un boleto por persona con código único.
-- Nunca se reciben ni se guardan datos de tarjetas.

create or replace function public.pagar_pedido_simulado(p_pedido uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_evento uuid;
  v_pedido public.orders%rowtype;
  v_boletos integer := 0;
begin
  if auth.uid() is null then
    raise exception 'Inicia sesión para pagar.';
  end if;

  select event_id into v_evento
  from public.orders
  where id = p_pedido;

  if not found then
    raise exception 'No se encontró el pedido.';
  end if;

  -- Mismo orden de bloqueo que reservar y cancelar: primero el evento.
  perform 1 from public.events where id = v_evento for update;

  select * into v_pedido
  from public.orders
  where id = p_pedido
  for update;

  if v_pedido.user_id is distinct from auth.uid() then
    raise exception 'No se encontró el pedido.';
  end if;

  if v_pedido.status <> 'pending' then
    raise exception 'Este pedido ya no se puede pagar.';
  end if;

  if v_pedido.expires_at <= now() then
    raise exception 'Tu reserva venció. Vuelve a elegir tus boletos.';
  end if;

  -- Revisión extra: cada asiento del pedido sigue apartado.
  if exists (
    select 1
    from public.order_items oi
    join public.event_seats es on es.id = oi.event_seat_id
    where oi.order_id = p_pedido
      and es.status <> 'reserved'
  ) then
    raise exception 'Uno o más asientos ya no están apartados. Vuelve a elegirlos.';
  end if;

  -- 1) Los asientos quedan vendidos.
  update public.event_seats es
  set status = 'sold', reserved_until = null
  from public.order_items oi
  where oi.order_id = p_pedido
    and oi.event_seat_id = es.id;

  -- 2) El pedido queda pagado.
  update public.orders
  set status = 'paid'
  where id = p_pedido;

  -- 3) Registro del pago de demostración.
  insert into public.payments (order_id, provider, status, amount, reference)
  values (
    p_pedido,
    'simulated',
    'approved',
    v_pedido.total,
    'SIM-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))
  );

  -- 4) Un boleto por persona: uno por asiento y uno por cada entrada general.
  insert into public.tickets (order_item_id, event_id)
  select oi.id, v_pedido.event_id
  from public.order_items oi
  cross join lateral generate_series(1, oi.quantity)
  where oi.order_id = p_pedido;

  get diagnostics v_boletos = row_count;

  return v_boletos;
end;
$$;

revoke all on function public.pagar_pedido_simulado(uuid) from public, anon;
grant execute on function public.pagar_pedido_simulado(uuid) to authenticated;