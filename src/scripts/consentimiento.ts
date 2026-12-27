import { ADS, GA4, PIXEL } from '../data/medicion';
const K = 'pf_medicion', caja = document.querySelector<HTMLElement>('[data-cons]')!;
const leer = () => { try { return localStorage.getItem(K); } catch { return null; } };
const w = window as any;
const script = (src: string) => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); };
function cargar() {
  if (GA4 || ADS) {
    w.dataLayer = w.dataLayer || []; w.gtag = function () { w.dataLayer.push(arguments); };
    w.gtag('js', new Date()); [GA4, ADS].filter(Boolean).forEach((id) => w.gtag('config', id));
    script('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA4 || ADS));
  }
  if (PIXEL) {
    const f: any = (w.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); });
    w._fbq = f; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
    script('https://connect.facebook.net/en_US/fbevents.js'); f('init', PIXEL); f('track', 'PageView');
  }
}
caja.addEventListener('click', (e) => {
  const v = (e.target as HTMLElement).closest('button')?.dataset.v; if (!v) return;
  const antes = leer();
  try { localStorage.setItem(K, v); } catch { /* sin almacenamiento, vale solo en esta página */ }
  caja.hidden = true;
  if (v === 'si' && antes !== 'si') cargar();
  if (v === 'no' && antes === 'si') location.reload(); // recargar es la única forma de retirar lo ya cargado
});
document.querySelectorAll('[data-consentir]').forEach((b) => b.addEventListener('click', () => { caja.hidden = false; caja.focus(); }));
if (leer() === 'si') cargar(); else if (!leer()) caja.hidden = false;

// Conversiones. Solo se envían si la persona aceptó, y nunca llevan nombre, teléfono ni el texto del mensaje.
const NOMBRE = { whatsapp: ['generate_lead', 'Contact'], solicitud: ['generate_lead', 'Lead'], demo: ['abrir_demo', 'VerDemo'] } as const;
function convertir(que: keyof typeof NOMBRE) {
  if (leer() !== 'si') return; const [g, m] = NOMBRE[que], d = { medio: que, pagina: location.pathname };
  w.gtag?.('event', g, d); w.fbq?.(que === 'demo' ? 'trackCustom' : 'track', m, d);
}
document.addEventListener('click', (e) => { const h = (e.target as Element).closest('a')?.getAttribute('href') || ''; if (h.startsWith('https://wa.me/')) convertir('whatsapp'); else if (/^\/demo(\.html)?$/.test(h)) convertir('demo'); });
document.addEventListener('pf:solicitud', (e) => convertir((e as CustomEvent).detail));
