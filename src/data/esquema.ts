// Datos estructurados que se repiten entre páginas.
import { SITIO } from './sitio';
import type { Pregunta } from './servicios';
export const migas = (...r: [string, string][]) => ({ '@type': 'BreadcrumbList', itemListElement: [['Inicio', '/'] as [string, string], ...r].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITIO.url + u })) });
export const faq = (l: Pregunta[]) => ({ '@type': 'FAQPage', mainEntity: l.map((q) => ({ '@type': 'Question', name: q.p, acceptedAnswer: { '@type': 'Answer', text: q.r } })) });
export const oferta = (name: string, description: string, url: string, desde: number, mensual: boolean, incluye: { titulo: string; texto: string }[] = [], slug = '') => ({
  '@type': 'Service', name, description, url, serviceType: name, provider: { '@id': SITIO.url + '/#organizacion' }, areaServed: [{ '@type': 'City', name: 'Ibagué' }, { '@type': 'Country', name: 'Colombia' }], ...(slug && { image: `${SITIO.url}/og/${slug}.jpg` }), termsOfService: SITIO.url + '/legal/terminos/',
  ...(incluye.length && { hasOfferCatalog: { '@type': 'OfferCatalog', name: `Qué incluye: ${name}`, itemListElement: incluye.map((x) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: x.titulo, description: x.texto } })) } }),
  offers: { '@type': 'Offer', url, priceCurrency: 'COP', priceSpecification: { '@type': 'UnitPriceSpecification', minPrice: desde, priceCurrency: 'COP', ...(mensual ? { unitCode: 'MON' } : {}) } },
});
