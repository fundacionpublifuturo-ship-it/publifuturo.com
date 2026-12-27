import type { NombreIcono } from './iconos';
// Datos de contacto y mensajes de WhatsApp: se cambian solo aquí.
export const SITIO = {
  nombre: 'PubliFuturo',
  titular: '', // nombre completo de la matrícula mercantil: al escribirlo aparece en los textos legales y en el pie
  nit: '1104942239-3',
  url: 'https://www.publifuturo.com',
  telefono: '317 586 7861',
  whatsapp: '573175867861',
  correo: 'contacto@publifuturo.com',
  direccion: 'Cra. 6 #18-49',
  ciudad: 'Ibagué, Tolima',
  horario: ['Lunes a viernes, 8:00\u00a0a.\u00a0m. a 6:00\u00a0p.\u00a0m.', 'Sábados, 9:00\u00a0a.\u00a0m. a 1:00\u00a0p.\u00a0m.'],
};

export const REDES = [
  { id: 'instagram', nombre: 'Instagram', url: 'https://www.instagram.com/davferur/' },
  { id: 'facebook', nombre: 'Facebook', url: 'https://www.facebook.com/share/1925wqeTo2/' },
  { id: 'tiktok', nombre: 'TikTok', url: 'https://www.tiktok.com/@publifuturo' },
  { id: 'youtube', nombre: 'YouTube', url: 'https://www.youtube.com/@publifuturo' },
] as const;

export const wa = (mensaje: string) => `https://wa.me/${SITIO.whatsapp}?text=${encodeURIComponent(mensaje)}`;
export const MENSAJE = {
  general: '¡Hola *PubliFuturo*! 👋\n\nEstoy navegando en su página web y quiero *más información*. 🙌',
  sistema: '¡Hola *PubliFuturo*! 👋\n\nVi la sección del *sistema administrativo y contable* y quiero una *demo personalizada* para mi empresa. 🙌\n\n🏢 Mi negocio es: ',
  servicio: (s: string) => `¡Hola *PubliFuturo*! 💡\n\nQuiero cotizar el servicio de *${s}*.\n\n¿Me cuentan *qué incluye* y el *valor*? 💰`,
};
export const cop = (n: number) => '$' + n.toLocaleString('es-CO');

export const MISION = 'Impulsar el desarrollo de personas, emprendedores y comunidades a través de la educación, la tecnología y la innovación, para generar oportunidades reales y un futuro con más equidad en Colombia.';
export const VISION = 'Ser una fundación referente en Colombia por su impacto en la educación, la innovación y el emprendimiento, reconocida por generar oportunidades que mejoren la calidad de vida de las personas y contribuyan al desarrollo sostenible de nuestras comunidades.';
export const PILARES: { i: NombreIcono; t: string }[] = [
  { i: 'libro', t: 'Comunidades más preparadas' }, { i: 'crece', t: 'Emprendedores más fuertes' },
  { i: 'alianza', t: 'Jóvenes con más oportunidades' }, { i: 'brote', t: 'Un futuro más sustentable' },
];
