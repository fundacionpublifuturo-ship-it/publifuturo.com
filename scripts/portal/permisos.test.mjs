import test from 'node:test';
import assert from 'node:assert/strict';
import { crearBase, como } from './base.mjs';

const db = await crearBase();
const U = {};
for (const r of ['direccion', 'comercial', 'produccion', 'cartera', 'docente', 'contenido', 'extrano']) {
  U[r] = (await db.query('insert into auth.users (email) values ($1) returning id', [`${r}@prueba.test`])).rows[0].id;
  if (r !== 'extrano') await db.query('insert into perfiles (user_id, nombre, correo, rol) values ($1, $2, $3, $2)', [U[r], r, `${r}@prueba.test`]);
}
const t = (r, aal = 'aal2') => ({ sub: U[r], aal });
const q = (r, sql, p = [], aal) => como(db, r && t(r, aal), async (x) => (await x.query(sql, p)).rows);
const no = (r, sql, p, re = /permiso|permission denied|row-level security/, aal) => assert.rejects(q(r, sql, p, aal), re, `${r}: ${sql}`);
const hoy = (await db.query('select privado.hoy()::text h')).rows[0].h;
const S = {};

test('sin sesión no se lee nada y solo se puede enviar la solicitud', async () => {
  for (const { tablename } of (await db.query(`select tablename from pg_tables where schemaname = 'public' union select viewname from pg_views where schemaname = 'public'`)).rows) await no(null, `select * from ${tablename}`);
  for (const f of ['mi_acceso()', 'resumen()', 'generar_cobros()', `guardar_usuario('a@b.co','x','direccion')`]) await no(null, `select ${f}`);
  await no(null, 'select privado.rol()');
});
test('un usuario registrado sin perfil no ve ni hace nada', async () => {
  for (const x of ['perfiles', 'clientes', 'prospectos', 'cotizaciones', 'cobros', 'pagos', 'empresa', 'catalogo', 'auditoria', 'invitaciones']) assert.equal((await q('extrano', `select * from ${x}`)).length, 0, x);
  await no('extrano', `insert into clientes (nombre) values ('x')`);
  await no('extrano', `select guardar_usuario('extrano@prueba.test','x','direccion')`);
  await no('extrano', 'select generar_cobros()');
});
test('Dirección y Cartera necesitan segundo factor', async () => {
  for (const r of ['direccion', 'cartera']) {
    assert.equal((await q(r, 'select * from v_cobros', [], 'aal1')).length, 0);
    await no(r, 'select generar_cobros()', [], undefined, 'aal1');
    assert.equal((await q(r, 'select mi_acceso() a', [], 'aal1'))[0].a.listo, false);
    assert.equal((await q(r, 'select mi_acceso() a'))[0].a.listo, true);
  }
});
test('solicitud pública: valida, exige autorización, frena abusos', async () => {
  const ok = { nombre: 'Ana', telefono: '300 123 4567', servicio: 'campanas', mensaje: 'Hola', autorizo: true, version: '2026-12-24', utm_source: 'google', rol: 'direccion' };
  const env = (p, ip) => como(db, null, (x) => x.query('select enviar_solicitud($1)', [JSON.stringify(p)]), { 'x-forwarded-for': ip });
  await assert.rejects(env({ ...ok, autorizo: false }, '1'), /autorización/);
  await assert.rejects(env({ ...ok, nombre: ' ' }, '1'), /nombre/);
  await assert.rejects(env({ ...ok, telefono: '<script>' }, '1'), /teléfono/);
  await env({ ...ok, sitio: 'http://spam' }, '1');
  assert.equal((await q('comercial', 'select * from prospectos')).length, 0, 'el campo trampa no guarda');
  for (let i = 0; i < 5; i++) await env(ok, '2');
  await assert.rejects(env(ok, '2'), /muchas solicitudes/);
  const [p] = await q('comercial', 'select * from prospectos');
  assert.deepEqual([p.origen, p.etapa, p.campana.utm_source, p.autorizacion_version], ['web', 'nuevo', 'google', '2026-12-24']);
  S.prospecto = p.id;
});
test('Comercial: prospectos, clientes y cotizaciones; nada de cobros', async () => {
  S.cliente = (await q('comercial', `insert into clientes (nombre, telefono) values ('Tienda Prueba','3001112233') returning id`))[0].id;
  await no('comercial', `update prospectos set etapa = 'perdido' where id = $1`, [S.prospecto], /check constraint/);
  await no('comercial', `update prospectos set cliente_id = $1`, [S.cliente]);
  await no('comercial', `delete from clientes`);
  for (const x of ['cobros', 'pagos', 'planes', 'v_cobros', 'auditoria', 'invitaciones']) assert.equal((await q('comercial', `select * from ${x}`)).length, 0, x);
  await no('comercial', `insert into cotizaciones (titulo) values ('x')`);
  await no('comercial', `update perfiles set rol = 'direccion'`);
  await no('comercial', `select crear_cobro($1,'x',100,$2)`, [S.cliente, hoy]);
  assert.equal((await q('comercial', `update empresa set nombre = 'x' returning id`)).length, 0);
});
const cot = (extra = {}) => JSON.stringify({ prospecto_id: S.prospecto, titulo: 'Tienda web', anticipo_pct: 50, descuento: 100000, items: [{ descripcion: 'Tienda', cantidad: 1, precio: 1100000 }, { descripcion: 'Sostenimiento', cantidad: 1, precio: 300000, mensual: true }], ...extra });
test('cotización: totales en la base, borrador editable, emitida congelada', async () => {
  await no('comercial', 'select guardar_cotizacion($1)', [cot({ items: [] })], /ítem/);
  await no('comercial', 'select guardar_cotizacion($1)', [cot({ descuento: 9999999 })], /descuento/);
  await no('comercial', 'select guardar_cotizacion($1)', [cot({ items: [{ descripcion: 'x', cantidad: -1, precio: 5 }] })], /check constraint/);
  S.cot = (await q('comercial', 'select guardar_cotizacion($1) id', [cot({ total_unico: 1 })]))[0].id;
  let [c] = await q('comercial', 'select * from cotizaciones where id = $1', [S.cot]);
  assert.deepEqual([+c.total_unico, +c.total_mensual, c.numero, c.estado], [1000000, 300000, null, 'borrador']);
  await no('comercial', 'select aceptar_cotizacion($1)', [S.cot], /enviadas/);
  assert.equal((await q('comercial', 'select enviar_cotizacion($1) n', [S.cot]))[0].n, 'COT-0001');
  await no('comercial', 'select guardar_cotizacion($1)', [cot({ id: S.cot })], /borradores/);
  await no('comercial', 'select borrar_borrador($1)', [S.cot], /borradores/);
  await no('cartera', 'select aceptar_cotizacion($1)', [S.cot]);
});
test('aceptar crea cliente, proyecto, plan y cobros una sola vez', async () => {
  S.proyecto = (await q('comercial', 'select aceptar_cotizacion($1) id', [S.cot]))[0].id;
  await no('comercial', 'select aceptar_cotizacion($1)', [S.cot], /enviadas/);
  const co = await q('cartera', 'select * from v_cobros order by numero');
  assert.deepEqual(co.map((x) => +x.valor), [500000, 500000, 300000].slice(0, co.length));
  assert.ok(co.length >= 2 && co.length <= 3);
  assert.equal((await q('cartera', 'select * from planes')).length, 1);
  assert.equal((await q('comercial', 'select etapa from prospectos where id = $1', [S.prospecto]))[0].etapa, 'ganado');
  assert.equal((await q('direccion', 'select cliente_nombre from proyectos'))[0].cliente_nombre, 'Ana');
});
test('Producción: solo lo asignado y sin valores ni datos del cliente', async () => {
  assert.equal((await q('produccion', 'select * from proyectos')).length, 0);
  await no('produccion', `select avanzar_proyecto($1,'en_curso')`, [S.proyecto]);
  const [a] = await q('direccion', `insert into tareas (proyecto_id, titulo, responsable) values ($1,'Diseño',$2) returning id`, [S.proyecto, U.produccion]);
  const [b] = await q('direccion', `insert into tareas (proyecto_id, titulo) values ($1,'Textos') returning id`, [S.proyecto]);
  assert.equal((await q('produccion', 'select * from proyectos')).length, 1);
  await q('produccion', `select avanzar_proyecto($1,'en_curso')`, [S.proyecto]);
  await no('produccion', `select avanzar_proyecto($1,'entregado')`, [S.proyecto]);
  await q('produccion', 'select marcar_tarea($1,true)', [a.id]);
  await no('produccion', 'select marcar_tarea($1,true)', [b.id], /tus tareas/);
  assert.equal((await q('produccion', `update proyectos set nombre = 'x' returning id`)).length, 0);
  for (const x of ['clientes', 'cotizaciones', 'cotizacion_items', 'cobros', 'planes', 'prospectos', 'notas', 'v_cobros', 'v_cotizaciones']) assert.equal((await q('produccion', `select * from ${x}`)).length, 0, x);
  await no('produccion', `insert into enlaces (proyecto_id, titulo, url) values ($1,'x','javascript:alert(1)')`, [S.proyecto], /check constraint/);
});
test('pagos: abonos, saldo, anulación con motivo y sin borrado', async () => {
  const [c] = await q('cartera', 'select * from v_cobros order by numero');
  const pagar = (v, f = hoy) => q('cartera', `select registrar_pago($1,$2,$3,'nequi','123')`, [c.id, v, f]);
  await assert.rejects(pagar(500001), /saldo/); await assert.rejects(pagar(0), /mayor/); await assert.rejects(pagar(10, '2999-01-01'), /futura/);
  await pagar(200000); await pagar(300000); await assert.rejects(pagar(1), /saldo/);
  assert.equal((await q('cartera', 'select situacion from v_cobros where id = $1', [c.id]))[0].situacion, 'pagado');
  await no('cartera', `select anular_cobro($1,'error')`, [c.id], /primero los pagos/);
  const [p] = await q('cartera', 'select id from pagos where valor = 200000');
  await no('cartera', `select anular_pago($1,' ')`, [p.id], /motivo/);
  await q('cartera', `select anular_pago($1,'doble registro')`, [p.id]);
  assert.equal(+(await q('cartera', 'select saldo from v_cobros where id = $1', [c.id]))[0].saldo, 200000);
  await no('cartera', 'delete from pagos'); await no('cartera', 'update pagos set valor = 1'); await no('direccion', 'delete from cobros');
});
test('montos y enlaces no válidos se rechazan en la base', async () => {
  await no('cartera', `select crear_cobro($1,'x','NaN',$2)`, [S.cliente, hoy], /check constraint/);
  await no('comercial', 'select guardar_cotizacion($1)', [cot({ items: [{ descripcion: 'x', cantidad: 1, precio: 'NaN' }] })], /check constraint/);
  for (const u of ['http://a.co', 'https://', 'https://[x.y', 'https://a b.co']) await no('direccion', `insert into enlaces (proyecto_id, titulo, url) values ($1,'x',$2)`, [S.proyecto, u], /check constraint/);
  await q('direccion', `insert into enlaces (proyecto_id, titulo, url) values ($1,'x','https://drive.google.com/drive/x?y=1')`, [S.proyecto]);
});
test('mensualidades: una por mes, sin duplicar', async () => {
  const [pl] = await q('cartera', `insert into planes (cliente_id, concepto, valor, dia, inicio) values ($1,'Sistema',200000,5,(date_trunc('month',$2::date::timestamp) - interval '2 months')::date) returning id`, [S.cliente, hoy]);
  await q('cartera', 'select generar_cobros()');
  assert.equal((await q('cartera', 'select generar_cobros() n'))[0].n, 0);
  assert.equal((await q('cartera', 'select * from cobros where plan_id = $1', [pl.id])).length, 3);
  await no('comercial', 'select generar_cobros()');
});
test('usuarios: solo Dirección, sin auto-degradarse; la invitación se vincula al confirmar', async () => {
  await no('cartera', `select guardar_usuario('x@y.co','x','direccion')`);
  await no('direccion', `select guardar_usuario('direccion@prueba.test','x','comercial')`, [], /propio acceso/);
  assert.equal((await q('direccion', `select guardar_usuario('Nueva@Prueba.test','Nueva','comercial') r`))[0].r, 'pendiente');
  const [n] = (await db.query(`insert into auth.users (email, email_confirmed_at) values ('nueva@prueba.test', null) returning id`)).rows;
  assert.equal((await db.query('select * from perfiles where user_id = $1', [n.id])).rows.length, 0, 'sin confirmar no entra');
  await db.query('update auth.users set email_confirmed_at = now() where id = $1', [n.id]);
  assert.equal((await db.query('select rol from perfiles where user_id = $1', [n.id])).rows[0].rol, 'comercial');
  await q('direccion', `select guardar_usuario('comercial@prueba.test','comercial','comercial',false)`);
  assert.equal((await q('comercial', 'select * from clientes')).length, 0, 'desactivado pierde el acceso al instante');
});
test('Docente y Contenido aún no ven datos del negocio', async () => {
  for (const r of ['docente', 'contenido']) for (const x of ['clientes', 'prospectos', 'cotizaciones', 'proyectos', 'cobros', 'pagos', 'auditoria']) assert.equal((await q(r, `select * from ${x}`)).length, 0, `${r} ${x}`);
});
test('auditoría completa y de solo lectura', async () => {
  const a = await q('direccion', `select * from auditoria where tabla = 'pagos' and accion = 'update'`);
  assert.equal(a.length, 1); assert.equal(a[0].usuario, U.cartera); assert.deepEqual(a[0].cambios.anulado, [false, true]);
  await no('direccion', 'delete from auditoria'); await no('direccion', `insert into auditoria (tabla, accion) values ('x','x')`);
});
test('toda tabla pública tiene RLS y toda función fija su search_path', async () => {
  assert.deepEqual((await db.query(`select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`)).rows, []);
  assert.deepEqual((await db.query(`select proname from pg_proc where pronamespace in ('public'::regnamespace,'privado'::regnamespace) and not coalesce(array_to_string(proconfig, ',') like '%search_path=%', false)`)).rows, []);
});
