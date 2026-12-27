// Emojis y colores del sitio. Cada servicio tiene los suyos y se cambian solo aquí.
import type { NombreIcono } from './iconos';
export const C = { azul: '#1E5BFF', indigo: '#6366F1', verde: '#10B981', lima: '#22C55E', rojo: '#F43F5E', rosa: '#EC4899', ambar: '#F59E0B', naranja: '#F97316', violeta: '#8B5CF6', cian: '#06B6D4' };
// [emoji, color, color oscuro para textos]
export const MARCA: Record<string, [string, string, string]> = {
  'desarrollo-web': ['💻', C.azul, '#0034B1'], 'sistema-contable': ['🧾', C.indigo, '#4338CA'], 'verificacion-pagos': ['💸', C.verde, '#047857'],
  'editor-video': ['🎬', C.rojo, '#BE123C'], 'redes-sociales': ['📱', C.rosa, '#BE185D'], campanas: ['🎯', C.ambar, '#B45309'],
  'inteligencia-artificial': ['🤖', C.violeta, '#6D28D9'], automatizacion: ['⚡', C.naranja, '#C2410C'], 'campanas-masivas': ['📣', C.cian, '#0E7490'], cursos: ['🎓', C.lima, '#15803D'],
};
export const EMOJI: Record<NombreIcono, [string, string]> = {
  web: ['🌐', C.cian], tienda: ['🛍️', C.rosa], modulos: ['🧩', C.lima], factura: ['🧾', C.indigo], grafica: ['📊', C.verde], automatizar: ['⚡', C.naranja], pagos: ['✅', C.verde],
  video: ['🎬', C.rojo], redes: ['📱', C.rosa], campanas: ['🎯', C.ambar], ia: ['🤖', C.violeta], masivas: ['📣', C.cian], cursos: ['🎓', C.lima],
  carrito: ['🛒', C.naranja], caja: ['💵', C.verde], inventario: ['📦', C.ambar], cobros: ['🚦', C.rojo], libro: ['📚', C.naranja], crece: ['📈', C.rosa], alianza: ['🤝', C.ambar], brote: ['🌱', C.lima],
  sonido: ['🔊', C.naranja], mensaje: ['💬', C.lima], transferencia: ['💸', C.verde], lugar: ['📍', C.rojo], hora: ['🕘', C.ambar], correo: ['📧', C.violeta],
  subtitulos: ['💬', C.ambar], cortes: ['✂️', C.rojo], imagen: ['🖼️', C.lima], revision: ['🔁', C.cian], rayo: ['⚡', C.naranja], camara: ['🎥', C.rojo], calendario: ['🗓️', C.ambar], idea: ['💡', C.ambar], montaje: ['🛠️', C.naranja],
  llamada: ['📞', C.rojo], lista: ['📋', C.ambar], empresa: ['🏢', C.cian], personas: ['👥', C.violeta], compras: ['🚚', C.rojo], seguro: ['🔐', C.ambar], nube: ['☁️', C.cian], paleta: ['🎨', C.rosa],
};
export const RUEDA = [C.naranja, C.rosa, C.lima, C.violeta, C.ambar, C.cian, C.rojo, C.verde];
// Emoji de cada pregunta según de qué trata; sirve también para las que se escriban desde el portal.
const TEMAS: [RegExp, string, string][] = [
  [/cuesta|precio|paga|valor|cobra|mensualidad/i, '💰', C.verde], [/whatsapp|chat|mensaje|llegan/i, '💬', C.lima], [/celular|instalar/i, '📱', C.rosa], [/factura|dian/i, '🧾', C.indigo], [/datos|base de datos/i, '🔐', C.ambar],
  [/probar|demo/i, '🎮', C.violeta], [/curso|enseñ|presencial|fechas/i, '🎓', C.lima], [/conect|automatiz/i, '🔗', C.naranja], [/video|grab|portada|imágenes/i, '🎬', C.rojo], [/plataforma|pautan|campaña/i, '🎯', C.ambar],
  [/redes|canales|publican/i, '📣', C.cian], [/hora|cuándo|cada cuánto|meses|mes/i, '🗓️', C.ambar], [/adaptar|cambios/i, '🎨', C.rosa], [/equipo|quién/i, '👥', C.violeta], [/empezamos/i, '🚀', C.rojo],
];
export const deTema = (t: string, i = 0): [string, string] => { const x = TEMAS.find(([r]) => r.test(t)); return x ? [x[1], x[2]] : ['💡', RUEDA[i % RUEDA.length]]; };
export const marcaDe = (slug: string) => MARCA[slug] ?? (['✨', C.naranja, '#C2410C'] as [string, string, string]);
export const NAV: Record<string, [string, string]> = { Inicio: ['🏠', C.naranja], Servicios: ['🧰', C.violeta], Sistema: ['📊', C.verde], Casos: ['🏆', C.ambar], Nosotros: ['💙', C.rosa], Recursos: ['📚', C.cian], Contacto: ['📍', C.rojo] };
export const NECESIDAD: Record<string, string> = { 'Vender en línea': '🛍️', 'Administrar mi negocio': '📊', 'Conseguir clientes': '🎯', 'Crear contenido': '🎬', Aprender: '🎓' };
