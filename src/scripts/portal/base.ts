// Portal: cliente de Supabase y piezas comunes. Lo que protege los datos son las políticas de la base, no esta pantalla.
import { createClient } from '@supabase/supabase-js';
const URL_SB = import.meta.env.PUBLIC_SUPABASE_URL, LLAVE = import.meta.env.PUBLIC_SUPABASE_KEY;
export const configurado = !!(URL_SB && LLAVE);
export const sb = createClient(URL_SB || 'http://localhost', LLAVE || 'x', { auth: { storageKey: 'pf-portal' } });

export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
export const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

// Plantilla que escapa todo por defecto; solo otra plantilla `h` entra como HTML.
class Html { constructor(public s: string) {} toString() { return this.s; } }
const esc = (v: unknown): string => v instanceof Html ? v.s : Array.isArray(v) ? v.map(esc).join('') : v == null || v === false ? '' : String(v).replace(/[&<>"'`]/g, (c) => `&#${c.charCodeAt(0)};`);
export const h = (t: TemplateStringsArray, ...v: unknown[]) => new Html(t.reduce((a, x, i) => a + x + (i < v.length ? esc(v[i]) : ''), ''));
export type Trozo = Html;
export const pintar = (el: Element, x: Html | Html[]) => { el.innerHTML = Array.isArray(x) ? x.map(String).join('') : String(x); };
export const icono = (n: string) => h`<svg class="ic" aria-hidden="true"><use href="#i-${n}"></use></svg>`;

const fmt = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
export const cop = (n: unknown) => fmt.format(Number(n) || 0);
export const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());
export const fecha = (d?: string | null) => (d ? new Date(d.length === 10 ? d + 'T12:00:00' : d).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
export const id = () => new URLSearchParams(location.search).get('id') || '';

export const ROLES: Record<string, string> = { direccion: 'Dirección', comercial: 'Comercial', produccion: 'Producción', cartera: 'Cartera', docente: 'Docente', contenido: 'Contenido' };
export const ETAPAS: Record<string, string> = { nuevo: 'Nuevo', contactado: 'Contactado', propuesta: 'Propuesta', negociacion: 'Negociación', ganado: 'Ganado', perdido: 'Perdido' };
export const ORIGENES: Record<string, string> = { web: 'Página web', whatsapp: 'WhatsApp', referido: 'Referido', redes: 'Redes sociales', manual: 'Registro manual', otro: 'Otro' };
export const COTIZACION: Record<string, string> = { borrador: 'Borrador', enviada: 'Enviada', aceptada: 'Aceptada', rechazada: 'Rechazada', anulada: 'Anulada' };
export const PROYECTO: Record<string, string> = { por_iniciar: 'Por iniciar', en_curso: 'En curso', revision: 'En revisión', entregado: 'Entregado', pausado: 'Pausado', cancelado: 'Cancelado' };
export const COBRO: Record<string, string> = { vencido: 'Vencido', proximo: 'Próximo', al_dia: 'Al día', pagado: 'Pagado', anulado: 'Anulado' };
export const MEDIOS: Record<string, string> = { transferencia: 'Transferencia', nequi: 'Nequi', daviplata: 'Daviplata', efectivo: 'Efectivo', tarjeta: 'Tarjeta', otro: 'Otro' };
const TONO: Record<string, string> = { nuevo: 'azul', enviada: 'azul', en_curso: 'azul', propuesta: 'azul', negociacion: 'azul', revision: 'ambar', proximo: 'ambar', pausado: 'ambar', vencido: 'rojo', perdido: 'rojo', rechazada: 'rojo', ganado: 'verde', aceptada: 'verde', entregado: 'verde', pagado: 'verde' };
export const etiqueta = (k: string, txt: string) => h`<span class="eti eti--${TONO[k] || 'gris'}">${txt}</span>`;

export const whatsapp = (tel: string | null | undefined, msg: string) => { let n = (tel || '').replace(/\D/g, ''); if (/^3\d{9}$/.test(n)) n = '57' + n; return n.length >= 10 ? `https://wa.me/${n}?text=${encodeURIComponent(msg)}` : ''; };

export function aviso(msg: string, error = false) {
  const t = $('[data-aviso]'); t.textContent = msg; t.classList.toggle('es-error', error); t.classList.add('is-on');
  clearTimeout((t as any).t); (t as any).t = setTimeout(() => t.classList.remove('is-on'), error ? 6500 : 3500);
}
// Mensajes en lenguaje claro. Los textos propios de la base (P0001, 42501 en español) se muestran tal cual.
export function mensaje(e: any): string {
  const m = String(e?.message || ''), c = e?.code;
  if (/enable to decode|could not be decoded|decode/i.test(m)) return 'Ese archivo no es una imagen válida.';
  if (c === 'P0001' || (c === '42501' && /permiso|tus tareas/.test(m))) return m;
  if (c === '42501') return 'No tienes permiso para hacer esto.';
  if (c === '23505') return 'Ya existe un registro con ese dato.';
  if (c === '23514' || c === '22P02' || c === '23502') return 'Revisa los datos: hay un campo incompleto o no válido.';
  if (/JWT|session/i.test(m)) return 'Tu sesión terminó. Vuelve a entrar.';
  if (/fetch|network/i.test(m)) return 'No hay conexión. Inténtalo de nuevo.';
  return 'No se pudo completar. Inténtalo de nuevo.';
}
// Lee o ejecuta y lanza el error para tratarlo en un solo lugar.
export async function dato<T = any>(q: PromiseLike<{ data: any; error: any }>): Promise<T> { const { data, error } = await q; if (error) throw error; return data as T; }
export const rpc = <T = any>(f: string, p: Record<string, unknown> = {}) => dato<T>(sb.rpc(f, p));
export async function intentar(fn: () => Promise<unknown>, ok?: string) { try { await fn(); if (ok) aviso(ok); return true; } catch (e) { console.warn(e); aviso(mensaje(e), true); return false; } }

export type Perfil = { nombre: string; rol: string; listo: boolean };
export async function entrar(...roles: string[]): Promise<Perfil> {
  const { data } = await sb.auth.getSession(); const fuera = (x = '') => { location.replace('/admin/' + x); return new Promise<never>(() => {}); };
  if (!data.session) return fuera();
  let p: Perfil | null = null; try { p = await rpc('mi_acceso'); } catch { /* sesión vencida */ }
  if (!p?.listo) return fuera();
  if (roles.length && !roles.includes(p.rol)) { location.replace('/admin/inicio/'); return new Promise<never>(() => {}); }
  $$('[data-roles]').forEach((a) => { if (!a.dataset.roles!.split(' ').includes(p!.rol)) a.remove(); });
  $('[data-nombre]').textContent = p.nombre; $('[data-rol]').textContent = ROLES[p.rol];
  document.documentElement.classList.add('listo');
  sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') location.replace('/admin/'); });
  return p;
}

// ───────── Formularios en ventana ─────────
export type Campo = { k: string; n: string; tipo?: 'text' | 'date' | 'number' | 'tel' | 'email' | 'url' | 'area' | 'lista' | 'si'; v?: unknown; op?: [string, string][]; req?: boolean; max?: number; min?: string; ancho?: boolean; ayuda?: string };
export const campo = (c: Campo) => {
  const a = h`id="f-${c.k}" name="${c.k}" ${c.req ? h`required` : ''}`, v = c.v ?? '';
  if (c.tipo === 'si') return h`<label class="cp cp--si"><input type="checkbox" ${a} ${c.v ? h`checked` : ''} /><span>${c.n}</span></label>`;
  return h`<div class="cp ${c.ancho || c.tipo === 'area' ? 'cp--a' : ''}"><label for="f-${c.k}">${c.n}${c.req ? '' : h` <small>(opcional)</small>`}</label>${c.tipo === 'area' ? h`<textarea ${a} rows="4" maxlength="${c.max || 1000}">${v}</textarea>`
    : c.tipo === 'lista' ? h`<select ${a}>${(c.op || []).map(([k, t]) => h`<option value="${k}" ${String(v) === k ? h`selected` : ''}>${t}</option>`)}</select>`
    : h`<input ${a} type="${c.tipo || 'text'}" value="${v}" maxlength="${c.max || 120}" ${c.tipo === 'number' ? h`min="${c.min || '0'}" step="any" inputmode="decimal"` : c.min ? h`min="${c.min}"` : ''} />`}${c.ayuda ? h`<p class="cp__a">${c.ayuda}</p>` : ''}</div>`;
};
export const valores = (f: HTMLFormElement) => Object.fromEntries(($$('input,select,textarea', f) as HTMLInputElement[]).filter((e) => e.name).map((e) => [e.name, e.type === 'checkbox' ? e.checked : e.value.trim() === '' ? null : e.type === 'number' ? Number(e.value) : e.value.trim()])) as Record<string, any>;
export function ventana(titulo: string, cuerpo: Trozo, opc: { boton?: string; peligro?: boolean; ancha?: boolean; alGuardar?: (v: Record<string, any>) => Promise<unknown>; ok?: string } = {}) {
  const d = document.createElement('dialog'); d.className = 'vent' + (opc.ancha ? ' vent--a' : ''); d.setAttribute('aria-labelledby', 'v-t');
  pintar(d, h`<form method="dialog" novalidate><header><h2 id="v-t">${titulo}</h2><button type="button" class="bi" data-cerrar aria-label="Cerrar">${icono('cerrar')}</button></header><div class="vent__c">${cuerpo}</div><p class="vent__e" role="alert" hidden></p>${opc.alGuardar ? h`<footer><button type="button" class="bt bt--b" data-cerrar>Cancelar</button><button class="bt ${opc.peligro ? 'bt--r' : ''}" type="submit">${opc.boton || 'Guardar'}</button></footer>` : ''}</form>`);
  document.body.append(d); const f = $<HTMLFormElement>('form', d), err = $('.vent__e', d);
  d.addEventListener('close', () => d.remove()); d.addEventListener('click', (e) => { if ((e.target as Element).closest('[data-cerrar]')) d.close(); });
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); if (!opc.alGuardar) return;
    const malo = ($$('input,select,textarea', f) as HTMLInputElement[]).find((x) => !x.checkValidity() || (x.required && !x.value.trim()));
    if (malo) { err.hidden = false; err.textContent = `Revisa el campo «${(malo.labels?.[0]?.textContent || '').trim()}».`; malo.focus(); return; }
    const b = $<HTMLButtonElement>('[type=submit]', f); b.disabled = true; err.hidden = true;
    try { await opc.alGuardar(valores(f)); d.close(); if (opc.ok) aviso(opc.ok); } catch (x) { console.warn(x); err.hidden = false; err.textContent = mensaje(x); } finally { b.disabled = false; }
  });
  d.showModal(); return d;
}
export const formulario = (titulo: string, campos: Campo[], alGuardar: (v: Record<string, any>) => Promise<unknown>, opc: { boton?: string; peligro?: boolean; ok?: string; nota?: string } = {}) =>
  ventana(titulo, h`${opc.nota ? h`<p class="vent__n">${opc.nota}</p>` : ''}<div class="cps">${campos.map(campo)}</div>`, { ...opc, alGuardar });

