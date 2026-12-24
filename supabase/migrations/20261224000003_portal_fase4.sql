-- Portal, segunda parte: gastos y utilidad, academia con certificados, contenido web y medición.

-- ───────── Gastos ─────────
create table public.gastos (
  id uuid primary key default gen_random_uuid(), fecha date not null default privado.hoy(),
  categoria text not null check (categoria in ('nomina','herramientas','publicidad','equipos','arriendo','transporte','impuestos','proveedores','otros')),
  servicio text references public.catalogo(slug), concepto text not null check (char_length(btrim(concepto)) between 1 and 300),
  proveedor text check (char_length(proveedor) <= 120), valor numeric(14,2) not null check (valor > 0 and valor < 1e12),
  medio text not null check (medio in ('transferencia','efectivo','tarjeta','nequi','daviplata','otro')),
  soporte text check (soporte ~* '^https://[a-z0-9.-]+\.[a-z]{2,}(:[0-9]+)?([/?#]\S*)?$' and char_length(soporte) <= 500),
  anulado boolean not null default false, motivo text check (char_length(motivo) <= 300),
  registrado_por uuid default auth.uid() references auth.users(id), creado_en timestamptz not null default now(),
  check (not anulado or char_length(btrim(coalesce(motivo, ''))) > 0)
);
create index on public.gastos (fecha);

-- ───────── Academia ─────────
create table public.cursos (
  id uuid primary key default gen_random_uuid(), slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  nombre text not null check (char_length(btrim(nombre)) between 1 and 120), resumen text check (char_length(resumen) <= 400),
  modalidad text not null default 'presencial' check (modalidad in ('presencial','virtual','mixta')),
  horas numeric(6,1) not null check (horas > 0 and horas < 2000), precio numeric(14,2) not null default 0 check (precio >= 0 and precio < 1e12),
  modulos text[] not null default '{}' check (cardinality(modulos) <= 12), publicado boolean not null default false, creado_en timestamptz not null default now()
);
create table public.grupos (
  id uuid primary key default gen_random_uuid(), curso_id uuid not null references public.cursos(id),
  nombre text not null check (char_length(btrim(nombre)) between 1 and 120), docente uuid references public.perfiles(user_id) on delete set null,
  inicio date, fin date, horario text check (char_length(horario) <= 120), cupo int check (cupo between 1 and 500),
  estado text not null default 'programado' check (estado in ('programado','en_curso','cerrado')), creado_en timestamptz not null default now(), check (fin is null or inicio is null or fin >= inicio)
);
create table public.alumnos (
  id uuid primary key default gen_random_uuid(), nombre text not null check (char_length(btrim(nombre)) between 1 and 120),
  tipo_doc text not null default 'CC' check (tipo_doc in ('CC','TI','CE','PA','PPT')), documento text not null unique check (documento ~ '^[A-Z0-9]{4,20}$'),
  telefono text check (char_length(telefono) <= 30), correo text check (char_length(correo) <= 120),
  cliente_id uuid references public.clientes(id), creado_en timestamptz not null default now()
);
create table public.matriculas (
  id uuid primary key default gen_random_uuid(), grupo_id uuid not null references public.grupos(id), alumno_id uuid not null references public.alumnos(id),
  estado text not null default 'activa' check (estado in ('activa','retirada')), cobro_id uuid references public.cobros(id), creado_en timestamptz not null default now(), unique (grupo_id, alumno_id)
);
create table public.sesiones (
  id uuid primary key default gen_random_uuid(), grupo_id uuid not null references public.grupos(id), fecha date not null,
  horas numeric(4,1) not null check (horas > 0 and horas <= 12), tema text check (char_length(tema) <= 200), creado_en timestamptz not null default now()
);
create index on public.sesiones (grupo_id);
create table public.asistencias (
  sesion_id uuid not null references public.sesiones(id) on delete cascade, matricula_id uuid not null references public.matriculas(id), primary key (sesion_id, matricula_id)
); -- una fila = asistió
create index on public.asistencias (matricula_id);
-- El certificado es una copia fija: si luego cambia el curso o el nombre, lo emitido no cambia.
create table public.certificados (
  id uuid primary key default gen_random_uuid(), codigo text not null unique default 'PF-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  matricula_id uuid not null references public.matriculas(id), nombre text not null, tipo_doc text not null, documento text not null, curso text not null, modulos text[] not null,
  horas numeric(6,1) not null, horas_programa numeric(6,1) not null, inicio date, fin date, nota text check (char_length(nota) <= 300),
  representante text not null, cargo text, fecha date not null default privado.hoy(), anulado boolean not null default false, motivo text check (char_length(motivo) <= 300),
  emitido_por uuid default auth.uid() references auth.users(id), creado_en timestamptz not null default now(), check (not anulado or char_length(btrim(coalesce(motivo, ''))) > 0)
);
create unique index on public.certificados (matricula_id) where not anulado;

