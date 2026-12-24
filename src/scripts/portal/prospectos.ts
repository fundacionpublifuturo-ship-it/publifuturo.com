import { $, acciones, aviso, comoOpciones, dato, entrar, equipo, ETAPAS, fecha, formulario, h, hoy, icono, id, intentar, ORIGENES, pintar, rpc, sb, ventana, whatsapp, type Campo } from './base';
await entrar('direccion', 'comercial');
let L: any[] = [], serv: any[] = [], eq: any[] = [];
const caja = $('[data-lista]'), busca = $<HTMLInputElement>('[data-busca]');
const nomServ = (s: string) => serv.find((x) => x.slug === s)?.nombre || '';
async function cargar() { [L, serv, eq] = await Promise.all([dato(sb.from('prospectos').select('*').order('creado_en', { ascending: false }).limit(500)), dato(sb.from('catalogo').select('*').order('orden')), equipo('direccion', 'comercial')]); ver(); }
function ver() {
  const t = busca.value.toLowerCase(), l = L.filter((x) => !t || [x.nombre, x.negocio, x.telefono].join(' ').toLowerCase().includes(t));
  pintar(caja, Object.entries(ETAPAS).map(([e, n]) => { const c = l.filter((x) => x.etapa === e); return h`<section class="col"><h2>${n}<span>${c.length}</span></h2>${c.map((x) => h`<button type="button" class="tar" data-ir="abrir" data-id="${x.id}"><b>${x.negocio || x.nombre}</b>${x.negocio ? h`<small>${x.nombre}</small>` : ''}<small>${nomServ(x.servicio) || 'Sin servicio definido'}</small>${x.seguimiento && !['ganado', 'perdido'].includes(e) ? h`<span class="tar__f ${x.seguimiento <= hoy() ? 'es-hoy' : ''}">${icono('fecha')}${fecha(x.seguimiento)}</span>` : ''}</button>`)}</section>`; }));
}
const campos = (x: any = {}): Campo[] => [{ k: 'nombre', n: 'Nombre', req: true, max: 80, v: x.nombre }, { k: 'negocio', n: 'Negocio', max: 100, v: x.negocio }, { k: 'telefono', n: 'Teléfono', tipo: 'tel', max: 30, v: x.telefono }, { k: 'correo', n: 'Correo', tipo: 'email', v: x.correo },
  { k: 'servicio', n: 'Servicio', tipo: 'lista', op: comoOpciones(serv, 'slug', 'nombre', 'Aún no sabe'), v: x.servicio }, ...(x.id ? [] : [{ k: 'origen', n: 'Cómo llegó', tipo: 'lista', op: Object.entries(ORIGENES).filter(([k]) => k !== 'web'), v: 'whatsapp', req: true } as Campo]),
  { k: 'responsable', n: 'Responsable', tipo: 'lista', op: comoOpciones(eq, 'user_id', 'nombre'), v: x.responsable }, { k: 'seguimiento', n: 'Próximo seguimiento', tipo: 'date', v: x.seguimiento }, ...(x.id ? [] : [{ k: 'mensaje', n: 'Qué necesita', tipo: 'area', max: 600 } as Campo])];