export const vacio = (t: string, x = '') => h`<div class="vacio"><b>${t}</b>${x ? h`<p>${x}</p>` : ''}</div>`;
// Una acción por atributo: <button data-ir="editar" data-id="…">
export const acciones = (raiz: Element, m: Record<string, (id: string, el: HTMLElement) => unknown>) => raiz.addEventListener('click', (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-ir]'); if (b && raiz.contains(b)) m[b.dataset.ir!]?.(b.dataset.id || '', b); });
// Periodos para resultados y medición: [clave, texto, desde, hasta]
export const periodos = (): [string, string, string, string][] => { const h = hoy(), [a, m] = h.split('-').map(Number), d = (y: number, n: number) => new Date(Date.UTC(y, n, 1)).toISOString().slice(0, 10), fin = (y: number, n: number) => new Date(Date.UTC(y, n + 1, 0)).toISOString().slice(0, 10);
  return [['mes', 'Este mes', d(a, m - 1), h], ['anterior', 'Mes anterior', d(a, m - 2), fin(a, m - 2)], ['tri', 'Últimos 3 meses', d(a, m - 3), h], ['ano', 'Este año', d(a, 0), h]]; };
export function filtros(el: HTMLElement, op: [string, string][], cual: () => string, elegir: (k: string) => unknown) { const ver = () => pintar(el, op.map(([k, n]) => h`<button type="button" data-k="${k}" aria-pressed="${String(k === cual())}">${n}</button>`)); ver(); el.addEventListener('click', async (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-k]'); if (!b) return; const k = b.dataset.k!; await elegir(k); ver(); $<HTMLElement>(`[data-k="${k}"]`, el)?.focus(); }); return ver; }
// Reduce una imagen en el navegador y la entrega como texto (sin servicios externos).
export async function imagen(f: File, ancho: number, tipo: 'image/webp' | 'image/png', tope: number) { const b = await createImageBitmap(f); for (let w = Math.min(ancho, b.width), i = 0; i < 6; i++, w *= 0.75) { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round((w * b.height) / b.width); c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height); const u = c.toDataURL(tipo, 0.84); if (u.startsWith('data:' + tipo) && u.length <= tope) return u; } throw { code: 'P0001', message: 'La imagen es demasiado pesada. Prueba con otra.' }; }
export const CATEGORIAS: Record<string, string> = { nomina: 'Nómina y honorarios', herramientas: 'Herramientas y licencias', publicidad: 'Publicidad', equipos: 'Equipos', arriendo: 'Arriendo y servicios', transporte: 'Transporte', impuestos: 'Impuestos y bancos', proveedores: 'Proveedores', otros: 'Otros' };
export const equipo = async (...roles: string[]) => (await dato<any[]>(sb.from('perfiles').select('*').eq('activo', true).order('nombre'))).filter((p) => !roles.length || roles.includes(p.rol));
export const comoOpciones = (l: any[], k: string, t: string, vacia = 'Sin asignar'): [string, string][] => [['', vacia], ...l.map((x) => [String(x[k]), x[t]] as [string, string])];
