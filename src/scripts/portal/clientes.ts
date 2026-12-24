import { $, dato, entrar, h, intentar, pintar, sb, vacio, formulario } from './base';
import { camposCliente } from './piezas';
await entrar('direccion', 'comercial', 'cartera');
let L: any[] = []; const caja = $('[data-lista]'), busca = $<HTMLInputElement>('[data-busca]');
const cargar = async () => { L = await dato(sb.from('clientes').select('*').order('nombre').limit(1000)); ver(); };
function ver() { const t = busca.value.toLowerCase(), l = L.filter((x) => !t || [x.nombre, x.documento, x.ciudad, x.telefono].join(' ').toLowerCase().includes(t));
  pintar(caja, l.length ? h`<table class="tb"><thead><tr><th>Cliente</th><th>Documento</th><th>Teléfono</th><th>Ciudad</th></tr></thead><tbody>${l.map((x) => h`<tr><td><a href="/admin/cliente/?id=${x.id}"><b>${x.nombre}</b></a>${x.activo ? '' : h` <span class="eti eti--gris">Inactivo</span>`}</td><td data-t="Documento">${x.documento || '—'}</td><td data-t="Teléfono">${x.telefono || '—'}</td><td data-t="Ciudad">${x.ciudad || '—'}</td></tr>`)}</tbody></table>` : vacio(L.length ? 'Nada coincide con la búsqueda.' : 'Todavía no hay clientes.', L.length ? '' : 'Llegan al aceptar una cotización, o los creas aquí.')); }
busca.addEventListener('input', ver);
document.querySelector('[data-nuevo]')?.addEventListener('click', () => formulario('Nuevo cliente', camposCliente(), async (v) => { const c = await dato(sb.from('clientes').insert(v).select('id').single()); location.href = `/admin/cliente/?id=${c.id}`; }));
await intentar(cargar);
