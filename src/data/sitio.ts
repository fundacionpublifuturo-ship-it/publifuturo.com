// Datos de contacto y mensajes de WhatsApp: se cambian solo aquí.
export const SITIO = {
  nombre: 'PubliFuturo',
  legal: 'Fundación PubliFuturo Colombia',
  url: 'https://www.publifuturo.com',
  telefono: '312 842 2225',
  whatsapp: '573128422225',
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
