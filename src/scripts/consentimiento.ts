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
document.querySelector('[data-consentir]')?.addEventListener('click', () => { caja.hidden = false; caja.focus(); });
if (leer() === 'si') cargar(); else if (!leer()) caja.hidden = false;