alter table public.empresa add column representante text check (char_length(representante) <= 120), add column representante_cargo text check (char_length(representante_cargo) <= 120);
grant update (representante, representante_cargo) on public.empresa to authenticated;
-- La firma no sale de aquí: solo la leen Dirección y Docente.
create table public.firma (id int primary key default 1 check (id = 1), imagen text not null check (imagen ~ '^data:image/(png|webp);base64,[A-Za-z0-9+/=]+$' and char_length(imagen) <= 400000));

create function privado.mi_grupo(g uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.grupos where id = g and docente = (select auth.uid())) $$;
create function privado.mi_alumno(a uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.matriculas m join public.grupos g on g.id = m.grupo_id where m.alumno_id = a and g.docente = (select auth.uid())) $$;
create function privado.grupo_de(m uuid) returns uuid language sql stable security definer set search_path = '' as $$ select grupo_id from public.matriculas where id = m $$;

-- ───────── Contenido web ─────────
-- `borrador` se edita; `publicado` es lo único que lee el sitio.
create table public.contenido (
  tipo text not null check (tipo in ('servicio','articulo','caso','inicio')), slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  borrador jsonb not null check (jsonb_typeof(borrador) = 'object' and pg_column_size(borrador) < 600000), publicado jsonb, publicado_en timestamptz, actualizado_en timestamptz not null default now(), primary key (tipo, slug)
);

