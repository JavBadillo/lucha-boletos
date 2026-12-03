-- LuchaBoletos: calcula en el servidor el total de una selección.
-- No confía en los precios del navegador: los toma de la base de datos.
-- Revisa: evento publicado, asientos válidos y disponibles, sin repetidos,
-- máximo 10 boletos, cupo de entrada general y que todo tenga precio.

create or replace function public.cotizar_compra(
  p_slug text,
  p_asientos uuid[] default '{}',
  p_adultos integer default 0,
  p_ninos integer default 0
)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_maximo constant integer := 10;
  v_evento public.events%rowtype;
  v_ids uuid[] := coalesce(p_asientos, '{}');
  v_cantidad_asientos integer := cardinality(coalesce(p_asientos, '{}'));
  v_encontrados integer;
  v_sin_precio integer;
  v_no_disponibles integer;
  v_subtotal_asientos numeric(10, 2);
  v_asientos jsonb;
  v_zona_general uuid;
  v_precio_adulto numeric(10, 2);
  v_precio_nino numeric(10, 2);
  v_disponibles_general integer;
  v_generales jsonb := '[]'::jsonb;
  v_total numeric(10, 2);
begin
  -- 1) Cantidades válidas
  if p_adultos < 0 or p_ninos < 0 then
    raise exception 'Las cantidades no pueden ser negativas.';
  end if;

  if v_cantidad_asientos + p_adultos + p_ninos = 0 then
    raise exception 'Elige al menos un boleto.';
  end if;

  if v_cantidad_asientos + p_adultos + p_ninos > v_maximo then
    raise exception 'Puedes comprar hasta % boletos por compra.', v_maximo;
  end if;

  if v_cantidad_asientos <> (select count(distinct x) from unnest(v_ids) as x) then
    raise exception 'Hay asientos repetidos en la selección.';
  end if;

  -- 2) El evento existe y está publicado
  select * into v_evento
  from public.events
  where slug = p_slug and status = 'published';

  if not found then
    raise exception 'La función no existe o no está publicada.';
  end if;

  -- 3) Asientos: pertenecen al evento, están disponibles y tienen precio
  select
    count(*),
    count(*) filter (where datos.precio is null),
    count(*) filter (
      where not (
        datos.status = 'available'
        or (datos.status = 'reserved' and datos.reserved_until < now())
      )
    ),
    coalesce(sum(datos.precio), 0),
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'event_seat_id', datos.id,
          'etiqueta', datos.label,
          'fila', datos.row_number,
          'zona', datos.zona,
          'precio', datos.precio
        )
        order by datos.orden_zona, datos.row_number, datos.seat_number
      ),
      '[]'::jsonb
    )
  into v_encontrados, v_sin_precio, v_no_disponibles, v_subtotal_asientos, v_asientos
  from (
    select
      es.id,
      es.status,
      es.reserved_until,
      s.label,
      s.row_number,
      s.seat_number,
      z.name as zona,
      z.sort_order as orden_zona,
      ep.price as precio
    from public.event_seats es
    join public.seats s on s.id = es.seat_id
    join public.zones z on z.id = s.zone_id
    left join public.event_prices ep
      on ep.event_id = es.event_id
     and ep.zone_id = z.id
     and ep.row_number = s.row_number
     and ep.ticket_type = 'standard'
    where es.event_id = v_evento.id
      and es.id = any (v_ids)
  ) as datos;

  if v_encontrados <> v_cantidad_asientos then
    raise exception 'Uno o más asientos no pertenecen a esta función.';
  end if;

  if v_no_disponibles > 0 then
    raise exception 'Uno o más asientos ya no están disponibles. Actualiza el plano.';
  end if;

  if v_sin_precio > 0 then
    raise exception 'Hay asientos sin precio para esta función.';
  end if;

  -- 4) Entrada general: precio y cupo
  if p_adultos + p_ninos > 0 then
    select z.id into v_zona_general
    from public.zones z
    where z.venue_id = v_evento.venue_id and z.kind = 'general';

    select price into v_precio_adulto
    from public.event_prices
    where event_id = v_evento.id and zone_id = v_zona_general and ticket_type = 'adult';

    select price into v_precio_nino
    from public.event_prices
    where event_id = v_evento.id and zone_id = v_zona_general and ticket_type = 'child';

    if (p_adultos > 0 and v_precio_adulto is null)
       or (p_ninos > 0 and v_precio_nino is null) then
      raise exception 'La entrada general no tiene precio para esta función.';
    end if;

    v_disponibles_general := public.general_disponibles(p_slug);

    if p_adultos + p_ninos > v_disponibles_general then
      raise exception 'Solo quedan % lugares en la entrada general.', v_disponibles_general;
    end if;

    if p_adultos > 0 then
      v_generales := v_generales || jsonb_build_array(jsonb_build_object(
        'tipo', 'adult',
        'cantidad', p_adultos,
        'precio_unitario', v_precio_adulto,
        'subtotal', v_precio_adulto * p_adultos
      ));
    end if;

    if p_ninos > 0 then
      v_generales := v_generales || jsonb_build_array(jsonb_build_object(
        'tipo', 'child',
        'cantidad', p_ninos,
        'precio_unitario', v_precio_nino,
        'subtotal', v_precio_nino * p_ninos
      ));
    end if;
  end if;

  -- 5) Total
  v_total := v_subtotal_asientos
    + coalesce(v_precio_adulto * p_adultos, 0)
    + coalesce(v_precio_nino * p_ninos, 0);

  return jsonb_build_object(
    'asientos', v_asientos,
    'generales', v_generales,
    'total', v_total
  );
end;
$$;

revoke all on function public.cotizar_compra(text, uuid[], integer, integer) from public;
grant execute on function public.cotizar_compra(text, uuid[], integer, integer)
  to anon, authenticated;