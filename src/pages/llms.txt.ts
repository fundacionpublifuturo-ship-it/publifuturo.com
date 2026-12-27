// Resumen del sitio para asistentes de IA. Sale de los mismos datos que las páginas.
import { SITIO, cop } from '../data/sitio';
import { SERVICIOS, enlace } from '../data/servicios';
import { ARTICULOS } from '../data/articulos';
export const GET = () => new Response(`# ${SITIO.nombre}

> ${SITIO.nombre}, NIT ${SITIO.nit}. Desarrollo web, sistemas administrativos, publicidad, contenido, inteligencia artificial y formación para negocios de Ibagué y toda Colombia.

- Dirección: ${SITIO.direccion}, ${SITIO.ciudad}, Colombia
- WhatsApp: ${SITIO.telefono}
- Correo: ${SITIO.correo}
- Horario: ${SITIO.horario.join(' ').replace(/\u00a0/g, ' ')}
- Los precios son «desde», en pesos colombianos, y dependen del alcance.

## Servicios

${SERVICIOS.map((s) => `- [${s.nombre}](${SITIO.url}${enlace(s)}): ${s.frase} Desde ${cop(s.desde)}${s.unidad}.`).join('\n')}

## Guías

${ARTICULOS.map((a) => `- [${a.titulo}](${SITIO.url}/recursos/${a.id}/): ${a.descripcion}`).join('\n')}

## Más

- [Quiénes somos](${SITIO.url}/nosotros/)
- [Contacto](${SITIO.url}/contacto/)
`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
