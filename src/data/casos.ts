// Capturas autorizadas por Dirección el 27 de diciembre de 2026, con los datos personales cubiertos.
import amarme from '../assets/img/caso-amarme.webp';
import helados from '../assets/img/caso-helados.webp';
import gpmotors from '../assets/img/caso-gpmotors.webp';
import electrofuturo from '../assets/img/caso-electrofuturo.webp';
import revitolima from '../assets/img/caso-revitolima.webp';
import panel from '../assets/img/caso-revitolima-panel.webp';
import gem from '../assets/img/caso-gem.webp';
type Caso = { t: string; x: string; e: string; c: string; img: ImageMetadata };
export const CASOS_WEB: Caso[] = [
  { t: 'Amarme Accesorios', x: 'Tienda de accesorios con ofertas, favoritos y carrito.', e: '💍', c: '#D97706', img: amarme },
  { t: 'Helados de Palito', x: 'Menú digital con carrito y tarjeta de sellos.', e: '🍦', c: '#EC4899', img: helados },
  { t: 'CDA Revitolima', x: 'Web para agendar la revisión técnico-mecánica.', e: '🚗', c: '#22C55E', img: revitolima },
  { t: 'GPMOTORS', x: 'Galería de vehículos con ficha y precio.', e: '🏎️', c: '#EF4444', img: gpmotors },
  { t: 'ElectroFuturo', x: 'Catálogo de tecnología con buscador y categorías.', e: '🎧', c: '#06B6D4', img: electrofuturo },
];
export const CASOS_SISTEMA: Caso[] = [
  { t: 'GEM', x: 'Cartera, cobros, promesas de pago y gestión comercial.', e: '💼', c: '#F59E0B', img: gem },
  { t: 'CDA Revitolima', x: 'Agenda, clientes, vehículos, vencimientos y cartera.', e: '🚗', c: '#22C55E', img: panel },
];
