-- Portal administrativo de PubliFuturo: prospecto → cotización → proyecto → cobro.
-- La tabla anterior (public.app_state) no se toca.
-- Reglas: todo con RLS; anon no lee nada; lo que mueve dinero o cambia de estado pasa por funciones;
-- los topes «< 1e12» también descartan NaN, que en Postgres es mayor que cualquier número;
-- cotizaciones emitidas, cobros y pagos no se borran, se anulan con motivo.

create schema if not exists privado;
revoke all on schema privado from public;
grant usage on schema privado to authenticated;

-- ───────── Personas y roles ─────────
create table public.perfiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 80),
  correo text not null,
  rol text not null check (rol in ('direccion','comercial','produccion','cartera','docente','contenido')),
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);
-- Personas autorizadas que todavía no han creado su acceso.
create table public.invitaciones (
  correo text primary key check (correo = lower(correo) and correo ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  nombre text not null check (char_length(nombre) between 1 and 80),
  rol text not null check (rol in ('direccion','comercial','produccion','cartera','docente','contenido')),
  creado_en timestamptz not null default now()
);

create function privado.hoy() returns date language sql stable set search_path = '' as $$
  select (now() at time zone 'America/Bogota')::date $$;

-- Rol vigente. Dirección y Cartera solo lo tienen con segundo factor (aal2).
create function privado.rol() returns text language sql stable security definer set search_path = '' as $$
  select p.rol from public.perfiles p
  where p.user_id = (select auth.uid()) and p.activo
    and (p.rol not in ('direccion','cartera') or coalesce((select auth.jwt()) ->> 'aal', 'aal1') = 'aal2') $$;
create function privado.es(variadic roles text[]) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(privado.rol() = any(roles), false) $$;
create function privado.exigir(variadic roles text[]) returns void language plpgsql stable security definer set search_path = '' as $$
begin if not coalesce(privado.rol() = any(roles), false) then raise exception 'No tienes permiso para hacer esto.' using errcode = '42501'; end if; end $$;

create function privado.vincular_usuario() returns trigger language plpgsql security definer set search_path = '' as $$
declare i public.invitaciones;
begin
  if new.email_confirmed_at is null then return new; end if;
  delete from public.invitaciones where correo = lower(new.email) returning * into i;
  if found then
    insert into public.perfiles (user_id, nombre, correo, rol) values (new.id, i.nombre, i.correo, i.rol)
    on conflict (user_id) do nothing;
  end if;
  return new;
end $$;
create trigger portal_vincular after insert or update of email_confirmed_at on auth.users
  for each row execute function privado.vincular_usuario();

-- ───────── Empresa y catálogo ─────────
create table public.empresa (
  id int primary key default 1 check (id = 1),
  nombre text not null default 'Fundación PubliFuturo Colombia' check (char_length(nombre) between 1 and 120),
  nit text check (char_length(nit) <= 30), direccion text check (char_length(direccion) <= 160), ciudad text check (char_length(ciudad) <= 80),
  telefono text check (char_length(telefono) <= 30), correo text check (char_length(correo) <= 120),
  datos_pago text check (char_length(datos_pago) <= 600), nota_cotizacion text check (char_length(nota_cotizacion) <= 1000)
);
insert into public.empresa (direccion, ciudad, telefono, correo) values ('Cra. 6 #18-49', 'Ibagué, Tolima', '312 842 2225', 'contacto@publifuturo.com');

create table public.catalogo (
  slug text primary key check (slug ~ '^[a-z0-9-]{2,60}$'),
  nombre text not null check (char_length(nombre) between 1 and 120),
  desde numeric(14,2) not null check (desde >= 0 and desde < 1e12),
  mensual boolean not null default false,
  orden int not null default 0, activo boolean not null default true
);
insert into public.catalogo (slug, nombre, desde, mensual, orden) values
  ('desarrollo-web','Desarrollo web',300000,true,1), ('sistema-contable','Sistema contable, administrativo y facturación',200000,true,2),
  ('verificacion-pagos','Verificación de pagos',100000,true,3), ('editor-video','Editor de videos e imágenes automatizado',200000,true,4),
  ('redes-sociales','Redes sociales',300000,false,5), ('campanas','Campañas publicitarias',200000,false,6),
  ('inteligencia-artificial','Inteligencia artificial',300000,false,7), ('automatizacion','Automatización y chat',800000,false,8),
  ('campanas-masivas','Campañas masivas',2000000,false,9), ('cursos','Asesorías y cursos',350000,false,10);

-- ───────── Clientes y prospectos ─────────
create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(btrim(nombre)) between 1 and 120),
  documento text unique check (char_length(documento) between 3 and 30),
  telefono text check (char_length(telefono) <= 30), correo text check (char_length(correo) <= 120),
  direccion text check (char_length(direccion) <= 160), ciudad text check (char_length(ciudad) <= 80),
  notas text check (char_length(notas) <= 2000), activo boolean not null default true,
  creado_en timestamptz not null default now()
);
create table public.contactos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes(id),
  nombre text not null check (char_length(btrim(nombre)) between 1 and 80), cargo text check (char_length(cargo) <= 80),
  telefono text check (char_length(telefono) <= 30), correo text check (char_length(correo) <= 120)
);
create index on public.contactos (cliente_id);

