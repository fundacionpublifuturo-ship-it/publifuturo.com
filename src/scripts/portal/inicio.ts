import { $, COBRO, cop, dato, entrar, etiqueta, fecha, h, hoy, intentar, pintar, PROYECTO, rpc, sb, vacio } from './base';
const p = await entrar(), es = (...r: string[]) => r.includes(p.rol);
$('[data-hola]').textContent = `Hola, ${p.nombre.split(' ')[0]}`;
$('[data-dia]').textContent = new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Bogota' });
await intentar(async () => {
  if (es('direccion', 'cartera')) await rpc('generar_cobros'); // pone al día las mensualidades; no duplica
  const r = await rpc('resumen');
  const k = (n: string, v: unknown, x: string, u: string, alerta = false) => h`<a class="kpi ${alerta ? 'kpi--r' : ''}" href="${u}"><span>${n}</span><b>${v}</b><small>${x}</small></a>`;
  pintar($('[data-kpis]'), [
    ...(es('direccion', 'comercial') ? [k('Prospectos nuevos', r.prospectos_nuevos, `${r.seguimientos} por contactar hoy`, '/admin/prospectos/'), k('Cotizaciones abiertas', r.cotizaciones_abiertas, `${cop(r.cotizaciones_valor)} en juego`, '/admin/cotizaciones/')] : []),
    ...(es('direccion', 'cartera') ? [k('Cobros vencidos', cop(r.saldo_vencido), `${r.cobros_vencidos} por gestionar`, '/admin/cobros/', r.cobros_vencidos > 0), k('Recaudo del mes', cop(r.recaudo_mes), `${cop(r.mensual_activo)} en mensualidades`, '/admin/cobros/')] : []),
    ...(es('direccion', 'comercial', 'produccion') ? [k('Proyectos activos', r.proyectos_activos, `${r.entregas_semana} con entrega esta semana`, '/admin/proyectos/')] : []),
    ...(es('produccion') ? [k('Mis tareas', r.tareas_mias, 'pendientes', '/admin/proyectos/')] : []),
  ]);
  const caja = (t: string, u: string, l: any[], f: (x: any) => unknown, v: string) => h`<section class="caja"><header class="caja__h"><h2>${t}</h2><a href="${u}">Ver todo</a></header>${l.length ? h`<ul class="lis">${l.map(f)}</ul>` : vacio(v)}</section>`, L = [];
  if (es('direccion', 'comercial')) { const l = await dato<any[]>(sb.from('prospectos').select('*').not('etapa', 'in', '(ganado,perdido)').lte('seguimiento', hoy()).order('seguimiento').limit(6)); L.push(caja('Para contactar hoy', '/admin/prospectos/', l, (x) => h`<li><a href="/admin/prospectos/?id=${x.id}"><b>${x.negocio || x.nombre}</b><small>Seguimiento: ${fecha(x.seguimiento)}</small></a></li>`, 'No hay seguimientos pendientes.')); }
  if (es('direccion', 'cartera')) { const l = await dato<any[]>(sb.from('v_cobros').select('*').in('situacion', ['vencido', 'proximo']).order('vence').limit(6)); L.push(caja('Cobros por gestionar', '/admin/cobros/', l, (x) => h`<li><a href="/admin/cobros/"><b>${x.cliente}</b><small>${x.concepto}</small><span class="lis__d">${cop(x.saldo)}${etiqueta(x.situacion, COBRO[x.situacion])}</span></a></li>`, 'Todo está al día.')); }
  if (es('direccion', 'comercial', 'produccion')) { const l = await dato<any[]>(sb.from('proyectos').select('*').in('etapa', ['por_iniciar', 'en_curso', 'revision']).order('entrega').limit(6)); L.push(caja('Próximas entregas', '/admin/proyectos/', l, (x) => h`<li><a href="/admin/proyecto/?id=${x.id}"><b>${x.nombre}</b><small>${x.cliente_nombre} · ${x.entrega ? fecha(x.entrega) : 'sin fecha'}</small><span class="lis__d">${etiqueta(x.etapa, PROYECTO[x.etapa])}</span></a></li>`, 'No hay proyectos activos.')); }
  if (es('docente')) { const l = await dato<any[]>(sb.from('grupos').select('*').neq('estado', 'cerrado').order('inicio').limit(8)); L.push(caja('Mis grupos', '/admin/academia/', l, (x) => h`<li><a href="/admin/grupo/?id=${x.id}"><b>${x.nombre}</b><small>${x.horario || 'Sin horario'} · ${x.inicio ? fecha(x.inicio) : 'sin fecha'}</small></a></li>`, 'No tienes grupos activos.')); }
  if (es('contenido')) { const l = await dato<any[]>(sb.from('contenido').select('*').order('actualizado_en', { ascending: false }).limit(8)); L.push(caja('Últimos cambios de contenido', '/admin/contenido/', l, (x) => h`<li><a href="/admin/contenido/?tipo=${x.tipo}"><b>${x.borrador.titulo || x.borrador.cliente || x.borrador.titular || x.slug}</b><small>${x.publicado ? 'En la web' : 'Borrador'}</small></a></li>`, 'Todavía no hay cambios. El sitio usa sus textos originales.')); }
  if (!L.length) L.push(vacio('Tu acceso ya está activo.', 'Las herramientas de tu rol llegan en la siguiente fase del portal.'));
  pintar($('[data-listas]'), L);
});
