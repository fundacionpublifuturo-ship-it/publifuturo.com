// Datos inventados SOLO para el portal de prueba local. Nunca se cargan en Supabase.
export const CLAVE = 'portal-prueba-2026';
export const PERSONAS = [['direccion', 'Dirección de prueba'], ['comercial', 'Comercial de prueba'], ['produccion', 'Producción de prueba'], ['cartera', 'Cartera de prueba'], ['docente', 'Docente de prueba'], ['contenido', 'Contenido de prueba']]
  .map(([rol, nombre]) => ({ rol, nombre, correo: `${rol}@prueba.test` }));
export async function sembrar(db, como) {
  const id = {};
  for (const p of PERSONAS) {
    id[p.rol] = (await db.query('insert into auth.users (email) values ($1) returning id', [p.correo])).rows[0].id;
    await db.query('insert into perfiles (user_id, nombre, correo, rol) values ($1,$2,$3,$4)', [id[p.rol], p.nombre, p.correo, p.rol]);
  }
  const yo = (rol, sql, args = []) => como(db, { sub: id[rol], aal: 'aal2' }, async (t) => (await t.query(sql, args)).rows);
  const dia = async (n) => (await db.query('select (privado.hoy() + $1::int)::text d', [n])).rows[0].d;
  const [a, b, c] = [(await yo('comercial', `insert into clientes (nombre, documento, telefono, correo, ciudad) values ('Cafetería de ejemplo','900000001-1','3000000001','cafe@ejemplo.test','Ibagué') returning id`))[0].id,
    (await yo('comercial', `insert into clientes (nombre, telefono, ciudad) values ('Ferretería de ejemplo','3000000002','Espinal') returning id`))[0].id,
    (await yo('comercial', `insert into clientes (nombre, telefono, ciudad) values ('Boutique de ejemplo','3000000003','Ibagué') returning id`))[0].id];
  const pr = [];
  for (const [n, neg, s, o, e, d] of [['Persona Uno', 'Panadería de ejemplo', 'desarrollo-web', 'web', 'nuevo', null], ['Persona Dos', 'Taller de ejemplo', 'sistema-contable', 'whatsapp', 'contactado', -1], ['Persona Tres', 'Academia de ejemplo', 'campanas', 'referido', 'negociacion', 2], ['Persona Cuatro', null, 'cursos', 'redes', 'nuevo', 0]]) {
    const p = (await yo('comercial', `insert into prospectos (nombre, negocio, telefono, servicio, origen, seguimiento, responsable) values ($1,$2,'3000000009',$3,$4,$5,$6) returning id`, [n, neg, s, o, d === null ? null : await dia(d), id.comercial]))[0].id;
    if (e !== 'nuevo') await yo('comercial', 'update prospectos set etapa = $1 where id = $2', [e, p]); pr.push(p);
  }
  const cot = (x) => yo('comercial', 'select guardar_cotizacion($1) id', [JSON.stringify(x)]).then((r) => r[0].id);
  const web = await cot({ cliente_id: a, titulo: 'Tienda web con pedidos a WhatsApp', vence: await dia(15), anticipo_pct: 50, alcance: 'Catálogo, carrito y pedido automático a WhatsApp.', items: [{ servicio: 'desarrollo-web', descripcion: 'Tienda web', cantidad: 1, precio: 1800000 }, { servicio: 'verificacion-pagos', descripcion: 'Verificación de pagos', cantidad: 1, precio: 100000, mensual: true }] });
  await yo('comercial', 'select enviar_cotizacion($1)', [web]); const py = (await yo('comercial', 'select aceptar_cotizacion($1) id', [web]))[0].id;
  const env = await cot({ prospecto_id: pr[2], titulo: 'Campaña de matrículas', vence: await dia(8), items: [{ servicio: 'campanas', descripcion: 'Montaje y optimización de campañas', cantidad: 1, precio: 600000 }] }); await yo('comercial', 'select enviar_cotizacion($1)', [env]);
  await cot({ cliente_id: c, titulo: 'Contenido del mes', items: [{ servicio: 'redes-sociales', descripcion: 'Sesión de grabación', cantidad: 2, precio: 300000 }] });
  await yo('direccion', `update proyectos set etapa = 'en_curso', responsable = $1, entrega = $2 where id = $3`, [id.produccion, await dia(5), py]);
  for (const [t, h, d] of [['Definir categorías', true, -3], ['Diseñar la portada', false, 1], ['Cargar productos', false, 4]]) await yo('direccion', 'insert into tareas (proyecto_id, titulo, responsable, vence) values ($1,$2,$3,$4)', [py, t, id.produccion, await dia(d)]).then(() => h && yo('direccion', 'update tareas set hecha = true where titulo = $1', [t]));
  await yo('cartera', `insert into planes (cliente_id, concepto, valor, dia, inicio) values ($1,'Sistema administrativo',200000,5,(date_trunc('month', $2::date::timestamp) - interval '1 month')::date)`, [b, await dia(0)]);
  await yo('cartera', 'select generar_cobros()');
  await yo('cartera', `select crear_cobro($1,'Asesoría de campañas',350000,$2)`, [c, await dia(3)]);
  const co = await yo('cartera', `select id, saldo from v_cobros where concepto like 'Anticipo%'`); await yo('cartera', `select registrar_pago($1,$2,$3,'transferencia','EJ-001')`, [co[0].id, co[0].saldo, await dia(0)]);
  for (const [ca, co2, v, s, d] of [['herramientas', 'Licencias de ejemplo', 180000, null, -2], ['publicidad', 'Pauta de ejemplo', 120000, 'campanas', -6], ['nomina', 'Honorarios de ejemplo', 400000, 'desarrollo-web', -1]]) await yo('cartera', `insert into gastos (categoria, concepto, valor, servicio, fecha, medio) values ($1,$2,$3,$4,$5,'transferencia')`, [ca, co2, v, s, await dia(d)]);
  await yo('direccion', `update empresa set representante = 'Nombre de quien firma', representante_cargo = 'Representante legal (ejemplo)' where id = 1`);
  const cu = (await yo('direccion', `insert into cursos (slug, nombre, resumen, horas, precio, modulos) values ('curso-de-ejemplo','Curso de ejemplo','Curso inventado para probar el portal.',12,200000,$1) returning id`, [['Marketing digital', 'Edición de video', 'Inteligencia artificial', 'Creación de contenido']]))[0].id;
  const gr = async (n, i, f, cupo) => (await yo('direccion', `insert into grupos (curso_id, nombre, docente, inicio, fin, horario, cupo) values ($1,$2,$3,$4,$5,'Sábados, 9:00 a. m.',$6) returning id`, [cu, n, id.docente, await dia(i), await dia(f), cupo]))[0].id;
  const g1 = await gr('Grupo de noviembre (ejemplo)', -40, -5, 10); await gr('Grupo de enero (ejemplo)', 20, 50, 12);
  const ms = []; for (const [n, d, v] of [['Alumna Uno de Ejemplo', '10000001', 200000], ['Alumno Dos de Ejemplo', '10000002', 200000], ['Alumna Tres de Ejemplo', '10000003', 0]]) ms.push((await yo('comercial', `select matricular($1,$2,'CC',$3,'3000000010',null,$4,$5) id`, [g1, n, d, v, await dia(4)]))[0].id);
  for (const [d, t, q] of [[-33, 'Marketing digital', ms], [-26, 'Edición de video', ms.slice(0, 2)], [-19, 'Inteligencia artificial', ms.slice(0, 1)]]) { const s = (await yo('docente', 'insert into sesiones (grupo_id, fecha, horas, tema) values ($1,$2,4,$3) returning id', [g1, await dia(d), t]))[0].id; await yo('docente', 'select guardar_asistencia($1,$2::uuid[])', [s, q]); }
  return id;
}
