// Servicios del sitio: los de partida con lo publicado desde el portal encima.
import { SERVICIOS_BASE, type Servicio } from './servicios-base';
import { REMOTO } from './remoto';
export { NECESIDADES, PASOS, enlace, type Pagina, type Pregunta, type Servicio } from './servicios-base';
export const SERVICIOS: Servicio[] = SERVICIOS_BASE.map((s) => {
  const r = REMOTO.servicios.find((x) => x.slug === s.slug); if (!r) return s;
  const b = { ...s, frase: r.frase || s.frase, desde: Number(r.desde) > 0 ? Number(r.desde) : s.desde } as Servicio;
  return b.pagina ? { ...b, pagina: { ...b.pagina, titular: r.titular || b.pagina.titular, entrada: r.entrada || b.pagina.entrada, preguntas: r.preguntas?.length ? r.preguntas : b.pagina.preguntas } } : b;
});