create table public.prospectos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(btrim(nombre)) between 1 and 80),
  negocio text check (char_length(negocio) <= 100), telefono text check (char_length(telefono) <= 30), correo text check (char_length(correo) <= 120),
  servicio text references public.catalogo(slug), mensaje text check (char_length(mensaje) <= 600),
  origen text not null default 'manual' check (origen in ('web','manual','whatsapp','referido','redes','otro')),
  campana jsonb not null default '{}' check (pg_column_size(campana) < 1500),
  etapa text not null default 'nuevo' check (etapa in ('nuevo','contactado','propuesta','negociacion','ganado','perdido')),
  motivo_perdida text check (char_length(motivo_perdida) <= 300),
  responsable uuid references public.perfiles(user_id) on delete set null,
  seguimiento date, cliente_id uuid references public.clientes(id),
  autorizacion_version text, autorizacion_en timestamptz,
  creado_en timestamptz not null default now(),
  check (etapa <> 'perdido' or char_length(btrim(coalesce(motivo_perdida, ''))) > 0)
);
create index on public.prospectos (etapa, creado_en desc);

create table public.notas (
  id bigint generated always as identity primary key,
  prospecto_id uuid references public.prospectos(id), cliente_id uuid references public.clientes(id),
  texto text not null check (char_length(btrim(texto)) between 1 and 1000),
  autor uuid not null default auth.uid() references auth.users(id), creado_en timestamptz not null default now(),
  check (num_nonnulls(prospecto_id, cliente_id) = 1)
);
create index on public.notas (prospecto_id); create index on public.notas (cliente_id);

-- ───────── Cotizaciones ─────────
create table privado.consecutivos (tipo text primary key, ultimo int not null default 0);
insert into privado.consecutivos values ('COT', 0), ('CC', 0);
create function privado.siguiente(t text) returns text language plpgsql security definer set search_path = '' as $$
declare n int; begin
  update privado.consecutivos set ultimo = ultimo + 1 where tipo = t returning ultimo into strict n;
  return t || '-' || lpad(n::text, 4, '0'); end $$;

create table public.cotizaciones (
  id uuid primary key default gen_random_uuid(),
  numero text unique,
  cliente_id uuid references public.clientes(id), prospecto_id uuid references public.prospectos(id),
  titulo text not null check (char_length(btrim(titulo)) between 1 and 120),
  estado text not null default 'borrador' check (estado in ('borrador','enviada','aceptada','rechazada','anulada')),
  fecha date not null default privado.hoy(), vence date,
  alcance text check (char_length(alcance) <= 4000), notas text check (char_length(notas) <= 2000),
  descuento numeric(14,2) not null default 0 check (descuento >= 0 and descuento < 1e12),
  anticipo_pct numeric(5,2) not null default 0 check (anticipo_pct between 0 and 100),
  total_unico numeric(14,2) not null default 0, total_mensual numeric(14,2) not null default 0,
  motivo text check (char_length(motivo) <= 300),
  creado_por uuid default auth.uid() references auth.users(id), creado_en timestamptz not null default now(),
  check (num_nonnulls(cliente_id, prospecto_id) >= 1), check (vence is null or vence >= fecha),
  check (estado = 'borrador' or numero is not null)
);
create table public.cotizacion_items (
  id bigint generated always as identity primary key,
  cotizacion_id uuid not null references public.cotizaciones(id) on delete cascade,
  servicio text references public.catalogo(slug),
  descripcion text not null check (char_length(btrim(descripcion)) between 1 and 300),
  cantidad numeric(10,2) not null check (cantidad > 0 and cantidad < 1e6), precio numeric(14,2) not null check (precio >= 0 and precio < 1e12),
  mensual boolean not null default false, orden int not null
);
create index on public.cotizacion_items (cotizacion_id);

-- ───────── Proyectos ─────────
create table public.proyectos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes(id), cotizacion_id uuid unique references public.cotizaciones(id),
  cliente_nombre text not null default '', -- copia: Producción ve el nombre sin leer la ficha del cliente
  nombre text not null check (char_length(btrim(nombre)) between 1 and 120),
  etapa text not null default 'por_iniciar' check (etapa in ('por_iniciar','en_curso','revision','entregado','pausado','cancelado')),
  responsable uuid references public.perfiles(user_id) on delete set null,
  entrega date, descripcion text check (char_length(descripcion) <= 4000), creado_en timestamptz not null default now()
);
create table public.tareas (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references public.proyectos(id),
  titulo text not null check (char_length(btrim(titulo)) between 1 and 160),
  responsable uuid references public.perfiles(user_id) on delete set null, vence date,
  hecha boolean not null default false, creado_en timestamptz not null default now()
);
create index on public.tareas (proyecto_id);
create table public.enlaces (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references public.proyectos(id),
  titulo text not null check (char_length(btrim(titulo)) between 1 and 120), url text not null check (url ~* '^https://[a-z0-9.-]+\.[a-z]{2,}(:[0-9]+)?([/?#]\S*)?$' and char_length(url) <= 500)
);
create index on public.enlaces (proyecto_id);

