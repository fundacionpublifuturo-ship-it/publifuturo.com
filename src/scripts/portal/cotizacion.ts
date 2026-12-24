import { $, $$, acciones, campo, cop, COTIZACION, dato, entrar, etiqueta, fecha, formulario, h, hoy, icono, id, intentar, pintar, rpc, sb, vacio, valores, whatsapp } from './base';
const p = await entrar('direccion', 'comercial', 'cartera'), caja = $('[data-doc]'), q = new URLSearchParams(location.search), edita = p.rol !== 'cartera';
type It = { servicio?: string | null; descripcion: string; cantidad: number; precio: number; mensual: boolean };
let c: any = null, items: It[] = [], serv: any[] = [], emp: any = {};

async function cargar() {
  const i = id(); [serv, emp] = await Promise.all([dato(sb.from('catalogo').select('*').eq('activo', true).order('orden')), dato(sb.from('empresa').select('*').single())]);
  if (i) { c = await dato(sb.from('v_cotizaciones').select('*').eq('id', i).maybeSingle()); if (!c) return pintar(caja, vacio('Esta cotización no existe.')); items = await dato(sb.from('cotizacion_items').select('*').eq('cotizacion_id', i).order('orden')); }
  if (c && c.estado !== 'borrador' || !edita) return c ? documento() : pintar(caja, vacio('Esta cotización no existe.')); await editor();
}
// ───────── Borrador ─────────
async function editor() {
  const [cl, pr] = await Promise.all([dato<any[]>(sb.from('clientes').select('*').eq('activo', true).order('nombre')), dato<any[]>(sb.from('prospectos').select('*').not('etapa', 'in', '(ganado,perdido)').order('nombre'))]);
  const para = c ? (c.cliente_id ? 'c:' + c.cliente_id : 'p:' + c.prospecto_id) : q.get('cliente') ? 'c:' + q.get('cliente') : q.get('prospecto') ? 'p:' + q.get('prospecto') : '';
  const pro = pr.find((x) => 'p:' + x.id === para), s0 = pro && serv.find((x) => x.slug === pro.servicio);
  if (!items.length) items = [s0 ? { servicio: s0.slug, descripcion: s0.nombre, cantidad: 1, precio: +s0.desde, mensual: s0.mensual } : { descripcion: '', cantidad: 1, precio: 0, mensual: false }];
  pintar(caja, h`<a class="volver" href="/admin/cotizaciones/">${icono('volver')}Cotizaciones</a><header class="cabz"><div><h1>${c ? 'Editar borrador' : 'Nueva cotización'}</h1><p class="sub">Al emitirla recibe su número y ya no se puede cambiar.</p></div></header>
  <form class="cot" data-f novalidate><section class="caja"><div class="cps"><div class="cp cp--a"><label for="f-para">Para</label><select id="f-para" name="para" required><option value="">Elige un cliente o prospecto</option><optgroup label="Clientes">${cl.map((x) => h`<option value="c:${x.id}" ${'c:' + x.id === para ? h`selected` : ''}>${x.nombre}</option>`)}</optgroup><optgroup label="Prospectos">${pr.map((x) => h`<option value="p:${x.id}" ${'p:' + x.id === para ? h`selected` : ''}>${x.negocio ? `${x.negocio} (${x.nombre})` : x.nombre}</option>`)}</optgroup></select></div>
    ${campo({ k: 'titulo', n: 'Título', req: true, v: c?.titulo ?? s0?.nombre, ancho: true })}${campo({ k: 'vence', n: 'Válida hasta', tipo: 'date', v: c?.vence, min: hoy() })}${campo({ k: 'anticipo_pct', n: 'Anticipo (%)', tipo: 'number', v: +c?.anticipo_pct || '', ayuda: 'Sobre el pago único.' })}${campo({ k: 'alcance', n: 'Alcance', tipo: 'area', max: 4000, v: c?.alcance })}${campo({ k: 'notas', n: 'Condiciones', tipo: 'area', max: 2000, v: c?.notas ?? emp.nota_cotizacion })}</div></section>
    <section class="caja"><header class="caja__h"><h2>Ítems</h2><div class="cp cp--l"><label class="sr" for="agrega">Agregar del catálogo</label><select id="agrega"><option value="">Agregar del catálogo…</option>${serv.map((x) => h`<option value="${x.slug}">${x.nombre} · ${cop(x.desde)}${x.mensual ? '/mes' : ''}</option>`)}</select></div></header><div data-items></div><button type="button" class="enl" data-ir="linea">Agregar otra línea</button>
      <div class="tot"><div class="cp cp--l"><label for="f-descuento">Descuento sobre el pago único</label><input id="f-descuento" name="descuento" type="number" min="0" step="any" inputmode="decimal" value="${+c?.descuento || ''}" /></div><dl data-tot></dl></div></section>
    <p class="vent__e" role="alert" data-error hidden></p><div class="fila fila--f">${c ? h`<button type="button" class="bt bt--b" data-ir="borrar">Borrar borrador</button>` : ''}<button type="submit" class="bt bt--b" value="guardar">Guardar borrador</button><button type="submit" class="bt" value="enviar">${icono('enviar')}Guardar y emitir</button></div></form>`);
  filas(); const f = $<HTMLFormElement>('[data-f]'), err = $('[data-error]');
  f.addEventListener('input', () => { leer(); totales(); });
  $<HTMLSelectElement>('#agrega').addEventListener('change', (e) => { const s = serv.find((x) => x.slug === (e.target as HTMLSelectElement).value); if (!s) return; leer(); items = items.filter((x) => x.descripcion || x.precio); items.push({ servicio: s.slug, descripcion: s.nombre, cantidad: 1, precio: +s.desde, mensual: s.mensual }); (e.target as HTMLSelectElement).value = ''; filas(); });
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); leer(); const v = valores(f), enviar = ((e as SubmitEvent).submitter as HTMLButtonElement)?.value === 'enviar', di = (m: string) => { err.hidden = false; err.textContent = m; }; err.hidden = true;
    if (!v.para) return di('Elige para quién es la cotización.'); if (!v.titulo) return di('Escribe el título.');
    if (items.some((x) => !x.descripcion.trim() || !(x.cantidad > 0) || !(x.precio >= 0))) return di('Cada ítem necesita descripción, cantidad y precio.');
    const [t, k] = [v.para.slice(0, 1), v.para.slice(2)], b = $$<HTMLButtonElement>('button', f); b.forEach((x) => (x.disabled = true));
    if (!(await intentar(async () => { const n = await rpc('guardar_cotizacion', { p: { id: c?.id, cliente_id: t === 'c' ? k : null, prospecto_id: t === 'p' ? k : null, titulo: v.titulo, vence: v.vence, alcance: v.alcance, notas: v.notas, descuento: v.descuento, anticipo_pct: v.anticipo_pct, items } }); history.replaceState(null, '', '?id=' + n); c = { ...(c || {}), id: n }; if (enviar) await rpc('enviar_cotizacion', { p_id: n }); await cargar(); }, enviar ? 'Cotización emitida' : 'Borrador guardado'))) b.forEach((x) => (x.disabled = false));
  });
}
const leer = () => { items = $$('[data-n]').map((r, i) => ({ servicio: items[i]?.servicio || null, descripcion: $<HTMLInputElement>('[name=d]', r).value, cantidad: Number($<HTMLInputElement>('[name=c]', r).value), precio: Number($<HTMLInputElement>('[name=p]', r).value), mensual: $<HTMLInputElement>('[name=m]', r).checked })); };
function filas() {
  pintar($('[data-items]'), items.map((x, i) => h`<div class="it" data-n="${i}"><div class="cp"><label for="d${i}">Descripción</label><input id="d${i}" name="d" maxlength="300" value="${x.descripcion}" /></div><div class="cp"><label for="c${i}">Cantidad</label><input id="c${i}" name="c" type="number" min="0" step="any" inputmode="decimal" value="${x.cantidad}" /></div><div class="cp"><label for="p${i}">Precio</label><input id="p${i}" name="p" type="number" min="0" step="any" inputmode="decimal" value="${x.precio || ''}" /></div><label class="cp cp--si"><input name="m" type="checkbox" ${x.mensual ? h`checked` : ''} /><span>Mensual</span></label><button type="button" class="bi" data-ir="quitar" data-id="${i}" aria-label="Quitar línea ${i + 1}">${icono('borrar')}</button></div>`)); totales();
}
const suma = (m: boolean) => items.filter((x) => x.mensual === m).reduce((a, x) => a + (x.cantidad * x.precio || 0), 0);
function totales() { const u = suma(false), d = Number($<HTMLInputElement>('[name=descuento]').value) || 0, m = suma(true); pintar($('[data-tot]'), h`<div><dt>Pago único</dt><dd>${cop(Math.max(0, u - d))}</dd></div><div><dt>Cada mes</dt><dd>${cop(m)}</dd></div>`); }
// ───────── Documento emitido ─────────
function documento() {
  const vig = c.vencida, un = items.filter((x) => !x.mensual), me = items.filter((x) => x.mensual), ant = Math.round((+c.total_unico * +c.anticipo_pct) / 100);
  const wa = whatsapp(c.telefono, `¡Hola *${c.destinatario}*! 👋\n\nTe compartimos la cotización *${c.numero}*: *${c.titulo}*. 🧾\n${+c.total_unico ? `\n💰 Pago único: *${cop(c.total_unico)}*` : ''}${+c.total_mensual ? `\n📆 Mensualidad: *${cop(c.total_mensual)}*` : ''}${c.vence ? `\n⏳ Válida hasta el *${fecha(c.vence)}*` : ''}\n\n¿La revisamos juntos? 🙌`);
  const tabla = (t: string, l: any[]) => l.length ? h`<h3>${t}</h3><table><thead><tr><th>Descripción</th><th class="num">Cant.</th><th class="num">Precio</th><th class="num">Total</th></tr></thead><tbody>${l.map((x) => h`<tr><td>${x.descripcion}</td><td class="num">${+x.cantidad}</td><td class="num">${cop(x.precio)}</td><td class="num">${cop(x.cantidad * x.precio)}</td></tr>`)}</tbody></table>` : '';
  document.title = `${c.numero || 'Borrador'} · ${c.titulo}`;
  pintar(caja, h`<div class="noimp"><a class="volver" href="/admin/cotizaciones/">${icono('volver')}Cotizaciones</a><header class="cabz"><div><h1>${c.titulo}</h1><p class="sub">${c.numero || 'Sin número'} · ${c.destinatario} ${etiqueta(vig ? 'vencido' : c.estado, vig ? 'Vigencia vencida' : COTIZACION[c.estado])}</p></div><div class="fila"><button type="button" class="bt bt--b" data-ir="imprimir">${icono('imprimir')}Guardar PDF</button>${edita && wa && c.estado === 'enviada' ? h`<a class="bt bt--w" href="${wa}" target="_blank" rel="noopener">${icono('chat')}Enviar por WhatsApp</a>` : ''}</div></header>
    ${edita && c.estado === 'enviada' ? h`<section class="caja caja--a"><p><b>¿Qué respondió el cliente?</b> Al aceptarla se crean el proyecto, las mensualidades y los cobros.</p><div class="fila"><button type="button" class="bt" data-ir="aceptar">${icono('listo')}Aceptada</button><button type="button" class="bt bt--b" data-ir="rechazada">Rechazada</button><button type="button" class="enl" data-ir="anulada">Anular</button></div></section>` : ''}${c.motivo ? h`<section class="caja"><p><b>Motivo:</b> ${c.motivo}</p></section>` : ''}</div>
  <article class="hoja"><header><div data-aqui></div><div><b>Cotización</b><span>${c.numero || 'Borrador'}</span></div></header><i class="hoja__l"></i>
    <h2>${c.titulo}</h2><div class="hoja__d"><dl><dt>Para</dt><dd><b>${c.destinatario}</b>${[c.documento, c.telefono, c.correo, c.ciudad].filter(Boolean).map((x) => h`<br />${x}`)}</dd></dl><dl><dt>Fecha</dt><dd>${fecha(c.fecha)}</dd>${c.vence ? h`<dt>Válida hasta</dt><dd>${fecha(c.vence)}</dd>` : ''}</dl></div>
    ${c.alcance ? h`<h3>Alcance</h3><p class="pre">${c.alcance}</p>` : ''}${tabla('Pago único', un)}${tabla('Cada mes', me)}
    <div class="hoja__t">${+c.total_unico ? h`<dl>${+c.descuento ? h`<div><dt>Descuento</dt><dd>−${cop(c.descuento)}</dd></div>` : ''}<div class="es-t"><dt>Total pago único</dt><dd>${cop(c.total_unico)}</dd></div>${ant ? h`<div><dt>Anticipo (${+c.anticipo_pct} %)</dt><dd>${cop(ant)}</dd></div>` : ''}</dl>` : ''}${+c.total_mensual ? h`<dl><div class="es-t"><dt>Total mensual</dt><dd>${cop(c.total_mensual)}</dd></div></dl>` : ''}</div>
    ${c.notas ? h`<h3>Condiciones</h3><p class="pre">${c.notas}</p>` : ''}${emp.datos_pago ? h`<h3>Datos para el pago</h3><p class="pre">${emp.datos_pago}</p>` : ''}
    <footer>${emp.nombre}${emp.nit ? ` · NIT ${emp.nit}` : ''}<br />${[emp.direccion, emp.ciudad, emp.telefono, emp.correo].filter(Boolean).join(' · ')}<br />Documento interno. No reemplaza la factura electrónica.</footer></article>`);
  $('[data-aqui]').append($<HTMLTemplateElement>('[data-logo]').content.cloneNode(true));
}
const cerrar = (e: string, t: string) => formulario(t, [{ k: 'p_motivo', n: 'Motivo', tipo: 'area', req: true, max: 300 }], (v) => rpc('cerrar_cotizacion', { p_id: c.id, p_estado: e, ...v }).then(cargar), { boton: t, peligro: e === 'anulada', ok: 'Cotización cerrada' });
acciones(caja, {
  linea: () => { leer(); items.push({ descripcion: '', cantidad: 1, precio: 0, mensual: false }); filas(); $<HTMLElement>(`#d${items.length - 1}`).focus(); },
  quitar: (i) => { leer(); if (items.length > 1) items.splice(+i, 1); filas(); },
  borrar: () => formulario('Borrar borrador', [], () => rpc('borrar_borrador', { p_id: c.id }).then(() => { location.href = '/admin/cotizaciones/'; }), { boton: 'Borrar', peligro: true, nota: 'El borrador no tiene número y no se puede recuperar.' }),
  imprimir: () => print(),
  aceptar: () => formulario('Aceptar cotización', [], async () => { const y = await rpc('aceptar_cotizacion', { p_id: c.id }); location.href = `/admin/proyecto/?id=${y}`; }, { boton: 'Sí, fue aceptada', nota: `Se crea el proyecto «${c.titulo}»${+c.total_unico ? `, con cobros por ${cop(c.total_unico)}` : ''}${+c.total_mensual ? `, y una mensualidad de ${cop(c.total_mensual)}` : ''}.` }),
  rechazada: () => cerrar('rechazada', 'Marcar rechazada'), anulada: () => cerrar('anulada', 'Anular cotización'),
});
await intentar(cargar);
