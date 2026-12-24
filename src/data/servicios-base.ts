// Textos, precios, preguntas e imágenes de partida. Lo que se publique desde el portal se aplica encima (ver servicios.ts).
import type { NombreIcono } from './iconos';
import ai01 from '../assets/img/ai-01.webp';
import ai02 from '../assets/img/ai-02.webp';
import ai03 from '../assets/img/ai-03.webp';
import ai04 from '../assets/img/ai-04.webp';
import ai05 from '../assets/img/ai-05.webp';
import ai06 from '../assets/img/ai-06.webp';
import ai07 from '../assets/img/ai-07.webp';
import ai08 from '../assets/img/ai-08.webp';
import ai09 from '../assets/img/ai-09.webp';
import ai10 from '../assets/img/ai-10.webp';
import ai11 from '../assets/img/ai-11.webp';
import ai12 from '../assets/img/ai-12.webp';
import ai13 from '../assets/img/ai-13.webp';
import ai14 from '../assets/img/ai-14.webp';
import masivas from '../assets/img/sys-m-campanas.webp';

type Item = { icono: NombreIcono; titulo: string; texto: string };
export type Pregunta = { p: string; r: string };
export type Pagina = {
  titular: string; entrada: string; seoTitulo: string; seoDescripcion: string; modalidad: string; para: string;
  imagen?: ImageMetadata; etiquetas?: string[]; nota?: string;
  incluyeTitulo: string; incluye: Item[];
  flujo?: { titulo: string; texto: string; pasos: string[]; imagen: ImageMetadata; celular?: string };
  relacionados: string[]; preguntas: Pregunta[];
};
// `ruta`: servicios con página fuera de /servicios/. Los demás se arman con `pagina`.
export type Servicio = {
  slug: string; nombre: string; corto: string; frase: string; desde: number; unidad: string; icono: NombreIcono; necesidad: string;
} & ({ ruta: string; pagina?: undefined } | { ruta?: undefined; pagina: Pagina });

export const NECESIDADES = ['Vender en línea', 'Administrar mi negocio', 'Conseguir clientes', 'Crear contenido', 'Aprender'];

