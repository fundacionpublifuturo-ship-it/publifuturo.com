// Contenido a fondo de cada servicio: qué cambia, detalle con foto, cómo elegir y qué hace falta para empezar.
// Solo describe lo que PubliFuturo ofrece; nada de cifras, clientes ni resultados sin confirmar.
const M = import.meta.glob<{ default: ImageMetadata }>('../assets/img/*.webp', { eager: true });
const img = (n: string) => { const m = M[`../assets/img/${n}.webp`]; if (!m) throw new Error('Falta la imagen ' + n); return m.default; };
export type Bloque = { e: string; t: string; x: string; p: string[]; img: ImageMetadata; alt: string; marco?: 'cel' | 'pc'; video?: string };
export type Detalle = {
  hoy: [string, string, string][]; // emoji, lo que pasa hoy, lo que cambia
  bloques: Bloque[]; guia: { t: string; x: string; items: [string, string, string][] };
  pasos?: string[]; necesito: [string, string][];
};
const cel = (n: string) => ({ img: img(n), marco: 'cel' as const });
const pc = (n: string) => ({ img: img(n), marco: 'pc' as const });
const foto = (n: string, video?: string) => ({ img: img(n), video });

export const DETALLES: Record<string, Detalle> = {
  'desarrollo-web': {
    hoy: [['😩', 'Respondes «¿precio?» todo el día.', 'Tu catálogo muestra foto, precio y opciones.'], ['📒', 'Los pedidos se pierden entre chats y cuadernos.', 'Cada pedido llega completo a tu WhatsApp.'], ['🙈', 'Solo te conoce quien pasa por el local.', 'Te encuentran en internet, con tu marca y tu dominio.']],
    bloques: [
      { e: '🌐', t: 'Página web con tu marca', x: 'Para que te conozcan, confíen y te escriban. Ordenamos lo que haces de forma que un cliente lo entienda en segundos.', p: ['Dominio propio', 'Se ve bien en computador, tablet y celular', 'Botón directo a tu WhatsApp', 'Tus colores, tu logo y tus fotos'], ...foto('ai-10', 'desarrollamos'), alt: 'Llaves de código conectadas con una pantalla donde aparece el astronauta de PubliFuturo' },
      { e: '🛍️', t: 'Tienda o catálogo virtual', x: 'Tu cliente mira, escoge y arma el carrito solo. Tú recibes el pedido listo para confirmar.', p: ['Catálogo interactivo con foto y precio', 'Carrito de compras', 'Resumen automático a WhatsApp', 'Se puede conectar con tu inventario'], ...cel('caso-electronics-bga'), alt: 'Tienda web de Electronics BGA, hecha por PubliFuturo, en un celular' },
      { e: '🧩', t: 'Sistema hecho a tu medida', x: 'Cuando el negocio ya vende y necesita orden, construimos los módulos que tu operación usa, nada más.', p: ['Ventas, caja, inventario y cartera', 'Clientes, pipeline comercial y recordatorios', 'Avisos y cobros que salen solos', 'Documentos con tu logo'], ...pc('sys-d-dashboard'), alt: 'Tablero del sistema administrativo con datos de ejemplo' },
    ],
    guia: { t: '¿Cuál te conviene?', x: 'Depende de lo que más te cueste hoy.', items: [['🌐', 'Página web', 'Ofreces un servicio y quieres que te conozcan y te escriban.'], ['🛍️', 'Tienda o catálogo', 'Vendes productos y quieres recibir pedidos completos.'], ['🧩', 'Sistema', 'Ya vendes y necesitas controlar caja, inventario y cartera.'], ['🔗', 'Todo conectado', 'Vendes en línea y en el local, con una sola información.']] },
    necesito: [['🎨', 'Logo y colores de tu marca'], ['📸', 'Fotos y precios de lo que vendes'], ['📝', 'Lo que quieres contar de tu negocio'], ['🌐', 'Tu dominio, si ya lo tienes']],
  },
  'sistema-contable': {
    hoy: [['📒', 'Llevas las cuentas en cuadernos o en Excel.', 'Ventas, caja e inventario en un solo lugar.'], ['🤷', 'No sabes quién te debe ni cuánto.', 'Un semáforo te muestra cada cobro pendiente.'], ['😰', 'El cierre de caja es una adivinanza.', 'Cuentas billetes y monedas, y ves la diferencia.']],
    bloques: [
      { e: '🛒', t: 'Vende rápido en el mostrador', x: 'La venta va guiada por teclado: cédula, producto, cantidad y cobro con Enter. Tu equipo la aprende en la práctica.', p: ['Tabla tipo remisión con foto', 'Tres listas de precios', 'IVA por producto', 'Pagos mixtos'], ...cel('sys-m-pos'), alt: 'Punto de venta en el celular, con datos de ejemplo' },
      { e: '📦', t: 'Sabe qué tienes y qué se acaba', x: 'Cada venta y cada compra mueve el inventario. Ves existencias, mínimos y el historial de cada producto.', p: ['Alertas de mínimos', 'Costo promedio ponderado', 'Conteo físico', 'Kárdex de cada movimiento'], ...cel('sys-m-inventario'), alt: 'Inventario en el celular, con datos de ejemplo' },
      { e: '🚦', t: 'Cobra a tiempo', x: 'Fiados, créditos, separados y órdenes con saldo en un solo semáforo, con el mensaje de cobro listo para WhatsApp.', p: ['Cupos y abonos por cliente', 'Vencidos, por vencer y al día', 'Cobro por WhatsApp', 'Saldos siempre visibles'], ...cel('sys-m-cobros'), alt: 'Cobros pendientes en el celular, con datos de ejemplo' },
      { e: '💵', t: 'Cierra la caja con cuentas claras', x: 'Apertura y cierre con conteo de billetes y monedas, informes X y Z y un semáforo que muestra si algo no cuadra.', p: ['Conteo por denominación', 'Informes X y Z', 'Semáforo de diferencias', 'Reportes en PDF, Excel y Word'], ...cel('sys-m-caja'), alt: 'Cierre de caja en el celular, con datos de ejemplo' },
      { e: '📒', t: 'Cuentas por cobrar sin perseguir papeles', x: 'Cada deudor aparece con sus obligaciones, los días de mora y el saldo. Desde ahí mismo le escribes.', p: ['Edad de la cartera', 'Filtro de morosos', 'Botón de cobro', 'Exporta a PDF, Excel y Word'], ...pc('sys-d-cartera'), alt: 'Cuentas por cobrar en el computador, con datos de ejemplo' },
      { e: '🔧', t: 'Servicio técnico paso a paso', x: 'Las órdenes avanzan por un tablero: recibida, asignada, en proceso, lista y entregada.', p: ['Tablero por estados', 'Anticipos y saldos', 'Aviso al cliente', 'Garantías'], ...pc('sys-d-servicios'), alt: 'Tablero de órdenes de servicio, con datos de ejemplo' },
      { e: '🚚', t: 'Compras y proveedores', x: 'Registras la factura de compra y el sistema suma el inventario, actualiza costos y te recuerda lo que debes.', p: ['Contado o crédito', 'Cuentas por pagar', 'Costos actualizados', 'Historial por proveedor'], ...pc('sys-d-compras'), alt: 'Compras y proveedores, con datos de ejemplo' },
      { e: '📑', t: 'Estados financieros claros', x: 'Ingresos, costos, gastos y utilidad del periodo que escojas, con la utilidad de cada sección.', p: ['Estado de resultados', 'Utilidad por sección', 'IVA del periodo', 'PDF, Excel y Word'], ...pc('sys-d-finanzas'), alt: 'Estados financieros, con datos de ejemplo' },
    ],
    guia: { t: '¿Para qué negocios sirve?', x: 'Los módulos se activan según lo que haces.', items: [['📱', 'Tecnología y accesorios', 'Venta al detal y por mayor, garantías y servicio técnico.'], ['🔩', 'Ferreterías', 'Muchas referencias, listas de precios y ventas a crédito.'], ['🛒', 'Negocios de consumo', 'Venta rápida, mínimos de inventario y cierre diario.'], ['🚚', 'Mayoristas', 'Cupos, cartera y compras a proveedores.']] },
    necesito: [['🎨', 'Logo y colores'], ['📦', 'Lista de productos y precios'], ['👥', 'Clientes y proveedores'], ['🔐', 'Quién usa el sistema y qué puede ver']],
  },
  'verificacion-pagos': {
    hoy: [['📸', 'Te muestran un pantallazo y toca creer.', 'El sistema valida el pago antes de entregar.'], ['📞', 'La caja llama a gerencia para confirmar.', 'Suena el aviso en alta voz y la fila avanza.'], ['🧮', 'Al final del día no cuadran las transferencias.', 'Todo queda en el reporte del día y del mes.']],
    bloques: [
      { e: '🔊', t: 'La caja se entera en alta voz', x: 'Cada vez que entra un pago, suena el aviso. Quien atiende no tiene que mirar otro celular ni interrumpir la venta.', p: ['Validación automática', 'Aviso sonoro en caja', 'Sin depender de un pantallazo', 'Tu equipo sigue atendiendo'], ...foto('ai-01', 'pagos'), alt: 'Robot de PubliFuturo junto a un parlante que anuncia un pago recibido' },
      { e: '📲', t: 'Gerencia lo sabe al instante', x: 'Cada consignación le llega por WhatsApp a quien tú decidas, aunque no esté en el local.', p: ['Un mensaje por cada pago', 'Control a distancia', 'Seguimiento de facturas', 'Se puede unir al sistema administrativo'], ...foto('ai-02'), alt: 'Celular con la notificación de un pago confirmado' },
      { e: '📊', t: 'Y todo queda registrado', x: 'Los pagos del día y del mes quedan ordenados, junto con los estados financieros.', p: ['Pagos del día', 'Pagos del mes', 'Estados financieros', 'Facturación electrónica si aplica y se requiere'], ...cel('sys-m-reportes'), alt: 'Reportes en el celular, con datos de ejemplo' },
    ],
    guia: { t: '¿Dónde ayuda más?', x: 'En cualquier negocio que reciba transferencias mientras atiende.', items: [['🏪', 'Mostrador con fila', 'Confirmas sin detener la atención.'], ['🍔', 'Restaurantes', 'La mesa paga y la caja lo escucha.'], ['🛵', 'Domicilios', 'Despachas cuando el pago ya está validado.'], ['🏢', 'Dueños que no están en el local', 'Ves cada consignación desde donde estés.']] },
    pasos: ['💸', '✅', '🔊', '📊'],
    necesito: [['🏦', 'Por dónde recibes hoy tus transferencias'], ['📍', 'Cuántas cajas o puntos tienes'], ['📲', 'Quién debe recibir los avisos']],
  },
  'editor-video': {
    hoy: [['⏳', 'Grabas mucho y editas poco.', 'El editor trabaja varios videos al mismo tiempo.'], ['🔇', 'Tus videos salen sin texto y nadie los entiende en silencio.', 'Subtítulos animados que siguen la voz.'], ['🎲', 'Cada video se ve distinto.', 'Un mismo estilo, con los colores de tu marca.']],
    bloques: [
      { e: '✂️', t: 'Del video en bruto al video listo', x: 'El editor trabaja de principio a fin: corta, subtitula, anima y le pone sonido.', p: ['Cortes y transiciones', 'Subtítulos animados', 'Motion graphics', 'Efectos de sonido'], ...foto('ai-11'), alt: 'Robot de PubliFuturo animando figuras sobre una línea de tiempo' },
      { e: '⚡', t: 'Varios videos a la vez', x: 'Subes la grabación de la semana y no esperas a que termine uno para empezar el siguiente.', p: ['Trabajo en simultáneo', 'Revisas cada video', 'Pides ajustes', 'Descargas y publicas'], ...foto('ai-04'), alt: 'Varios videos editándose al mismo tiempo' },
      { e: '🖼️', t: 'También las portadas', x: 'La portada decide si alguien toca el video. Te entregamos imágenes listas para redes y YouTube.', p: ['Portadas para redes', 'Portadas para YouTube', 'Con tu marca', 'Con el mismo estilo del video'], ...foto('ai-06'), alt: 'Celular con una cuadrícula de portadas para redes' },
    ],
    guia: { t: 'Para qué tipo de videos', x: 'Funciona mejor cuando grabas seguido y con una idea clara.', items: [['🎙️', 'Hablando a cámara', 'Consejos, opiniones y explicaciones.'], ['📦', 'Producto', 'Mostrar cómo es, cómo se usa y qué trae.'], ['🎓', 'Clases y cursos', 'Lecciones con texto en pantalla.'], ['🎧', 'Pódcast y entrevistas', 'Fragmentos cortos de una grabación larga.']] },
    pasos: ['⬆️', '✂️', '👀', '⬇️'],
    necesito: [['🎥', 'Tus videos en bruto'], ['🎨', 'Logo, colores y fuentes'], ['⭐', 'Un ejemplo de video que te guste'], ['📱', 'Dónde los vas a publicar']],
  },
  'redes-sociales': {
    hoy: [['😶', 'Publicas cuando te acuerdas.', 'Tienes contenido listo para todo el mes.'], ['🤳', 'Grabas con afán y no te gusta cómo queda.', 'Sesiones de grabación con producción.'], ['💭', 'No sabes qué decir.', 'Planeamos los temas antes de encender la cámara.']],
    bloques: [
      { e: '🎥', t: 'Grabamos contigo', x: 'Vamos con un plan: qué se graba, quién habla y qué debe quedar claro en cada pieza.', p: ['Sesión de grabación profesional', 'Temas planeados antes de grabar', 'Tomas de producto y del negocio', 'Una o varias sesiones, según tu plan'], ...foto('ai-09'), alt: 'Claqueta frente a tres escenas de una misma grabación' },
      { e: '🎬', t: 'Producimos cada pieza', x: 'Editamos, subtitulamos y dejamos cada video con tu marca, listo para publicar.', p: ['Videos editados cada mes', 'Formato vertical para redes', 'Portadas', 'Entrega ordenada'], ...foto('ai-04', 'producimos'), alt: 'Robot de PubliFuturo editando un video en su línea de tiempo' },
      { e: '🗓️', t: 'Una vez o todos los meses', x: 'Puedes tomarlo para un lanzamiento o dejarlo andando con mensualidad.', p: ['Pago único', 'Mensualidad', 'Contenido planeado por mes', 'Tú decides cuándo publicar'], ...foto('ai-06'), alt: 'Celular con contenido para redes sociales' },
    ],
    guia: { t: 'Ideas de contenido que sirven', x: 'Una mezcla sencilla para no repetir siempre lo mismo.', items: [['🧠', 'Enseña', 'Resuelve una duda que tus clientes siempre preguntan.'], ['👀', 'Muestra', 'Tu producto, tu proceso y cómo trabajas.'], ['🙋', 'Presenta', 'Las personas que están detrás del negocio.'], ['🛍️', 'Vende', 'Una oferta clara y cómo pedirla.']] },
    pasos: ['🗓️', '🎥', '🎬', '📦'],
    necesito: [['📍', 'Un lugar para grabar'], ['🙋', 'Quién sale en cámara'], ['🎨', 'Logo y colores'], ['💡', 'Los temas o productos importantes del mes']],
  },
  campanas: {
    hoy: [['💸', 'Le das «promocionar» y no sabes qué pasó.', 'Cada campaña tiene objetivo, público y presupuesto.'], ['🎣', 'Te escriben muchos y compran pocos.', 'Segmentamos para llegar a quien sí te compra.'], ['🙉', 'Nadie te explica los números.', 'Te mostramos resultados claros.']],
    bloques: [
      { e: '🎯', t: 'Primero, a quién le hablas', x: 'Antes de gastar definimos qué vendes, quién lo compra y cuánto puedes invertir.', p: ['Objetivo de la campaña', 'Segmentación', 'Presupuesto', 'Mensaje y oferta'], ...foto('ai-07'), alt: 'Astronauta de PubliFuturo pasando contactos por un embudo' },
      { e: '🛠️', t: 'Montaje y optimización', x: 'Montamos los anuncios en cada plataforma y los revisamos cada semana para que tu inversión rinda.', p: ['Meta Ads, Google Ads y TikTok Ads', 'Revisión semanal', 'Ajustes de público y anuncio', 'Resultados explicados'], ...foto('ai-06'), alt: 'Celular con piezas publicitarias para redes' },
      { e: '🔎', t: 'Que también te encuentren sin pagar', x: 'Trabajamos el posicionamiento de tu web en Google y en las respuestas de la inteligencia artificial.', p: ['SEO: aparecer en Google', 'GEO: aparecer en respuestas de IA', 'Contenido orgánico', 'Páginas pensadas para convertir'], ...foto('ai-10', 'desarrollamos'), alt: 'Código que da vida a una página con el astronauta de PubliFuturo' },
    ],
    guia: { t: '¿Qué plataforma te conviene?', x: 'No todas sirven para lo mismo.', items: [['🔎', 'Google Ads', 'La persona ya está buscando lo que vendes.'], ['📸', 'Meta Ads', 'Facebook e Instagram: mostrar, enamorar y llevar a WhatsApp.'], ['🎵', 'TikTok Ads', 'Videos cortos para darte a conocer.'], ['🌱', 'SEO y GEO', 'Toma más tiempo, pero no pagas por cada clic.']] },
    pasos: ['🎯', '🛠️', '📈', '📊'],
    necesito: [['💰', 'Cuánto puedes invertir en pauta'], ['🛍️', 'Qué quieres vender primero'], ['📸', 'Fotos o videos del producto'], ['🔑', 'Acceso a tus cuentas de anuncios']],
  },
  'inteligencia-artificial': {
    hoy: [['💰', 'Producir contenido te sale costoso.', 'Creas más piezas sin montar una producción cada vez.'], ['🎭', 'Lo que genera la IA no parece de tu marca.', 'Instrucciones estructuradas para mantener tu estilo.'], ['🌀', 'Hay tantas herramientas que no sabes cuál usar.', 'Te asesoramos con las que sí te sirven.']],
    bloques: [
      { e: '🎬', t: 'Videos con IA', x: 'Producción cinematográfica con Higgsfield: escenas que serían difíciles o costosas de grabar.', p: ['Videos profesionales', 'Escenas a la medida', 'Con tu producto o tu mascota', 'Listos para redes y anuncios'], ...foto('ai-04'), alt: 'Cinco pantallas con videos distintos del mismo presentador' },
      { e: '✨', t: 'Gráficos en movimiento', x: 'Motion graphics con Claude Code y After Effects para explicar, vender o darle vida a tu marca.', p: ['Animaciones de marca', 'Datos y procesos explicados', 'Títulos y textos animados', 'Edición de videos con IA'], ...foto('ai-11'), alt: 'Robot de PubliFuturo animando figuras en una línea de tiempo' },
      { e: '🖼️', t: 'Imágenes consistentes', x: 'Trabajamos con instrucciones en JSON: el mismo personaje, los mismos colores y el mismo estilo en cada pieza.', p: ['Generación gráfica profesional', 'Colores de tu marca', 'Personajes que no cambian', 'Series completas de piezas'], ...foto('ai-10'), alt: 'Llaves de código que se convierten en la imagen del astronauta de PubliFuturo' },
    ],
    guia: { t: '¿Para qué la usan los negocios?', x: 'Cuatro puntos de partida prácticos.', items: [['📣', 'Publicidad', 'Probar varias ideas de anuncio antes de invertir más.'], ['🛍️', 'Producto', 'Mostrarlo en ambientes y escenas distintas.'], ['🧸', 'Mascota de marca', 'Un personaje propio que aparece en todo.'], ['🧠', 'Tu equipo', 'IA en los procesos de contenido y ventas.']] },
    pasos: ['💬', '📝', '🤖', '🚀'],
    necesito: [['🎨', 'Logo, colores y estilo'], ['📸', 'Fotos de tu producto'], ['🎯', 'Para qué vas a usar las piezas'], ['⭐', 'Ejemplos de lo que te gusta']],
  },
  automatizacion: {
    hoy: [['🌙', 'Te escriben de noche y contestas al otro día.', 'El chat responde a cualquier hora.'], ['🔁', 'Respondes lo mismo veinte veces.', 'Las preguntas frecuentes se contestan solas.'], ['🧠', 'El seguimiento depende de tu memoria.', 'El recordatorio sale sin que nadie lo empuje.']],
    bloques: [
      { e: '💬', t: 'Un chat que atiende las 24 horas', x: 'Responde lo que tus clientes preguntan siempre y deja lista la conversación para tu equipo.', p: ['Respuesta automática', 'Horarios, precios y servicios', 'Recoge los datos de la solicitud', 'Tú defines qué responde'], ...cel('sys-m-campanas'), alt: 'Módulo de mensajes por WhatsApp en el celular, con datos de ejemplo' },
      { e: '⚡', t: 'Procesos que avanzan solos', x: 'Conectamos tus herramientas para que cada solicitud siga su camino sin copiar y pegar.', p: ['Registro de solicitudes', 'Avisos internos', 'Cobros y recordatorios', 'Seguimiento a clientes'], ...foto('ai-12', 'automatizamos'), alt: 'Robot de PubliFuturo conectando los pasos de un proceso automático' },
      { e: '🧰', t: 'Con herramientas probadas', x: 'Usamos n8n, Claude Code, la consola y API de Claude y plugins, según lo que tu negocio necesite.', p: ['n8n para conectar aplicaciones', 'API de Claude para entender y responder', 'Conexión con tu sistema', 'Alcance definido en la propuesta'], ...foto('ai-10'), alt: 'Código conectado con una pantalla de PubliFuturo' },
    ],
    guia: { t: '¿Qué conviene automatizar primero?', x: 'Empieza por lo que se repite todos los días.', items: [['❓', 'Preguntas frecuentes', 'Precio, horario, ubicación y formas de pago.'], ['📝', 'Registro', 'Que cada interesado quede anotado con sus datos.'], ['🔔', 'Recordatorios', 'Citas, pagos y vencimientos.'], ['🤝', 'Seguimiento', 'Volver a escribirle a quien preguntó y no compró.']] },
    pasos: ['📩', '🤖', '🗂️', '🔔'],
    necesito: [['❓', 'Las preguntas que más te hacen'], ['💬', 'Tu número de WhatsApp del negocio'], ['🧰', 'Las herramientas que ya usas'], ['👤', 'Quién atiende los casos especiales']],
  },
  'campanas-masivas': {
    hoy: [['🐌', 'Escribes cliente por cliente.', 'Un mensaje programado para toda tu lista.'], ['🚫', 'Te bloquean el número por enviar sin cuidado.', 'Números calentados y plantillas aprobadas.'], ['🤔', 'No sabes a quién le llegó.', 'Medimos entregas y respuestas.']],
    bloques: [
      { e: '📣', t: 'Cuatro canales, un solo mensaje', x: 'Escogemos el canal según a quién le hablas y qué tan urgente es.', p: ['WhatsApp', 'Mensajes de texto', 'Correo con tu marca', 'Llamadas con asistentes virtuales'], ...foto('ai-13'), alt: 'Robot de PubliFuturo junto a una conversación en el celular' },
      { e: '✅', t: 'Enviar bien, no solo enviar mucho', x: 'Una lista autorizada y un mensaje útil cuidan tu número y el nombre de tu empresa.', p: ['Listas con autorización', 'Plantillas aprobadas', 'Calentamiento de números', 'Horarios permitidos'], ...foto('ai-08'), alt: 'Astronauta de PubliFuturo dando en el centro de una diana' },
      { e: '📊', t: 'Con topes y resultados claros', x: 'Sabes cuánto se envía y cuánto cuesta. Al final revisamos entregas y respuestas.', p: ['Mensualidad más topes', 'Control de cantidad', 'Medición de entregas', 'Ajustes para el siguiente envío'], ...foto('ai-12', 'automatizamos'), alt: 'Proceso automático de envío y confirmación' },
    ],
    guia: { t: '¿Qué canal te conviene?', x: 'Cada uno sirve para un momento distinto.', items: [['💬', 'WhatsApp', 'Conversar, con imagen y botones.'], ['📩', 'SMS', 'Avisos cortos y urgentes, sin internet.'], ['📧', 'Correo', 'Información larga, promociones y documentos.'], ['📞', 'Llamadas', 'Recordar, confirmar o cobrar con voz natural.']] },
    pasos: ['📋', '📝', '🕘', '📊'],
    necesito: [['📋', 'Tu lista de clientes con autorización'], ['🎯', 'Qué quieres lograr con el envío'], ['✍️', 'El mensaje o la oferta'], ['📅', 'Fechas y horarios']],
  },
  cursos: {
    hoy: [['📺', 'Ves videos sueltos y no aplicas nada.', 'Practicas sobre tu propio negocio.'], ['🤯', 'La tecnología va más rápido que tú.', 'Aprendes paso a paso, con acompañamiento.'], ['💸', 'Dependes de otros para todo.', 'Tu equipo aprende a hacerlo.']],
    bloques: [
      { e: '🏫', t: 'Presencial, en Ibagué', x: 'Clases con práctica, para resolver las dudas en el momento y salir con algo hecho.', p: ['Ejercicios aplicados', 'Resolución de dudas', 'Para emprendedores, equipos y empresas', 'Cra. 6 #18-49, Ibagué'], ...foto('ai-14'), alt: 'Clase presencial de PubliFuturo frente a una pantalla' },
      { e: '💻', t: 'Virtual, desde donde estés', x: 'La misma formación práctica, sin desplazarte, desde cualquier ciudad de Colombia.', p: ['A distancia', 'Aplicado a tu negocio', 'Acompañamiento práctico', 'Para una persona o un equipo'], ...foto('ai-05'), alt: 'Grabación de una clase virtual de PubliFuturo' },
      { e: '🏢', t: 'Asesoría para tu empresa', x: 'Revisamos cómo trabaja tu equipo y armamos la formación alrededor de lo que necesita mejorar.', p: ['Digitalización empresarial', 'Optimización de procesos', 'Automatizaciones', 'Temas a la medida'], ...foto('ai-11'), alt: 'Robot de PubliFuturo explicando un proceso' },
    ],
    guia: { t: '¿Por dónde empiezo?', x: 'Según lo que quieras lograr.', items: [['📈', 'Quiero vender más', 'Campañas publicitarias y marketing digital.'], ['🤖', 'Quiero ahorrar tiempo', 'Inteligencia artificial y automatizaciones.'], ['💻', 'Quiero mi propia página', 'Aplicativos web.'], ['🏢', 'Quiero ordenar mi empresa', 'Digitalización empresarial.']] },
    necesito: [['🎯', 'El tema que te interesa'], ['👥', 'Cuántas personas son'], ['📍', 'Si lo prefieres presencial o virtual'], ['🗓️', 'Los horarios que te sirven']],
  },
};