create function privado.copiar_cliente() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'clientes' then update public.proyectos set cliente_nombre = new.nombre where cliente_id = new.id;
  else select nombre into new.cliente_nombre from public.clientes where id = new.cliente_id; end if;
  return new;
end $$;
create trigger proyecto_cliente before insert or update of cliente_id, cliente_nombre on public.proyectos for each row execute function privado.copiar_cliente();
create trigger cliente_proyecto after update of nombre on public.clientes for each row when (old.nombre is distinct from new.nombre) execute function privado.copiar_cliente();

-- Proyectos donde la persona es responsable o tiene una tarea.
create function privado.mio(p uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.proyectos where id = p and responsable = (select auth.uid()))
      or exists (select 1 from public.tareas where proyecto_id = p and responsable = (select auth.uid())) $$;

-- ───────── Mensualidades, cobros y pagos ─────────
create table public.planes (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes(id), cotizacion_id uuid references public.cotizaciones(id),
  servicio text references public.catalogo(slug), -- para saber la utilidad por servicio
  concepto text not null check (char_length(btrim(concepto)) between 1 and 300),
  valor numeric(14,2) not null check (valor > 0 and valor < 1e12), dia int not null check (dia between 1 and 28),
  inicio date not null default privado.hoy(), fin date, activo boolean not null default true,
  creado_en timestamptz not null default now(), check (fin is null or fin >= inicio)
);
create table public.cobros (
  id uuid primary key default gen_random_uuid(), numero text not null unique,
  cliente_id uuid not null references public.clientes(id), plan_id uuid references public.planes(id), cotizacion_id uuid references public.cotizaciones(id),
  servicio text references public.catalogo(slug),
  periodo date, concepto text not null check (char_length(btrim(concepto)) between 1 and 300),
  valor numeric(14,2) not null check (valor > 0 and valor < 1e12), fecha date not null default privado.hoy(), vence date not null,
  anulado boolean not null default false, motivo text check (char_length(motivo) <= 300), creado_en timestamptz not null default now(),
  unique (plan_id, periodo), check (not anulado or char_length(btrim(coalesce(motivo, ''))) > 0)
);
create index on public.cobros (cliente_id); create index on public.cobros (vence) where not anulado;
create table public.pagos (
  id uuid primary key default gen_random_uuid(), cobro_id uuid not null references public.cobros(id),
  valor numeric(14,2) not null check (valor > 0 and valor < 1e12), fecha date not null default privado.hoy(),
  medio text not null check (medio in ('transferencia','efectivo','tarjeta','nequi','daviplata','otro')), referencia text check (char_length(referencia) <= 80),
  anulado boolean not null default false, motivo text check (char_length(motivo) <= 300),
  registrado_por uuid default auth.uid() references auth.users(id), creado_en timestamptz not null default now(),
  check (not anulado or char_length(btrim(coalesce(motivo, ''))) > 0)
);
create index on public.pagos (cobro_id);

-- ───────── Auditoría ─────────
create table public.auditoria (
  id bigint generated always as identity primary key, tabla text not null, fila text, accion text not null,
  cambios jsonb, usuario uuid, creado_en timestamptz not null default now()
);
create index on public.auditoria (creado_en desc);
create function privado.auditar() returns trigger language plpgsql security definer set search_path = '' as $$
declare a jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end; n jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end; c jsonb;
begin
  if tg_op = 'UPDATE' then
    select jsonb_object_agg(k, jsonb_build_array(a -> k, n -> k)) into c from jsonb_object_keys(n) k where a -> k is distinct from n -> k;
    if c is null then return null; end if;
  else c := coalesce(n, a); end if;
  insert into public.auditoria (tabla, fila, accion, cambios, usuario)
  values (tg_table_name, coalesce(coalesce(n, a) ->> 'id', coalesce(n, a) ->> 'user_id', coalesce(n, a) ->> 'slug', coalesce(n, a) ->> 'correo'), lower(tg_op), c, (select auth.uid()));
  return null;
end $$;
do $$ declare t text; begin
  foreach t in array array['perfiles','invitaciones','empresa','catalogo','clientes','contactos','prospectos','cotizaciones','cotizacion_items','proyectos','tareas','enlaces','planes','cobros','pagos'] loop
    execute format('create trigger auditar after insert or update or delete on public.%I for each row execute function privado.auditar()', t);
  end loop;
end $$;
