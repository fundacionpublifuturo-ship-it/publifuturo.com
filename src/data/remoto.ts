// Contenido publicado desde el portal. Se lee al construir el sitio, solo si PUBLIC_CONTENIDO=1.
// Si la base no responde, la construcción falla a propósito: queda en línea la versión anterior en vez de una con textos viejos.
const { PUBLIC_CONTENIDO, PUBLIC_SUPABASE_URL: URL_SB, PUBLIC_SUPABASE_KEY: LLAVE } = import.meta.env;
const activo = PUBLIC_CONTENIDO === '1' && !!URL_SB;
async function leer(q: string): Promise<any[]> { if (!activo) return []; const r = await fetch(`${URL_SB}/rest/v1/${q}`, { headers: { apikey: LLAVE } }); if (!r.ok) throw new Error(`No se pudo leer el contenido del portal (${r.status})`); return r.json(); }
const [todo, cursos] = await Promise.all([leer('contenido?select=tipo,slug,publicado,publicado_en&publicado=not.is.null'), leer('cursos?select=slug,nombre,resumen,modalidad,horas,precio,modulos&publicado=is.true&order=nombre.asc')]);
const de = (t: string) => todo.filter((x) => x.tipo === t).map((x) => ({ slug: x.slug as string, fecha: String(x.publicado_en).slice(0, 10), ...x.publicado }));
export const REMOTO = { servicios: de('servicio'), articulos: de('articulo'), casos: de('caso'), inicio: de('inicio') };
export type Curso = { slug: string; nombre: string; resumen: string | null; modalidad: 'presencial' | 'virtual' | 'mixta'; horas: number; precio: number; modulos: string[] };
export const CURSOS: Curso[] = cursos;