-- ───────── Permisos ─────────
do $$ declare t text; begin
  foreach t in array array['gastos','cursos','grupos','alumnos','matriculas','sesiones','asistencias','certificados','firma','contenido'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    if t not in ('asistencias','firma') then execute format('create trigger auditar after insert or update or delete on public.%I for each row execute function privado.auditar()', t); end if;
  end loop;
end $$;
grant insert (fecha, categoria, servicio, concepto, proveedor, valor, medio, soporte) on public.gastos to authenticated;
grant insert (slug, nombre, resumen, modalidad, horas, precio, modulos), update (nombre, resumen, modalidad, horas, precio, modulos, publicado) on public.cursos to authenticated;
grant insert (curso_id, nombre, docente, inicio, fin, horario, cupo), update (nombre, docente, inicio, fin, horario, cupo, estado) on public.grupos to authenticated;
grant update (nombre, tipo_doc, documento, telefono, correo) on public.alumnos to authenticated;
grant insert (grupo_id, fecha, horas, tema), update (fecha, horas, tema), delete on public.sesiones to authenticated;
grant insert (id, imagen), update (id, imagen), delete on public.firma to authenticated;
grant select (tipo, slug, publicado, publicado_en) on public.contenido to anon;
grant select (slug, nombre, resumen, modalidad, horas, precio, modulos, publicado) on public.cursos to anon;

create policy ver on public.gastos for select to authenticated using ((select privado.es('direccion','cartera')));
create policy crear on public.gastos for insert to authenticated with check ((select privado.es('direccion','cartera')));
create policy publico on public.cursos for select to anon using (publicado);
create policy ver on public.cursos for select to authenticated using ((select privado.es('direccion','comercial','docente','cartera')));
create policy crear on public.cursos for insert to authenticated with check ((select privado.es('direccion')));
create policy editar on public.cursos for update to authenticated using ((select privado.es('direccion')));
create policy ver on public.grupos for select to authenticated using ((select privado.es('direccion','comercial')) or ((select privado.es('docente')) and docente = (select auth.uid())));
create policy crear on public.grupos for insert to authenticated with check ((select privado.es('direccion')));
create policy editar on public.grupos for update to authenticated using ((select privado.es('direccion')));
create policy ver on public.alumnos for select to authenticated using ((select privado.es('direccion','comercial')) or ((select privado.es('docente')) and privado.mi_alumno(id)));
create policy editar on public.alumnos for update to authenticated using ((select privado.es('direccion','comercial')));
create policy ver on public.matriculas for select to authenticated using ((select privado.es('direccion','comercial')) or ((select privado.es('docente')) and privado.mi_grupo(grupo_id)));
create policy ver on public.sesiones for select to authenticated using ((select privado.es('direccion','comercial')) or ((select privado.es('docente')) and privado.mi_grupo(grupo_id)));
create policy crear on public.sesiones for insert to authenticated with check ((select privado.es('direccion')) or ((select privado.es('docente')) and privado.mi_grupo(grupo_id)));
create policy editar on public.sesiones for update to authenticated using ((select privado.es('direccion')) or ((select privado.es('docente')) and privado.mi_grupo(grupo_id)));
create policy borrar on public.sesiones for delete to authenticated using ((select privado.es('direccion')) or ((select privado.es('docente')) and privado.mi_grupo(grupo_id)));
create policy ver on public.asistencias for select to authenticated using ((select privado.es('direccion','comercial')) or ((select privado.es('docente')) and privado.mi_grupo(privado.grupo_de(matricula_id))));
create policy ver on public.certificados for select to authenticated using ((select privado.es('direccion','comercial')) or ((select privado.es('docente')) and privado.mi_grupo(privado.grupo_de(matricula_id))));
create policy ver on public.firma for select to authenticated using ((select privado.es('direccion','docente')));
create policy crear on public.firma for insert to authenticated with check ((select privado.es('direccion')));
create policy editar on public.firma for update to authenticated using ((select privado.es('direccion')));
create policy borrar on public.firma for delete to authenticated using ((select privado.es('direccion')));
create policy publico on public.contenido for select to anon using (publicado is not null);
create policy ver on public.contenido for select to authenticated using ((select privado.es('direccion','contenido')));

-- ───────── Operaciones ─────────
create function public.anular_gasto(p_id uuid, p_motivo text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform privado.exigir('direccion','cartera'); if char_length(btrim(coalesce(p_motivo, ''))) = 0 then raise exception 'Escribe el motivo.'; end if;
  update public.gastos set anulado = true, motivo = btrim(p_motivo) where id = p_id and not anulado; if not found then raise exception 'Este gasto ya estaba anulado.'; end if;
end $$;

-- Matricula y, si tiene valor, crea el cobro en el mismo módulo de cobros.
create function public.matricular(p_grupo uuid, p_nombre text, p_tipo_doc text, p_documento text, p_telefono text, p_correo text, p_valor numeric, p_vence date) returns uuid
language plpgsql security definer set search_path = '' as $$
declare g record; a public.alumnos; d text := upper(regexp_replace(coalesce(p_documento, ''), '[^A-Za-z0-9]', '', 'g')); k uuid; c uuid; m uuid; begin
  perform privado.exigir('direccion','comercial');
  select x.*, y.nombre as curso into g from public.grupos x join public.cursos y on y.id = x.curso_id where x.id = p_grupo for update of x;
  if not found or g.estado = 'cerrado' then raise exception 'Este grupo no recibe matrículas.'; end if;
  if g.cupo is not null and (select count(*) from public.matriculas where grupo_id = p_grupo and estado = 'activa') >= g.cupo then raise exception 'El grupo ya completó su cupo.'; end if;
  select * into a from public.alumnos where documento = d;
  if not found then insert into public.alumnos (nombre, tipo_doc, documento, telefono, correo) values (btrim(p_nombre), p_tipo_doc, d, nullif(btrim(p_telefono), ''), nullif(btrim(p_correo), '')) returning * into a; end if;
  if exists (select 1 from public.matriculas where grupo_id = p_grupo and alumno_id = a.id) then raise exception 'Esta persona ya está en el grupo.'; end if;
  if coalesce(p_valor, 0) > 0 then
    k := a.cliente_id; if k is null then select id into k from public.clientes where documento = d; end if;
    if k is null then insert into public.clientes (nombre, documento, telefono, correo) values (a.nombre, d, a.telefono, a.correo) returning id into k; end if;
    update public.alumnos set cliente_id = k where id = a.id;
    insert into public.cobros (numero, cliente_id, servicio, concepto, valor, vence) values (privado.siguiente('CC'), k, 'cursos', left('Matrícula · ' || g.curso || ' · ' || g.nombre, 300), p_valor, coalesce(p_vence, privado.hoy())) returning id into c;
  end if;
  insert into public.matriculas (grupo_id, alumno_id, cobro_id) values (p_grupo, a.id, c) returning id into m; return m;
end $$;
create function public.estado_matricula(p_id uuid, p_estado text) returns void language plpgsql security definer set search_path = '' as $$
begin perform privado.exigir('direccion','comercial'); update public.matriculas set estado = p_estado where id = p_id; end $$;

create function public.guardar_asistencia(p_sesion uuid, p_matriculas uuid[]) returns void language plpgsql security definer set search_path = '' as $$
declare g uuid; begin
  perform privado.exigir('direccion','docente'); select grupo_id into g from public.sesiones where id = p_sesion for update;
  if g is null or (privado.rol() = 'docente' and not privado.mi_grupo(g)) then raise exception 'No tienes permiso para hacer esto.' using errcode = '42501'; end if;
  delete from public.asistencias where sesion_id = p_sesion;
  insert into public.asistencias select p_sesion, id from public.matriculas where grupo_id = g and id = any(p_matriculas);
end $$;

create function public.emitir_certificado(p_matricula uuid, p_nota text default null) returns uuid language plpgsql security definer set search_path = '' as $$
declare r record; e public.empresa; hs numeric; c uuid; begin
  perform privado.exigir('direccion','docente');
  select m.estado, m.grupo_id, a.nombre, a.tipo_doc, a.documento, k.nombre as curso, k.modulos, k.horas, g.inicio, g.fin, g.estado as eg into r
    from public.matriculas m join public.alumnos a on a.id = m.alumno_id join public.grupos g on g.id = m.grupo_id join public.cursos k on k.id = g.curso_id where m.id = p_matricula for update of m;
  if not found or (privado.rol() = 'docente' and not privado.mi_grupo(r.grupo_id)) then raise exception 'No tienes permiso para hacer esto.' using errcode = '42501'; end if;
  if r.eg <> 'cerrado' then raise exception 'Cierra el grupo antes de emitir certificados.'; end if;
  if r.estado <> 'activa' then raise exception 'La matrícula está retirada.'; end if;
  if exists (select 1 from public.certificados where matricula_id = p_matricula and not anulado) then raise exception 'Esta persona ya tiene su certificado.'; end if;
  select coalesce(sum(s.horas), 0) into hs from public.asistencias x join public.sesiones s on s.id = x.sesion_id where x.matricula_id = p_matricula;
  if hs <= 0 then raise exception 'No tiene asistencias registradas.'; end if;
  select * into e from public.empresa; if coalesce(btrim(e.representante), '') = '' then raise exception 'Escribe quién firma los certificados en Empresa.'; end if;
  insert into public.certificados (matricula_id, nombre, tipo_doc, documento, curso, modulos, horas, horas_programa, inicio, fin, nota, representante, cargo, emitido_por)
  values (p_matricula, r.nombre, r.tipo_doc, r.documento, r.curso, r.modulos, least(hs, r.horas), r.horas, r.inicio, r.fin, nullif(btrim(p_nota), ''), e.representante, e.representante_cargo, (select auth.uid())) returning id into c;
  return c;
end $$;
create function public.anular_certificado(p_id uuid, p_motivo text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform privado.exigir('direccion'); if char_length(btrim(coalesce(p_motivo, ''))) = 0 then raise exception 'Escribe el motivo.'; end if;
  update public.certificados set anulado = true, motivo = btrim(p_motivo) where id = p_id and not anulado; if not found then raise exception 'Este certificado ya estaba anulado.'; end if;
end $$;
-- Público: confirma un certificado por su código. El documento sale tapado y no se puede listar nada.
create function public.verificar_certificado(p_codigo text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('codigo', codigo, 'nombre', nombre, 'documento', tipo_doc || ' ••••' || right(documento, 3), 'curso', curso, 'horas', horas, 'horas_programa', horas_programa, 'fecha', fecha, 'anulado', anulado)
  from public.certificados where codigo = upper(btrim(p_codigo)) $$;

create function public.guardar_contenido(p_tipo text, p_slug text, p_datos jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform privado.exigir('direccion','contenido');
  insert into public.contenido (tipo, slug, borrador) values (p_tipo, p_slug, p_datos) on conflict (tipo, slug) do update set borrador = excluded.borrador, actualizado_en = now();
end $$;
create function public.publicar_contenido(p_tipo text, p_slug text, p_publicar boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform privado.exigir('direccion','contenido');
  if p_publicar and p_tipo = 'caso' and (select borrador ->> 'autorizado' from public.contenido where tipo = p_tipo and slug = p_slug) is distinct from 'true' then raise exception 'Marca que el cliente autorizó aparecer en la web.'; end if;
  update public.contenido set publicado = case when p_publicar then borrador end, publicado_en = case when p_publicar then now() end where tipo = p_tipo and slug = p_slug;
  if not found then raise exception 'Guarda primero el contenido.'; end if;
end $$;
create function public.borrar_contenido(p_tipo text, p_slug text) returns void language plpgsql security definer set search_path = '' as $$
begin perform privado.exigir('direccion','contenido'); delete from public.contenido where tipo = p_tipo and slug = p_slug and publicado is null; if not found then raise exception 'Retíralo de la web antes de borrarlo.'; end if; end $$;

-- ───────── Resultados y medición ─────────
-- Cada pago repartido por servicio. El pago único de una cotización se reparte según el peso de sus ítems.
create view public.v_ingresos with (security_invoker = true) as
  select p.fecha, coalesce(c.servicio, i.servicio) as servicio, p.valor * coalesce(i.peso, 1) as valor
  from public.pagos p join public.cobros c on c.id = p.cobro_id
  left join lateral (select q.servicio, sum(q.cantidad * q.precio) / nullif(sum(sum(q.cantidad * q.precio)) over (), 0) as peso from public.cotizacion_items q
    where c.plan_id is null and c.servicio is null and q.cotizacion_id = c.cotizacion_id and not q.mensual group by q.servicio) i on true
  where not p.anulado;
revoke all on public.v_ingresos from public, anon, authenticated; grant select on public.v_ingresos to authenticated;

create function public.resultados(p_desde date, p_hasta date) returns jsonb language sql stable security invoker set search_path = '' as $$
  with i as (select fecha, servicio, valor from public.v_ingresos where fecha between p_desde and p_hasta), g as (select fecha, servicio, categoria, valor from public.gastos where not anulado and fecha between p_desde and p_hasta)
  select jsonb_build_object('ingresos', (select coalesce(round(sum(valor)), 0) from i), 'gastos', (select coalesce(round(sum(valor)), 0) from g),
    'meses', (select coalesce(jsonb_agg(x order by x.mes), '[]') from (select to_char(fecha, 'YYYY-MM') as mes, round(sum(e)) as ingresos, round(sum(s)) as gastos from (select fecha, valor as e, 0 as s from i union all select fecha, 0, valor from g) u group by 1) x),
    'servicios', (select coalesce(jsonb_agg(x order by x.ingresos - x.gastos desc), '[]') from (select servicio, round(sum(e)) as ingresos, round(sum(s)) as gastos from (select servicio, valor as e, 0 as s from i union all select servicio, 0, valor from g) u group by 1) x),
    'categorias', (select coalesce(jsonb_agg(x order by x.valor desc), '[]') from (select categoria, round(sum(valor)) as valor from g group by 1) x)) $$;

create function public.medicion(p_desde date, p_hasta date) returns jsonb language sql stable security invoker set search_path = '' as $$
  with b as (select p.id, p.servicio, p.origen, nullif(p.campana ->> 'utm_campaign', '') as campana, p.campana ->> 'utm_source' as fuente, p.etapa = 'ganado' as g, exists (select 1 from public.cotizaciones c where c.prospecto_id = p.id and c.estado <> 'borrador') as q,
      (select coalesce(sum(c.total_unico + c.total_mensual), 0) from public.cotizaciones c where c.prospecto_id = p.id and c.estado = 'aceptada') as v
    from public.prospectos p where (p.creado_en at time zone 'America/Bogota')::date between p_desde and p_hasta),
  r as (select k, n, count(*) as total, count(*) filter (where q) as cotizados, count(*) filter (where g) as ganados, sum(v) as valor
    from b cross join lateral (values ('servicio', servicio), ('origen', origen), ('campana', campana || coalesce(' (' || fuente || ')', ''))) x(k, n) where k <> 'campana' or n is not null group by 1, 2)
  select jsonb_build_object('total', (select count(*) from b), 'cotizados', (select count(*) from b where q), 'ganados', (select count(*) from b where g), 'valor', (select coalesce(sum(v), 0) from b),
    'filas', (select coalesce(jsonb_agg(to_jsonb(r) order by r.total desc), '[]') from r),
    'perdidas', (select coalesce(jsonb_agg(motivo_perdida), '[]') from (select motivo_perdida from public.prospectos where etapa = 'perdido' order by creado_en desc limit 10) z)) $$;

revoke execute on all functions in schema privado from public;
grant execute on function privado.mi_grupo(uuid), privado.mi_alumno(uuid), privado.grupo_de(uuid) to authenticated;
do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('anular_gasto','matricular','estado_matricula','guardar_asistencia','emitir_certificado','anular_certificado','verificar_certificado','guardar_contenido','publicar_contenido','borrar_contenido','resultados','medicion') loop
    execute format('revoke execute on function %s from public, anon, authenticated', f); execute format('grant execute on function %s to authenticated%s', f, case when f::text like '%verificar_certificado%' then ', anon' else '' end);
  end loop;
end $$;
