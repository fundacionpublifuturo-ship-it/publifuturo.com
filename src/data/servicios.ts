// Fuente única de los servicios. `pagina` existe solo cuando la página propia está lista;
// mientras tanto, la tarjeta abre la cotización por WhatsApp.
import { MENSAJE, wa } from './sitio';
import type { NombreIcono } from './iconos';

type Item = { icono: NombreIcono; titulo: string; texto: string };
export type Pregunta = { p: string; r: string };
export type Servicio = {
  slug: string; nombre: string; corto: string; frase: string; desde: number; unidad: string; icono: NombreIcono;
  pagina?: {
    titular: string; entrada: string; seoTitulo: string; seoDescripcion: string;
    incluye: Item[]; relacionados: string[]; preguntas: Pregunta[];
  };
};

export const SERVICIOS: Servicio[] = [
  {
    slug: 'desarrollo-web', nombre: 'Desarrollo web', corto: 'Desarrollo web', frase: 'Páginas, tiendas y sistemas a la medida.', desde: 300000, unidad: '/mes', icono: 'web',
    pagina: {
      titular: 'Tu negocio, en su mejor versión digital.',
      entrada: 'Plataformas hechas a la medida, con tu identidad, listas para vender y administrar.',
      seoTitulo: 'Desarrollo web en Ibagué y Colombia · PubliFuturo',
      seoDescripcion: 'Páginas web, tiendas con pedido a WhatsApp y sistemas a la medida para negocios en Ibagué y toda Colombia. Desde $300.000 al mes o pago único.',
      incluye: [
        { icono: 'web', titulo: 'Página web', texto: 'Tu marca en computador, tablet y celular, con dominio propio.' },
        { icono: 'tienda', titulo: 'Tienda o catálogo virtual', texto: 'Catálogo interactivo, carrito y pedido automático a WhatsApp.' },
        { icono: 'modulos', titulo: 'Sistema administrativo personalizado', texto: 'Los módulos que tu operación necesita, nada más.' },
        { icono: 'factura', titulo: 'Sistema contable y facturación', texto: 'Ventas, caja, inventario, cartera y documentos en un solo lugar.' },
        { icono: 'grafica', titulo: 'Gestión y seguimiento de ventas', texto: 'Pipeline comercial, clientes, cartera y recordatorios.' },
        { icono: 'automatizar', titulo: 'Sistemas de automatización', texto: 'Procesos que se ejecutan solos: avisos, cobros y respuestas.' },
      ],
      relacionados: ['sistema-contable', 'verificacion-pagos', 'campanas'],
      preguntas: [
        { p: '¿Se paga por mensualidad o una sola vez?', r: 'Como te quede mejor. Puedes tomarlo por mensualidad, desde $300.000 al mes, o por pago único con sostenimiento básico. El valor final se ajusta al alcance de tu proyecto.' },
        { p: '¿Cómo me llegan los pedidos de la tienda?', r: 'Cuando el cliente confirma, la tienda arma un resumen con fotos, cantidades, precios y total, y lo envía a tu WhatsApp con su nombre, ciudad, dirección y teléfono. El envío y el valor final se cierran en el chat.' },
        { p: '¿Se ve bien en el celular?', r: 'Sí. Cada página se diseña para computador, tablet y celular.' },
        { p: '¿Puedo conectar la tienda con un sistema administrativo?', r: 'Sí. Cada pedido se puede registrar y seguir en el sistema administrativo, junto con inventario, caja y cartera.' },
        { p: '¿Cómo empezamos?', r: 'Nos cuentas qué necesitas por WhatsApp, te enviamos una propuesta con alcance y precio, y arrancamos cuando apruebas el anticipo.' },
      ],
    },
  },
  { slug: 'sistema-contable', nombre: 'Sistema contable, administrativo y facturación', corto: 'Sistema contable', frase: 'Ventas, caja, inventario y facturación.', desde: 200000, unidad: '/mes', icono: 'factura' },
  { slug: 'verificacion-pagos', nombre: 'Verificación de pagos', corto: 'Pagos', frase: 'Cada transferencia, confirmada al instante.', desde: 100000, unidad: '/mes', icono: 'pagos' },
  { slug: 'editor-video', nombre: 'Editor de videos e imágenes automatizado', corto: 'Video', frase: 'Edición profesional en piloto automático.', desde: 200000, unidad: '/mes', icono: 'video' },
  { slug: 'redes-sociales', nombre: 'Redes sociales', corto: 'Redes', frase: 'Contenido que se graba, se produce y se publica.', desde: 300000, unidad: '', icono: 'redes' },
  { slug: 'campanas', nombre: 'Campañas publicitarias', corto: 'Campañas', frase: 'Anuncios que llegan a quien sí te compra.', desde: 200000, unidad: '', icono: 'campanas' },
  { slug: 'inteligencia-artificial', nombre: 'Inteligencia artificial', corto: 'IA', frase: 'Contenido profesional creado con IA.', desde: 300000, unidad: '', icono: 'ia' },
  { slug: 'automatizacion', nombre: 'Automatización y chat', corto: 'Automatización', frase: 'Tu negocio responde y hace seguimiento solo.', desde: 800000, unidad: '', icono: 'automatizar' },
  { slug: 'campanas-masivas', nombre: 'Campañas masivas', corto: 'Masivos', frase: 'Tu mensaje, a miles de personas.', desde: 2000000, unidad: '', icono: 'masivas' },
  { slug: 'cursos', nombre: 'Asesorías y cursos', corto: 'Cursos', frase: 'Aprende a hacerlo tú mismo.', desde: 350000, unidad: '', icono: 'cursos' },
];

export const enlace = (s: Servicio) => (s.pagina ? `/servicios/${s.slug}/` : wa(MENSAJE.servicio(s.nombre)));
export const PASOS = [
  { titulo: 'Nos cuentas', texto: 'Nos dices qué necesitas por WhatsApp.' },
  { titulo: 'Te proponemos', texto: 'Recibes una propuesta con alcance y precio.' },
  { titulo: 'Arrancamos', texto: 'Empezamos cuando apruebas el anticipo.' },
  { titulo: 'Te acompañamos', texto: 'Entregamos y seguimos contigo en el resultado.' },
];
