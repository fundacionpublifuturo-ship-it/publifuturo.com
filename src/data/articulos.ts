// Guías: las del repositorio y las publicadas desde el portal. Si coinciden, gana la del portal.
import { getCollection } from 'astro:content';
import { REMOTO } from './remoto';
export type Articulo = { id: string; titulo: string; seo: string; descripcion: string; fecha: string; servicio: string; cuerpo?: string; entrada?: any };
const local = (await getCollection('recursos')).map((d) => ({ id: d.id, ...d.data, fecha: d.data.fecha.toISOString().slice(0, 10), entrada: d }) as Articulo);
const remoto = REMOTO.articulos.map((a: any) => ({ id: a.slug, titulo: a.titulo, seo: a.seo || a.titulo, descripcion: a.descripcion || '', fecha: a.fecha, servicio: a.servicio || 'desarrollo-web', cuerpo: a.cuerpo || '' }) as Articulo);
export const ARTICULOS = [...remoto, ...local.filter((l) => !remoto.some((r) => r.id === l.id))];