const una = (i: string) => L.find((x) => x.id === i);
async function abrir(i: string) {
  const x = una(i); if (!x) return; const notas = await dato<any[]>(sb.from('notas').select('*').eq('prospecto_id', i).order('creado_en', { ascending: false }));
  const nom = (u: string) => eq.find((p) => p.user_id === u)?.nombre || 'Equipo', wa = whatsapp(x.telefono, `¡Hola *${x.nombre}*! 👋\n\nTe escribimos de *PubliFuturo* por tu interés en ${nomServ(x.servicio) ? `*${nomServ(x.servicio)}*` : 'nuestros servicios'}. 💡\n\n¿Cuándo te queda bien que hablemos?`);
  const cam = Object.entries(x.campana || {}), fin = ['ganado', 'perdido'].includes(x.etapa);
  const d = ventana(x.negocio || x.nombre, h`<div class="fila fila--j"><div class="fila">${wa ? h`<a class="bt bt--w" href="${wa}" target="_blank" rel="noopener">${icono('chat')}WhatsApp</a>` : ''}${fin ? '' : h`<a class="bt" href="/admin/cotizacion/?prospecto=${x.id}">Cotizar</a>`}</div><button type="button" class="bt bt--b" data-ir="editar" data-id="${i}">${icono('editar')}Editar</button></div>
    <div class="etapas" role="group" aria-label="Etapa">${Object.entries(ETAPAS).map(([k, n]) => h`<button type="button" data-ir="etapa" data-id="${k}" aria-pressed="${String(k === x.etapa)}">${n}</button>`)}</div>
    <dl class="datos"><div><dt>Contacto</dt><dd>${x.nombre}</dd></div><div><dt>Teléfono</dt><dd>${x.telefono || '—'}</dd></div><div><dt>Correo</dt><dd>${x.correo || '—'}</dd></div><div><dt>Servicio</dt><dd>${nomServ(x.servicio) || '—'}</dd></div><div><dt>Origen</dt><dd>${ORIGENES[x.origen]}${cam.length ? h`<small>${cam.map(([k, v]) => `${k.replace('utm_', '')}: ${v}`).join(' · ')}</small>` : ''}</dd></div><div><dt>Llegó</dt><dd>${fecha(x.creado_en)}</dd></div><div><dt>Responsable</dt><dd>${x.responsable ? nom(x.responsable) : '—'}</dd></div><div><dt>Seguimiento</dt><dd>${fecha(x.seguimiento)}</dd></div>${x.motivo_perdida ? h`<div><dt>Motivo de pérdida</dt><dd>${x.motivo_perdida}</dd></div>` : ''}${x.autorizacion_en ? h`<div><dt>Autorizó datos</dt><dd>${fecha(x.autorizacion_en)}<small>Versión ${x.autorizacion_version}</small></dd></div>` : ''}</dl>
    ${x.mensaje ? h`<blockquote>${x.mensaje}</blockquote>` : ''}${x.cliente_id ? h`<p><a class="enl" href="/admin/cliente/?id=${x.cliente_id}">Ver ficha del cliente</a></p>` : fin ? '' : h`<button type="button" class="enl" data-ir="convertir">Convertir en cliente sin cotizar</button>`}
    <h3>Historial</h3><div class="nota"><label class="sr" for="nota">Nueva nota</label><textarea id="nota" rows="2" maxlength="1000" placeholder="Qué hablaron y qué sigue"></textarea><button type="button" class="bt bt--b" data-ir="nota">Agregar</button></div>
    <ul class="hist">${notas.length ? notas.map((n) => h`<li><p>${n.texto}</p><small>${nom(n.autor)} · ${fecha(n.creado_en)}</small></li>`) : h`<li><small>Todavía no hay notas.</small></li>`}</ul>`, { ancha: true });
  const otra = async (ok: string) => { d.close(); await cargar(); aviso(ok); abrir(i); };
  acciones(d, {
    editar: () => formulario('Editar prospecto', campos(x), (v) => dato(sb.from('prospectos').update(v).eq('id', i)).then(() => otra('Prospecto actualizado'))),
    etapa: (e) => { if (e === x.etapa) return; if (e === 'perdido') return formulario('Marcar como perdido', [{ k: 'motivo_perdida', n: 'Motivo', tipo: 'area', req: true, max: 300 }], (v) => dato(sb.from('prospectos').update({ etapa: e, ...v }).eq('id', i)).then(() => otra('Prospecto cerrado'))); intentar(() => dato(sb.from('prospectos').update({ etapa: e, motivo_perdida: null }).eq('id', i)).then(() => otra(`Etapa: ${ETAPAS[e]}`))); },
    convertir: () => intentar(async () => { const c = await rpc('convertir_prospecto', { p_id: i }); location.href = `/admin/cliente/?id=${c}`; }),
    nota: () => { const t = $<HTMLTextAreaElement>('#nota', d).value.trim(); if (t) intentar(() => dato(sb.from('notas').insert({ prospecto_id: i, texto: t })).then(() => otra('Nota guardada'))); },
  });
}
acciones(caja, { abrir: (i) => intentar(() => abrir(i)) }); busca.addEventListener('input', ver);
$('[data-nuevo]').addEventListener('click', () => formulario('Nuevo prospecto', campos(), (v) => dato(sb.from('prospectos').insert(v)).then(cargar), { ok: 'Prospecto guardado' }));
await intentar(cargar); if (id()) intentar(() => abrir(id()));