export const SERVICIOS_BASE: Servicio[] = [
  {
    slug: 'desarrollo-web', nombre: 'Desarrollo web', corto: 'Desarrollo web', frase: 'Páginas, tiendas y sistemas a la medida.', desde: 300000, unidad: '/mes', icono: 'web', necesidad: 'Vender en línea',
    pagina: {
      titular: 'Tu negocio, en su mejor versión digital.',
      entrada: 'Plataformas hechas a la medida, con tu identidad, listas para vender y administrar.',
      para: 'Tienes un negocio y quieres vender por internet, mostrar tu catálogo con tu marca o dejar de llevar la operación en cuadernos y Excel.',
      incluyeTitulo: 'Lo que podemos construir para ti.', modalidad: 'Mensualidad o pago único con sostenimiento básico.',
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
  { slug: 'sistema-contable', ruta: '/sistema/', nombre: 'Sistema contable, administrativo y facturación', corto: 'Sistema contable', frase: 'Ventas, caja, inventario y facturación.', desde: 200000, unidad: '/mes', icono: 'factura', necesidad: 'Administrar mi negocio' },
  {
    slug: 'verificacion-pagos', nombre: 'Verificación de pagos', corto: 'Pagos', frase: 'Cada transferencia, confirmada al instante.', desde: 100000, unidad: '/mes', icono: 'pagos', necesidad: 'Administrar mi negocio',
    pagina: {
      titular: 'Cada transferencia, confirmada al instante.',
      entrada: 'El sistema valida el pago, avisa en caja en alta voz y le reporta a gerencia por WhatsApp.',
      seoTitulo: 'Verificación de transferencias para negocios · PubliFuturo',
      seoDescripcion: 'Verifica las transferencias de tu negocio al instante: validación automática, aviso en alta voz en caja y WhatsApp a gerencia. Desde $100.000 al mes.',
      modalidad: 'Mensualidad.', imagen: ai01,
      para: 'Recibes transferencias en caja y no quieres depender de un pantallazo ni de llamar a gerencia para saber si el dinero entró.',
      incluyeTitulo: 'Lo que hace por tu caja.',
      incluye: [
        { icono: 'pagos', titulo: 'Validación automática', texto: 'Los pagos por transferencia se validan solos.' },
        { icono: 'sonido', titulo: 'Aviso en alta voz', texto: 'Suena en caja cada vez que entra un pago.' },
        { icono: 'mensaje', titulo: 'Aviso a gerencia por WhatsApp', texto: 'Cada consignación le llega al instante a gerencia.' },
        { icono: 'grafica', titulo: 'Reportes y estados financieros', texto: 'Pagos del día, del mes y estados financieros.' },
        { icono: 'factura', titulo: 'Seguimiento de facturas', texto: 'Con facturación electrónica si aplica y se requiere.' },
      ],
      flujo: { titulo: 'Del pago al aviso, en cuatro pasos.', texto: 'Tu equipo sigue atendiendo mientras el sistema confirma.', imagen: ai02, pasos: ['Tu cliente paga por transferencia.', 'El sistema valida el pago automáticamente.', 'Suena el aviso en caja y gerencia recibe el WhatsApp.', 'El pago queda en los reportes del día y del mes.'] },
      relacionados: ['sistema-contable', 'automatizacion', 'desarrollo-web'],
      preguntas: [
        { p: '¿Quién se entera cuando entra un pago?', r: 'La caja, con un aviso en alta voz, y gerencia, con un mensaje de WhatsApp por cada consignación.' },
        { p: '¿Puedo ver los pagos de todo el mes?', r: 'Sí. Quedan en los reportes del día y del mes, junto con los estados financieros.' },
        { p: '¿Se conecta con el sistema administrativo?', r: 'Se puede contratar solo o junto con el sistema administrativo. Cuéntanos cómo cobras hoy y te proponemos el alcance.' },
        { p: '¿Cuánto cuesta?', r: 'Desde $100.000 al mes. El valor final se ajusta al alcance de tu negocio.' },
      ],
    },
  },
  {
    slug: 'editor-video', nombre: 'Editor de videos e imágenes automatizado', corto: 'Video', frase: 'Edición profesional en piloto automático.', desde: 200000, unidad: '/mes', icono: 'video', necesidad: 'Crear contenido',
    pagina: {
      titular: 'Edición profesional, en piloto automático.',
      entrada: 'Un editor autónomo que trabaja tus videos de principio a fin, varios al mismo tiempo.',
      seoTitulo: 'Edición de videos automatizada para marcas · PubliFuturo',
      seoDescripcion: 'Edita tus videos sin hacerlo uno por uno: cortes, subtítulos animados, motion graphics, sonido y portadas. Mensualidad básica desde $200.000.',
      modalidad: 'Mensualidad básica.', imagen: ai03,
      para: 'Eres una marca o un creador que graba mucho y no tiene tiempo de editar cada video.',
      incluyeTitulo: 'Lo que recibe cada video.',
      incluye: [
        { icono: 'cortes', titulo: 'Cortes y transiciones', texto: 'Ritmo ágil y transiciones limpias.' },
        { icono: 'subtitulos', titulo: 'Subtítulos animados', texto: 'Texto en pantalla sincronizado con la voz.' },
        { icono: 'ia', titulo: 'Motion graphics', texto: 'Animaciones y gráficos en movimiento.' },
        { icono: 'sonido', titulo: 'Efectos de sonido', texto: 'Ambiente y sonidos que acompañan cada corte.' },
        { icono: 'imagen', titulo: 'Imágenes de portada', texto: 'Portadas listas para redes y YouTube.' },
        { icono: 'revision', titulo: 'Revisiones y ediciones', texto: 'Ajustes hasta que quede como lo quieres.' },
      ],
      nota: 'Trabaja varios videos en simultáneo.',
      flujo: { titulo: 'Tú grabas. El editor hace el resto.', texto: 'Así pasa un video en bruto a uno listo para publicar.', imagen: ai04, pasos: ['Subes tus videos en bruto.', 'El editor corta, subtitula y anima automáticamente.', 'Revisas y pides ajustes.', 'Descargas tus videos listos para publicar.'] },
      relacionados: ['redes-sociales', 'inteligencia-artificial', 'campanas'],
      preguntas: [
        { p: '¿Puedo pedir cambios?', r: 'Sí. Revisas cada video y pides ajustes antes de descargarlo.' },
        { p: '¿Puede editar varios videos a la vez?', r: 'Sí. Trabaja varios videos en simultáneo.' },
        { p: '¿También hace las portadas?', r: 'Sí. Entrega imágenes de portada listas para redes y YouTube.' },
        { p: '¿Y si también necesito que graben?', r: 'Para eso está el servicio de Redes sociales, con grabación y producción de contenido.' },
      ],
    },
  },
  {
    slug: 'redes-sociales', nombre: 'Redes sociales', corto: 'Redes', frase: 'Contenido que se graba, se produce y se publica.', desde: 300000, unidad: '', icono: 'redes', necesidad: 'Crear contenido',
    pagina: {
      titular: 'Contenido que se graba, se produce y se publica.',
      entrada: 'Grabación y producción de contenido mensual para tu marca, por pago único o con mensualidad.',
      seoTitulo: 'Producción de contenido para redes en Ibagué · PubliFuturo',
      seoDescripcion: 'Grabación y producción de contenido mensual para las redes de tu marca en Ibagué, por pago único o mensualidad. Desde $300.000.',
      modalidad: 'Pago único o mensualidad.', imagen: ai05,
      para: 'Tu negocio necesita contenido de calidad constante y no tiene equipo de producción.',
      incluyeTitulo: 'Lo que hacemos por tu contenido.',
      incluye: [
        { icono: 'camara', titulo: 'Grabación de contenido', texto: 'Sesiones de grabación profesional para tu marca.' },
        { icono: 'video', titulo: 'Producción mensual', texto: 'Videos editados y listos cada mes.' },
        { icono: 'calendario', titulo: 'Pago único o mensualidad', texto: 'Lo tomas una vez o lo dejas andando cada mes.' },
      ],
      nota: 'No hacemos gestión mensual de redes, salvo como servicio personalizado dentro de un PECI: el plan integral de comunicación interna de la organización.',
      flujo: { titulo: 'Un mes de contenido, ordenado.', texto: 'Planeamos antes de encender la cámara.', imagen: ai06, pasos: ['Planeamos el contenido del mes.', 'Grabamos en una o varias sesiones.', 'Editamos y producimos cada pieza.', 'Te entregamos todo listo para publicar.'] },
      relacionados: ['editor-video', 'campanas', 'inteligencia-artificial'],
      preguntas: [
        { p: '¿Ustedes publican en mis redes?', r: 'Te entregamos cada pieza lista para publicar. La gestión mensual la hacemos solo como servicio personalizado, dentro de un plan integral de comunicación interna de la organización (PECI).' },
        { p: '¿Es obligatorio contratar por meses?', r: 'No. Puedes tomarlo por pago único o con mensualidad.' },
        { p: '¿Cuánto cuesta?', r: 'Desde $300.000. El valor final depende de las sesiones y las piezas que necesites.' },
      ],
    },
  },
  {
    slug: 'campanas', nombre: 'Campañas publicitarias', corto: 'Campañas', frase: 'Anuncios que llegan a quien sí te compra.', desde: 200000, unidad: '', icono: 'campanas', necesidad: 'Conseguir clientes',
    pagina: {
      titular: 'Anuncios que llegan a quien sí te compra.',
      entrada: 'Estrategia, montaje y optimización de campañas en las plataformas donde están tus clientes.',
      seoTitulo: 'Publicidad digital en Ibagué: Meta, Google y TikTok Ads',
      seoDescripcion: 'Agencia de publicidad digital en Ibagué: asesoría, montaje y optimización de campañas en Meta Ads, Google Ads y TikTok Ads, más SEO. Desde $200.000.',
      modalidad: 'Asesoría o mensualidad.', imagen: ai08, etiquetas: ['Meta Ads', 'TikTok Ads', 'Google Ads', 'SEM', 'SEO', 'GEO', 'Orgánicas'],
      para: 'Quieres vender más con pauta digital y dejar de perder plata en anuncios mal montados.',
      incluyeTitulo: 'Dos maneras de trabajar contigo.',
      incluye: [
        { icono: 'idea', titulo: 'Asesoría', texto: 'Estrategia, segmentación y presupuesto para que tu inversión rinda.' },
        { icono: 'montaje', titulo: 'Montaje y mantenimiento', texto: 'Mensualidad por montar, optimizar y mantener tus campañas.' },
      ],
      flujo: { titulo: 'De la idea al resultado.', texto: 'Cada campaña empieza por saber a quién le hablas y cuánto puedes invertir.', imagen: ai07, pasos: ['Definimos objetivo, público y presupuesto.', 'Montamos las campañas en cada plataforma.', 'Optimizamos cada semana.', 'Te mostramos resultados claros.'] },
      relacionados: ['desarrollo-web', 'redes-sociales', 'campanas-masivas'],
      preguntas: [
        { p: '¿En qué plataformas pautan?', r: 'Meta Ads (Facebook e Instagram), TikTok Ads y Google Ads. También trabajamos posicionamiento: SEO, GEO y contenido orgánico.' },
        { p: '¿Me enseñan a hacerlo yo mismo?', r: 'Sí. Puedes tomar la asesoría, o el curso de campañas publicitarias si quieres aprender a montarlas.' },
        { p: '¿Cada cuánto revisan las campañas?', r: 'Las optimizamos cada semana y te mostramos los resultados.' },
        { p: '¿Cuánto cuesta?', r: 'Desde $200.000. El valor final se ajusta al alcance de tu negocio.' },
      ],
    },
  },
  {
    slug: 'inteligencia-artificial', nombre: 'Inteligencia artificial', corto: 'IA', frase: 'Contenido profesional creado con IA.', desde: 300000, unidad: '', icono: 'ia', necesidad: 'Crear contenido',
    pagina: {
      titular: 'Contenido de nivel profesional, creado con IA.',
      entrada: 'Videos, gráficos e imágenes consistentes con tu marca, y asesoría para usar la IA en tu negocio.',
      seoTitulo: 'Contenido con inteligencia artificial para marcas · PubliFuturo',
      seoDescripcion: 'Videos, motion graphics e imágenes creados con inteligencia artificial y consistentes con tu marca, más asesoría aplicada a tu negocio. Desde $300.000.',
      modalidad: 'Según alcance.', imagen: ai09,
      para: 'Tu marca quiere producir más contenido sin subir costos.',
      incluyeTitulo: 'Lo que creamos con IA.',
      incluye: [
        { icono: 'video', titulo: 'Videos profesionales con IA', texto: 'Producción cinematográfica con Higgsfield.' },
        { icono: 'ia', titulo: 'Edición de videos con IA', texto: 'Motion graphics con Claude Code y After Effects.' },
        { icono: 'imagen', titulo: 'Imágenes con JSON', texto: 'Generación gráfica profesional y consistente con tu marca.' },
        { icono: 'idea', titulo: 'Asesoría aplicada', texto: 'IA en tus procesos de contenido y ventas.' },
      ],
      flujo: { titulo: 'Gráficos en movimiento, con tu marca.', texto: 'La herramienta cambia; el proceso es el mismo de siempre.', imagen: ai11, pasos: ['Nos cuentas qué necesitas por WhatsApp.', 'Te enviamos una propuesta con alcance y precio.', 'Producimos cuando apruebas el anticipo.', 'Entregamos y acompañamos el resultado.'] },
      relacionados: ['automatizacion', 'editor-video', 'cursos'],
      preguntas: [
        { p: '¿Las imágenes se ven como mi marca?', r: 'Sí. Trabajamos con instrucciones estructuradas (JSON) para que las piezas salgan consistentes con tus colores y tu estilo.' },
        { p: '¿Pueden enseñarle a mi equipo?', r: 'Sí. Está la asesoría aplicada a tus procesos y el curso de inteligencia artificial, presencial o virtual.' },
        { p: '¿También automatizan respuestas y seguimiento?', r: 'Sí, en el servicio de Automatización y chat, desde $800.000.' },
      ],
    },
  },
  {
    slug: 'automatizacion', nombre: 'Automatización y chat', corto: 'Automatización', frase: 'Tu negocio responde y hace seguimiento solo.', desde: 800000, unidad: '', icono: 'automatizar', necesidad: 'Vender en línea',
    pagina: {
      titular: 'Tu negocio responde, gestiona y hace seguimiento solo.',
      entrada: 'Chat con respuesta automática y procesos que avanzan sin que alguien los empuje.',
      seoTitulo: 'Chatbot y automatización de WhatsApp para empresas · PubliFuturo',
      seoDescripcion: 'Chat con respuesta automática las 24 horas y automatización de respuesta, gestión y seguimiento para tu empresa. Desde $800.000.',
      modalidad: 'Según alcance.', imagen: ai13,
      para: 'Tu negocio necesita atender y hacer seguimiento sin parar.',
      incluyeTitulo: 'Lo que dejamos trabajando.',
      incluye: [
        { icono: 'mensaje', titulo: 'Chat con respuesta automática', texto: 'Atiende a tus clientes las 24 horas.' },
        { icono: 'automatizar', titulo: 'Automatización de procesos', texto: 'Respuesta, gestión y seguimiento que avanzan solos.' },
        { icono: 'modulos', titulo: 'Herramientas conectadas', texto: 'Con n8n, Claude Code, la consola y API de Claude y plugins.' },
      ],
      flujo: { titulo: 'Un mensaje entra. El proceso sigue.', texto: 'Definimos contigo qué responde el sistema y qué procesos sigue por su cuenta.', imagen: ai12, pasos: ['Llega el mensaje de tu cliente.', 'El chat responde al instante.', 'El proceso registra y gestiona la solicitud.', 'El seguimiento sale sin que nadie lo recuerde.'] },
      relacionados: ['desarrollo-web', 'verificacion-pagos', 'campanas-masivas'],
      preguntas: [
        { p: '¿El chat responde a cualquier hora?', r: 'Sí. Está pensado para atender a tus clientes las 24 horas.' },
        { p: '¿Qué se puede automatizar?', r: 'Procesos de respuesta, gestión y seguimiento: avisos, cobros, recordatorios y registro de solicitudes. El alcance se define en la propuesta.' },
        { p: '¿Cuánto cuesta?', r: 'Desde $800.000, según el alcance.' },
      ],
    },
  },
  {
    slug: 'campanas-masivas', nombre: 'Campañas masivas', corto: 'Masivos', frase: 'Tu mensaje, a miles de personas.', desde: 2000000, unidad: '', icono: 'masivas', necesidad: 'Conseguir clientes',
    pagina: {
      titular: 'Tu mensaje, a miles de personas.',
      entrada: 'Publicidad masiva por correo, mensajes de texto, WhatsApp o llamadas con asistentes virtuales.',
      seoTitulo: 'Envío masivo de WhatsApp, SMS y correo en Colombia · PubliFuturo',
      seoDescripcion: 'Campañas masivas por WhatsApp, SMS, correo y llamadas con asistentes virtuales, con listas autorizadas y control de topes. Desde $2.000.000.',
      modalidad: 'Mensualidad más cobro por topes.',
      para: 'Tu empresa tiene una base de clientes grande y necesita avisar, cobrar o promocionar a escala.',
      incluyeTitulo: 'Canales y cuidado del envío.',
      incluye: [
        { icono: 'correo', titulo: 'Correo masivo', texto: 'Campañas por email con tu marca.' },
        { icono: 'mensaje', titulo: 'SMS y WhatsApp', texto: 'Mensajes a tus listas de clientes.' },
        { icono: 'llamada', titulo: 'Llamadas con asistentes virtuales', texto: 'Llamadas automáticas con voz natural.' },
        { icono: 'lista', titulo: 'Buenas prácticas de envío', texto: 'Listas con autorización, plantillas aprobadas y calentamiento de números.' },
        { icono: 'hora', titulo: 'Horarios y topes', texto: 'Envíos en horarios permitidos y con control de topes.' },
      ],
      flujo: { titulo: 'Enviar mucho, enviar bien.', texto: 'Una campaña masiva funciona cuando la lista está autorizada y el mensaje llega a buena hora.', imagen: masivas, celular: 'Módulo de campañas por WhatsApp del sistema, con datos de ejemplo', pasos: ['Organizamos tu lista con autorización.', 'Preparamos la plantilla aprobada.', 'Programamos el envío en horarios permitidos.', 'Medimos entregas y respuestas.'] },
      relacionados: ['campanas', 'automatizacion', 'sistema-contable'],
      preguntas: [
        { p: '¿Puedo usar una base de datos comprada?', r: 'No. Trabajamos con listas que tengan autorización de las personas para recibir tus mensajes.' },
        { p: '¿Por qué canales se envía?', r: 'Correo, mensajes de texto, WhatsApp y llamadas con asistentes virtuales.' },
        { p: '¿Cómo se cobra?', r: 'Con una mensualidad más un cobro por topes de envío. Desde $2.000.000.' },
      ],
    },
  },
  {
    slug: 'cursos', nombre: 'Asesorías y cursos', corto: 'Cursos', frase: 'Aprende a hacerlo tú mismo.', desde: 350000, unidad: '', icono: 'cursos', necesidad: 'Aprender',
    pagina: {
      titular: 'Aprende a hacerlo tú mismo.',
      entrada: 'Formación presencial y virtual, práctica y aplicada a tu negocio.',
      seoTitulo: 'Cursos de marketing digital e IA en Ibagué · PubliFuturo',
      seoDescripcion: 'Cursos y asesorías en marketing digital, inteligencia artificial, campañas publicitarias y automatización. Presencial en Ibagué o virtual. Desde $350.000.',
      modalidad: 'Presencial o virtual.', imagen: ai14,
      para: 'Eres emprendedor, equipo o empresa y quieres aprender con acompañamiento práctico.',
      incluyeTitulo: 'Lo que puedes aprender.',
      incluye: [
        { icono: 'campanas', titulo: 'Campañas publicitarias', texto: 'Pauta que sí vende.' },
        { icono: 'ia', titulo: 'Inteligencia artificial', texto: 'IA aplicada al día a día.' },
        { icono: 'redes', titulo: 'Marketing digital', texto: 'Estrategia, contenido y redes.' },
        { icono: 'web', titulo: 'Aplicativos web', texto: 'Tu propia página o sistema.' },
        { icono: 'automatizar', titulo: 'Automatizaciones', texto: 'Procesos que trabajan solos.' },
        { icono: 'empresa', titulo: 'Digitalización empresarial', texto: 'Optimización de procesos de la empresa.' },
      ],
      relacionados: ['campanas', 'inteligencia-artificial', 'automatizacion'],
      preguntas: [
        { p: '¿Los cursos son presenciales o virtuales?', r: 'Hay formación en las dos modalidades, práctica y aplicada a tu negocio.' },
        { p: '¿Sirve para mi equipo de trabajo?', r: 'Sí. La formación se aplica a tu negocio, para emprendedores, equipos y empresas.' },
        { p: '¿Cuáles son las próximas fechas?', r: 'Escríbenos por WhatsApp con el tema que te interesa y te contamos fechas, duración y valor.' },
      ],
    },
  },
];

export const enlace = (s: Servicio) => s.ruta ?? `/servicios/${s.slug}/`;
export const PASOS = [
  { titulo: 'Nos cuentas', texto: 'Nos dices qué necesitas por WhatsApp.' },
  { titulo: 'Te proponemos', texto: 'Recibes una propuesta con alcance y precio.' },
  { titulo: 'Arrancamos', texto: 'Empezamos cuando apruebas el anticipo.' },
  { titulo: 'Te acompañamos', texto: 'Entregamos y seguimos contigo en el resultado.' },
];
