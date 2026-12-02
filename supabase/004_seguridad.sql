-- LuchaBoletos: permisos y políticas de seguridad (RLS).
-- Se ejecuta UNA sola vez, después de 001, 002 y 003.

-- 1) Funciones auxiliares: dicen si quien consulta es administrador o personal.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.role from public.profiles p where p.id = (select auth.uid())) = 'admin',
    false
  );
$$;

create function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.role from public.profiles p where p.id = (select auth.uid()))
      in ('admin', 'box_office'),
    false
  );
$$;

revoke all on function public.is_admin() from public, anon, authenticated;
revoke all on function public.is_staff() from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_staff() to authenticated;

-- 2) Perfil automático: cuando alguien se registra, se crea su fila en profiles.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3) Permisos de acceso a las tablas (primer candado).
grant select on public.venues, public.zones, public.seats, public.events,
  public.event_prices, public.event_seats to anon, authenticated;

grant insert, update, delete on public.venues, public.zones, public.seats,
  public.events, public.event_prices to authenticated;

grant select on public.profiles, public.orders, public.order_items,
  public.payments, public.tickets, public.check_ins to authenticated;

-- Solo se puede editar el nombre del perfil; el rol no.
grant update (full_name) on public.profiles to authenticated;

-- 4) Políticas RLS (segundo candado): qué filas puede ver o modificar cada quien.

-- Recinto, zonas y asientos: los ve cualquiera.
create policy "Todos ven los recintos"
  on public.venues for select to anon, authenticated using (true);
create policy "Todos ven las zonas"
  on public.zones for select to anon, authenticated using (true);
create policy "Todos ven los asientos"
  on public.seats for select to anon, authenticated using (true);

-- Eventos, precios y disponibilidad: cualquiera ve los publicados; el personal ve todos.
create policy "Todos ven los eventos publicados"
  on public.events for select to anon, authenticated
  using (status = 'published');
create policy "El personal ve todos los eventos"
  on public.events for select to authenticated using (public.is_staff());

create policy "Todos ven los precios de eventos publicados"
  on public.event_prices for select to anon, authenticated
  using (exists (
    select 1 from public.events e
    where e.id = event_prices.event_id and e.status = 'published'
  ));
create policy "El personal ve todos los precios"
  on public.event_prices for select to authenticated using (public.is_staff());

create policy "Todos ven la disponibilidad de eventos publicados"
  on public.event_seats for select to anon, authenticated
  using (exists (
    select 1 from public.events e
    where e.id = event_seats.event_id and e.status = 'published'
  ));
create policy "El personal ve toda la disponibilidad"
  on public.event_seats for select to authenticated using (public.is_staff());

-- Administradores: gestionan recinto, zonas, asientos, eventos y precios.
create policy "Administradores gestionan recintos"
  on public.venues for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "Administradores gestionan zonas"
  on public.zones for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "Administradores gestionan asientos"
  on public.seats for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "Administradores gestionan eventos"
  on public.events for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "Administradores gestionan precios"
  on public.event_prices for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Perfiles: cada persona ve y edita el suyo; el administrador ve todos.
create policy "Cada persona ve su perfil"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_admin());
create policy "Cada persona edita su perfil"
  on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Pedidos: cada cliente ve los suyos; el personal ve todos.
create policy "Clientes ven sus pedidos y el personal ve todos"
  on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or public.is_staff());

-- Renglones, pagos y boletos: se ven solo si se puede ver el pedido al que pertenecen.
create policy "Se ven los renglones de los pedidos visibles"
  on public.order_items for select to authenticated
  using (exists (
    select 1 from public.orders o where o.id = order_items.order_id
  ));
create policy "Se ven los pagos de los pedidos visibles"
  on public.payments for select to authenticated
  using (exists (
    select 1 from public.orders o where o.id = payments.order_id
  ));
create policy "Se ven los boletos de los pedidos visibles"
  on public.tickets for select to authenticated
  using (exists (
    select 1 from public.order_items i where i.id = tickets.order_item_id
  ));

-- Entradas registradas: solo el personal.
create policy "El personal ve las entradas registradas"
  on public.check_ins for select to authenticated using (public.is_staff());