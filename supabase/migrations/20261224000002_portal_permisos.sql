-- Permisos por tabla y operaciones del portal.
revoke execute on all functions in schema privado from public;
grant execute on function privado.hoy(), privado.rol(), privado.es(text[]), privado.mio(uuid) to authenticated;

do $$ declare t text; begin
  foreach t in array array['perfiles','invitaciones','empresa','catalogo','clientes','contactos','prospectos','notas','cotizaciones','cotizacion_items','proyectos','tareas','enlaces','planes','cobros','pagos','auditoria'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
end $$;

-- Escritura directa: solo estas columnas. Lo demás pasa por funciones.
grant update (nombre, nit, direccion, ciudad, telefono, correo, datos_pago, nota_cotizacion) on public.empresa to authenticated;
grant update (nombre, desde, mensual, orden, activo) on public.catalogo to authenticated;
grant insert (nombre, documento, telefono, correo, direccion, ciudad, notas), update (nombre, documento, telefono, correo, direccion, ciudad, notas, activo) on public.clientes to authenticated;
grant insert, delete on public.contactos to authenticated;
grant insert (nombre, negocio, telefono, correo, servicio, mensaje, origen, responsable, seguimiento), update (nombre, negocio, telefono, correo, servicio, etapa, motivo_perdida, responsable, seguimiento) on public.prospectos to authenticated;
grant insert (prospecto_id, cliente_id, texto) on public.notas to authenticated;
grant insert (cliente_id, nombre, responsable, entrega, descripcion), update (nombre, etapa, responsable, entrega, descripcion) on public.proyectos to authenticated;
grant insert (proyecto_id, titulo, responsable, vence), update (titulo, responsable, vence, hecha), delete on public.tareas to authenticated;
grant insert (proyecto_id, titulo, url), delete on public.enlaces to authenticated;
grant insert (cliente_id, servicio, concepto, valor, dia, inicio, fin), update (servicio, concepto, valor, dia, fin, activo) on public.planes to authenticated;

-- Lectura y escritura por rol
create policy ver on public.perfiles for select to authenticated using (user_id = (select auth.uid()) or (select privado.rol()) is not null);
create policy ver on public.invitaciones for select to authenticated using ((select privado.es('direccion')));
create policy ver on public.empresa for select to authenticated using ((select privado.rol()) is not null);
create policy editar on public.empresa for update to authenticated using ((select privado.es('direccion')));
create policy ver on public.catalogo for select to authenticated using ((select privado.rol()) is not null);
create policy editar on public.catalogo for update to authenticated using ((select privado.es('direccion')));

create policy ver on public.clientes for select to authenticated using ((select privado.es('direccion','comercial','cartera')));
create policy crear on public.clientes for insert to authenticated with check ((select privado.es('direccion','comercial')));
create policy editar on public.clientes for update to authenticated using ((select privado.es('direccion','comercial')));
create policy ver on public.contactos for select to authenticated using ((select privado.es('direccion','comercial','cartera')));
create policy crear on public.contactos for insert to authenticated with check ((select privado.es('direccion','comercial')));
create policy borrar on public.contactos for delete to authenticated using ((select privado.es('direccion','comercial')));

create policy ver on public.prospectos for select to authenticated using ((select privado.es('direccion','comercial')));
create policy crear on public.prospectos for insert to authenticated with check ((select privado.es('direccion','comercial')));
create policy editar on public.prospectos for update to authenticated using ((select privado.es('direccion','comercial')));
create policy ver on public.notas for select to authenticated using ((select privado.es('direccion','comercial')) or (cliente_id is not null and (select privado.es('cartera'))));
create policy crear on public.notas for insert to authenticated with check (autor = (select auth.uid()) and ((select privado.es('direccion','comercial')) or (cliente_id is not null and (select privado.es('cartera')))));

create policy ver on public.cotizaciones for select to authenticated using ((select privado.es('direccion','comercial','cartera')));
create policy ver on public.cotizacion_items for select to authenticated using ((select privado.es('direccion','comercial','cartera')));

create policy ver on public.proyectos for select to authenticated using ((select privado.es('direccion','comercial')) or ((select privado.es('produccion')) and privado.mio(id)));
create policy crear on public.proyectos for insert to authenticated with check ((select privado.es('direccion')));
create policy editar on public.proyectos for update to authenticated using ((select privado.es('direccion')));
create policy ver on public.tareas for select to authenticated using ((select privado.es('direccion','comercial')) or ((select privado.es('produccion')) and privado.mio(proyecto_id)));
create policy crear on public.tareas for insert to authenticated with check ((select privado.es('direccion')));
create policy editar on public.tareas for update to authenticated using ((select privado.es('direccion')));
create policy borrar on public.tareas for delete to authenticated using ((select privado.es('direccion')));
create policy ver on public.enlaces for select to authenticated using ((select privado.es('direccion','comercial')) or ((select privado.es('produccion')) and privado.mio(proyecto_id)));
create policy crear on public.enlaces for insert to authenticated with check ((select privado.es('direccion')) or ((select privado.es('produccion')) and privado.mio(proyecto_id)));
create policy borrar on public.enlaces for delete to authenticated using ((select privado.es('direccion')));

create policy ver on public.planes for select to authenticated using ((select privado.es('direccion','cartera')));
create policy crear on public.planes for insert to authenticated with check ((select privado.es('direccion','cartera')));
create policy editar on public.planes for update to authenticated using ((select privado.es('direccion','cartera')));
create policy ver on public.cobros for select to authenticated using ((select privado.es('direccion','cartera')));
create policy ver on public.pagos for select to authenticated using ((select privado.es('direccion','cartera')));
create policy ver on public.auditoria for select to authenticated using ((select privado.es('direccion')));

-- ───────── Vistas (respetan los permisos de quien consulta) ─────────
create view public.v_cobros with (security_invoker = true) as
  select c.*, k.nombre as cliente, k.telefono, coalesce(p.pagado, 0) as pagado, case when c.anulado then 0 else c.valor - coalesce(p.pagado, 0) end as saldo,
    case when c.anulado then 'anulado' when c.valor <= coalesce(p.pagado, 0) then 'pagado' when c.vence < privado.hoy() then 'vencido'
         when c.vence <= privado.hoy() + 5 then 'proximo' else 'al_dia' end as situacion
  from public.cobros c join public.clientes k on k.id = c.cliente_id
  left join lateral (select sum(valor) as pagado from public.pagos where cobro_id = c.id and not anulado) p on true;
create view public.v_cotizaciones with (security_invoker = true) as
  select c.*, coalesce(k.nombre, nullif(p.negocio, ''), p.nombre) as destinatario, coalesce(k.telefono, p.telefono) as telefono, coalesce(k.correo, p.correo) as correo,
    k.documento, k.direccion, k.ciudad, (c.estado = 'enviada' and c.vence < privado.hoy()) as vencida
  from public.cotizaciones c left join public.clientes k on k.id = c.cliente_id left join public.prospectos p on p.id = c.prospecto_id;
revoke all on public.v_cobros, public.v_cotizaciones from public, anon, authenticated;
grant select on public.v_cobros, public.v_cotizaciones to authenticated;

-- ───────── Acceso ─────────
create function public.mi_acceso() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('nombre', p.nombre, 'rol', p.rol, 'activo', p.activo, 'exige_2fa', p.rol in ('direccion','cartera'), 'listo', privado.rol() is not null)
  from public.perfiles p where p.user_id = (select auth.uid()) $$;

create function public.guardar_usuario(p_correo text, p_nombre text, p_rol text, p_activo boolean default true) returns text
language plpgsql security definer set search_path = '' as $$
declare c text := lower(btrim(p_correo)); u uuid; begin
  perform privado.exigir('direccion');
  select user_id into u from public.perfiles where correo = c;
  if u is null then select id into u from auth.users where lower(email) = c and email_confirmed_at is not null; end if;
  if u = (select auth.uid()) and (p_rol <> 'direccion' or not p_activo) then raise exception 'No puedes quitarte tu propio acceso de Dirección.'; end if;
  if u is not null then
    insert into public.perfiles (user_id, nombre, correo, rol, activo) values (u, btrim(p_nombre), c, p_rol, p_activo)
    on conflict (user_id) do update set nombre = excluded.nombre, rol = excluded.rol, activo = excluded.activo;
    delete from public.invitaciones where correo = c;
    return 'activo';
  end if;
  insert into public.invitaciones (correo, nombre, rol) values (c, btrim(p_nombre), p_rol)
  on conflict (correo) do update set nombre = excluded.nombre, rol = excluded.rol;
  return 'pendiente';
end $$;
create function public.retirar_invitacion(p_correo text) returns void language plpgsql security definer set search_path = '' as $$
begin perform privado.exigir('direccion'); delete from public.invitaciones where correo = lower(btrim(p_correo)); end $$;

-- ───────── Prospectos ─────────
create function privado.cliente_de(p_id uuid) returns uuid language plpgsql security definer set search_path = '' as $$
declare p public.prospectos; k uuid; begin
  select * into p from public.prospectos where id = p_id for update;
  if not found then raise exception 'El prospecto no existe.'; end if;
  if p.cliente_id is not null then return p.cliente_id; end if;
  insert into public.clientes (nombre, telefono, correo, notas)
  values (coalesce(nullif(btrim(p.negocio), ''), p.nombre), p.telefono, p.correo, nullif(p.mensaje, '')) returning id into k;
  if nullif(btrim(p.negocio), '') is not null then insert into public.contactos (cliente_id, nombre, telefono, correo) values (k, p.nombre, p.telefono, p.correo); end if;
  update public.prospectos set cliente_id = k, etapa = 'ganado' where id = p_id;
  update public.cotizaciones set cliente_id = k where prospecto_id = p_id and cliente_id is null;
  return k;
end $$;
create function public.convertir_prospecto(p_id uuid) returns uuid language plpgsql security definer set search_path = '' as $$
begin perform privado.exigir('direccion','comercial'); return privado.cliente_de(p_id); end $$;

-- Formulario público: única puerta sin sesión. Solo crea prospectos y no devuelve nada.
create table privado.envios (origen text not null, creado_en timestamptz not null default now());
create index on privado.envios (creado_en);
create function public.enviar_solicitud(p jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare h jsonb := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb;
  ip text := md5(coalesce(h ->> 'cf-connecting-ip', split_part(h ->> 'x-forwarded-for', ',', 1), '') || 'pf'); tel text := btrim(coalesce(p ->> 'telefono', '')); s text; begin
  if coalesce(p ->> 'sitio', '') <> '' then return; end if; -- campo trampa: los robots lo llenan
  if pg_column_size(p) > 4000 then raise exception 'El mensaje es demasiado largo.'; end if;
  if coalesce(p ->> 'autorizo', '') <> 'true' or coalesce(p ->> 'version', '') = '' then raise exception 'Necesitamos tu autorización para tratar los datos.'; end if;
  if char_length(btrim(coalesce(p ->> 'nombre', ''))) not between 1 and 80 then raise exception 'Escribe tu nombre.'; end if;
  if tel !~ '^[0-9+() -]{7,20}$' or char_length(regexp_replace(tel, '\D', '', 'g')) not between 7 and 15 then raise exception 'Escribe un teléfono válido.'; end if;
  perform pg_advisory_xact_lock(720431);
  delete from privado.envios where creado_en < now() - interval '1 day';
  if (select count(*) from privado.envios where origen = ip and creado_en > now() - interval '1 hour') >= 5 or (select count(*) from privado.envios) >= 200 then
    raise exception 'Recibimos muchas solicitudes. Escríbenos por WhatsApp.'; end if;
  insert into privado.envios (origen) values (ip);
  select slug into s from public.catalogo where slug = p ->> 'servicio';
  insert into public.prospectos (nombre, negocio, telefono, servicio, mensaje, origen, campana, autorizacion_version, autorizacion_en)
  values (btrim(p ->> 'nombre'), nullif(left(btrim(coalesce(p ->> 'negocio', '')), 100), ''), tel, s, nullif(left(btrim(coalesce(p ->> 'mensaje', '')), 600), ''), 'web',
    (select coalesce(jsonb_object_agg(k, left(p ->> k, 120)), '{}') from unnest(array['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) k where coalesce(p ->> k, '') <> ''),
    left(p ->> 'version', 20), now());
end $$;

-- ───────── Cotizaciones ─────────
create function public.guardar_cotizacion(p jsonb) returns uuid language plpgsql security definer set search_path = '' as $$
declare v uuid := nullif(p ->> 'id', '')::uuid; u numeric; m numeric; d numeric := coalesce(nullif(p ->> 'descuento', '')::numeric, 0); begin
  perform privado.exigir('direccion','comercial');
  if jsonb_typeof(p -> 'items') is distinct from 'array' or jsonb_array_length(p -> 'items') not between 1 and 50 then raise exception 'Agrega al menos un ítem.'; end if;
  if v is null then
    insert into public.cotizaciones (cliente_id, prospecto_id, titulo, creado_por) values (nullif(p ->> 'cliente_id', '')::uuid, nullif(p ->> 'prospecto_id', '')::uuid, p ->> 'titulo', (select auth.uid())) returning id into v;
  else
    perform 1 from public.cotizaciones where id = v and estado = 'borrador' for update;
    if not found then raise exception 'Solo se editan los borradores.'; end if;
    delete from public.cotizacion_items where cotizacion_id = v;
  end if;
  insert into public.cotizacion_items (cotizacion_id, servicio, descripcion, cantidad, precio, mensual, orden)
    select v, nullif(i ->> 'servicio', ''), i ->> 'descripcion', (i ->> 'cantidad')::numeric, (i ->> 'precio')::numeric, coalesce((i ->> 'mensual')::boolean, false), n
    from jsonb_array_elements(p -> 'items') with ordinality x(i, n);
  select coalesce(sum(round(cantidad * precio, 2)) filter (where not mensual), 0), coalesce(sum(round(cantidad * precio, 2)) filter (where mensual), 0) into u, m from public.cotizacion_items where cotizacion_id = v;
  if d > u then raise exception 'El descuento no puede superar el valor de pago único.'; end if;
  update public.cotizaciones set cliente_id = nullif(p ->> 'cliente_id', '')::uuid, prospecto_id = nullif(p ->> 'prospecto_id', '')::uuid, titulo = p ->> 'titulo',
    vence = nullif(p ->> 'vence', '')::date, alcance = nullif(p ->> 'alcance', ''), notas = nullif(p ->> 'notas', ''), descuento = d,
    anticipo_pct = coalesce(nullif(p ->> 'anticipo_pct', '')::numeric, 0), total_unico = u - d, total_mensual = m where id = v;
  return v;
end $$;
create function public.enviar_cotizacion(p_id uuid) returns text language plpgsql security definer set search_path = '' as $$
declare c public.cotizaciones; n text; begin
  perform privado.exigir('direccion','comercial');
  select * into c from public.cotizaciones where id = p_id for update;
  if c.estado is distinct from 'borrador' then raise exception 'Esta cotización ya fue emitida.'; end if;
  if c.total_unico + c.total_mensual <= 0 then raise exception 'El total debe ser mayor que cero.'; end if;
  if c.vence < privado.hoy() then raise exception 'La fecha de vigencia ya pasó.'; end if;
  n := privado.siguiente('COT');
  update public.cotizaciones set estado = 'enviada', numero = n, fecha = privado.hoy() where id = p_id;
  update public.prospectos set etapa = 'propuesta' where id = c.prospecto_id and etapa in ('nuevo','contactado');
  return n;
end $$;
-- Al aceptar: cliente, proyecto, mensualidades y cobros quedan creados en un solo paso.
create function public.aceptar_cotizacion(p_id uuid) returns uuid language plpgsql security definer set search_path = '' as $$
declare c public.cotizaciones; k uuid; y uuid; a numeric; h date := privado.hoy(); begin
  perform privado.exigir('direccion','comercial');
  select * into c from public.cotizaciones where id = p_id for update;
  if c.estado is distinct from 'enviada' then raise exception 'Solo se aceptan cotizaciones enviadas.'; end if;
  k := coalesce(c.cliente_id, privado.cliente_de(c.prospecto_id));
  update public.cotizaciones set estado = 'aceptada', cliente_id = k where id = p_id;
  if c.prospecto_id is not null then update public.prospectos set etapa = 'ganado', cliente_id = coalesce(cliente_id, k) where id = c.prospecto_id; end if;
  insert into public.proyectos (cliente_id, cotizacion_id, nombre, descripcion) values (k, p_id, c.titulo, c.alcance) returning id into y;
  if c.total_unico > 0 then
    a := round(c.total_unico * c.anticipo_pct / 100, 0);
    if a > 0 then insert into public.cobros (numero, cliente_id, cotizacion_id, concepto, valor, vence) values (privado.siguiente('CC'), k, p_id, left('Anticipo · ' || c.titulo, 300), a, h); end if;
    if c.total_unico - a > 0 then insert into public.cobros (numero, cliente_id, cotizacion_id, concepto, valor, vence)
      values (privado.siguiente('CC'), k, p_id, left(case when a > 0 then 'Saldo · ' else '' end || c.titulo, 300), c.total_unico - a, h + 30); end if;
  end if;
  insert into public.planes (cliente_id, cotizacion_id, servicio, concepto, valor, dia, inicio)
    select k, p_id, servicio, descripcion, round(cantidad * precio, 2), least(extract(day from h)::int, 28), h from public.cotizacion_items where cotizacion_id = p_id and mensual and precio > 0 order by orden;
  perform privado.cobros_del_mes();
  return y;
end $$;
create function public.cerrar_cotizacion(p_id uuid, p_estado text, p_motivo text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform privado.exigir('direccion','comercial');
  if p_estado not in ('rechazada','anulada') then raise exception 'Estado no válido.'; end if;
  if char_length(btrim(coalesce(p_motivo, ''))) = 0 then raise exception 'Escribe el motivo.'; end if;
  update public.cotizaciones set estado = p_estado, motivo = btrim(p_motivo) where id = p_id and estado = 'enviada';
  if not found then raise exception 'Solo se pueden cerrar cotizaciones enviadas.'; end if;
end $$;
create function public.borrar_borrador(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin perform privado.exigir('direccion','comercial'); delete from public.cotizaciones where id = p_id and estado = 'borrador'; if not found then raise exception 'Solo se borran los borradores.'; end if; end $$;

-- ───────── Producción ─────────
create function public.avanzar_proyecto(p_id uuid, p_etapa text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform privado.exigir('direccion','produccion');
  if privado.rol() = 'produccion' and (not privado.mio(p_id) or p_etapa not in ('en_curso','revision')) then raise exception 'No tienes permiso para hacer esto.' using errcode = '42501'; end if;
  update public.proyectos set etapa = p_etapa where id = p_id;
end $$;
create function public.marcar_tarea(p_id uuid, p_hecha boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform privado.exigir('direccion','produccion');
  update public.tareas set hecha = p_hecha where id = p_id and (privado.rol() = 'direccion' or responsable = (select auth.uid()));
  if not found then raise exception 'Solo puedes marcar tus tareas.' using errcode = '42501'; end if;
end $$;

-- ───────── Cobros ─────────
-- Crea los cobros mensuales que falten hasta hoy. Se puede repetir sin duplicar.
create function privado.cobros_del_mes() returns int language plpgsql security definer set search_path = '' as $$
declare r record; n int := 0; h date := privado.hoy(); begin
  perform pg_advisory_xact_lock(720432);
  for r in select p.*, (m::date) as per, (m::date + (p.dia - 1)) as v from public.planes p
      cross join lateral generate_series(date_trunc('month', p.inicio::timestamp), date_trunc('month', h::timestamp), interval '1 month') m
      where p.activo and (m::date + (p.dia - 1)) >= p.inicio and (p.fin is null or (m::date + (p.dia - 1)) <= p.fin)
        and not exists (select 1 from public.cobros c where c.plan_id = p.id and c.periodo = m::date) order by m, p.creado_en loop
    insert into public.cobros (numero, cliente_id, plan_id, cotizacion_id, servicio, periodo, concepto, valor, vence)
    values (privado.siguiente('CC'), r.cliente_id, r.id, r.cotizacion_id, r.servicio, r.per, r.concepto, r.valor, r.v);
    n := n + 1;
  end loop;
  return n;
end $$;
create function public.generar_cobros() returns int language plpgsql security definer set search_path = '' as $$
begin perform privado.exigir('direccion','cartera'); return privado.cobros_del_mes(); end $$;
create function public.crear_cobro(p_cliente uuid, p_concepto text, p_valor numeric, p_vence date, p_servicio text default null) returns text language plpgsql security definer set search_path = '' as $$
declare n text; begin
  perform privado.exigir('direccion','cartera'); n := privado.siguiente('CC');
  insert into public.cobros (numero, cliente_id, servicio, concepto, valor, vence) values (n, p_cliente, p_servicio, p_concepto, p_valor, p_vence); return n; end $$;
create function public.registrar_pago(p_cobro uuid, p_valor numeric, p_fecha date, p_medio text, p_referencia text) returns void language plpgsql security definer set search_path = '' as $$
declare c public.cobros; s numeric; begin
  perform privado.exigir('direccion','cartera');
  select * into c from public.cobros where id = p_cobro for update;
  if not found or c.anulado then raise exception 'Este cobro no recibe pagos.'; end if;
  if p_fecha > privado.hoy() then raise exception 'La fecha del pago no puede ser futura.'; end if;
  s := c.valor - coalesce((select sum(valor) from public.pagos where cobro_id = p_cobro and not anulado), 0);
  if coalesce(p_valor, 0) <= 0 or p_valor > s then raise exception 'El pago debe ser mayor que cero y no superar el saldo.'; end if;
  insert into public.pagos (cobro_id, valor, fecha, medio, referencia, registrado_por) values (p_cobro, p_valor, p_fecha, p_medio, nullif(btrim(p_referencia), ''), (select auth.uid()));
end $$;
create function public.anular_pago(p_id uuid, p_motivo text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform privado.exigir('direccion','cartera');
  if char_length(btrim(coalesce(p_motivo, ''))) = 0 then raise exception 'Escribe el motivo.'; end if;
  update public.pagos set anulado = true, motivo = btrim(p_motivo) where id = p_id and not anulado;
  if not found then raise exception 'Este pago ya estaba anulado.'; end if;
end $$;
create function public.anular_cobro(p_id uuid, p_motivo text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform privado.exigir('direccion','cartera');
  if char_length(btrim(coalesce(p_motivo, ''))) = 0 then raise exception 'Escribe el motivo.'; end if;
  perform 1 from public.cobros where id = p_id and not anulado for update;
  if not found then raise exception 'Este cobro ya estaba anulado.'; end if;
  if exists (select 1 from public.pagos where cobro_id = p_id and not anulado) then raise exception 'Anula primero los pagos de este cobro.'; end if;
  update public.cobros set anulado = true, motivo = btrim(p_motivo) where id = p_id;
end $$;

-- ───────── Resumen de inicio (cada rol suma solo lo que puede ver) ─────────
create function public.resumen() returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'prospectos_nuevos', (select count(*) from public.prospectos where etapa = 'nuevo'),
    'seguimientos', (select count(*) from public.prospectos where seguimiento <= privado.hoy() and etapa not in ('ganado','perdido')),
    'cotizaciones_abiertas', (select count(*) from public.cotizaciones where estado = 'enviada'),
    'cotizaciones_valor', (select coalesce(sum(total_unico + total_mensual), 0) from public.cotizaciones where estado = 'enviada'),
    'cobros_vencidos', (select count(*) from public.v_cobros where situacion = 'vencido'),
    'saldo_vencido', (select coalesce(sum(saldo), 0) from public.v_cobros where situacion = 'vencido'),
    'por_cobrar', (select coalesce(sum(saldo), 0) from public.v_cobros),
    'recaudo_mes', (select coalesce(sum(valor), 0) from public.pagos where not anulado and fecha >= date_trunc('month', privado.hoy()::timestamp)::date),
    'mensual_activo', (select coalesce(sum(valor), 0) from public.planes where activo and (fin is null or fin >= privado.hoy())),
    'entregas_semana', (select count(*) from public.proyectos where entrega <= privado.hoy() + 7 and etapa not in ('entregado','cancelado')),
    'proyectos_activos', (select count(*) from public.proyectos where etapa in ('por_iniciar','en_curso','revision')),
    'tareas_mias', (select count(*) from public.tareas where responsable = (select auth.uid()) and not hecha)) $$;

revoke execute on all functions in schema privado from public;
do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('mi_acceso','guardar_usuario','retirar_invitacion','convertir_prospecto','enviar_solicitud','guardar_cotizacion','enviar_cotizacion','aceptar_cotizacion','cerrar_cotizacion','borrar_borrador','avanzar_proyecto','marcar_tarea','generar_cobros','crear_cobro','registrar_pago','anular_pago','anular_cobro','resumen') loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
    if f::text like '%enviar_solicitud%' then execute format('grant execute on function %s to anon, authenticated', f);
    else execute format('grant execute on function %s to authenticated', f); end if;
  end loop;
end $$;
