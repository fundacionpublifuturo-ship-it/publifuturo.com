// Cabecera, menús, aparición al hacer scroll y luz que sigue el cursor.
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const mov = document.documentElement.classList.contains('mov');

const top = $('[data-top]')!;
const alBajar = () => top.classList.toggle('is-fijo', scrollY > 20);
addEventListener('scroll', alBajar, { passive: true }); alBajar();

// Menú desplegable de servicios (clic y teclado; con mouse también al pasar)
const drop = $('[data-drop]')!, dBtn = $<HTMLButtonElement>('button', drop)!, dPan = $('.drop__p', drop)!;
const abrir = (v: boolean) => { dPan.hidden = !v; dBtn.setAttribute('aria-expanded', String(v)); };
dBtn.addEventListener('click', (e) => { if (e.detail === 0 || !matchMedia('(hover: hover)').matches) abrir(dPan.hidden); else abrir(true); });
drop.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && abrir(true));
drop.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && abrir(false));
drop.addEventListener('focusout', (e) => { if (!drop.contains(e.relatedTarget as Node)) abrir(false); });
document.addEventListener('pointerdown', (e) => { if (!drop.contains(e.target as Node)) abrir(false); });

// Menú de celular a pantalla completa
const bur = $<HTMLButtonElement>('[data-burger]')!, mv = $('[data-movil]')!, menu = $('[data-menu]')!;
const movil = (v: boolean) => {
  mv.hidden = !v; [bur, menu].forEach((b) => b.setAttribute('aria-expanded', String(v))); bur.setAttribute('aria-label', v ? 'Cerrar menú' : 'Abrir menú');
  document.documentElement.classList.toggle('menu-on', v);
  $('main')!.inert = v; $('footer')!.inert = v;
};
[bur, menu].forEach((b) => b.addEventListener('click', () => movil(mv.hidden)));
mv.addEventListener('click', (e) => (e.target as Element).closest('a') && movil(false));
matchMedia('(min-width: 1000px)').addEventListener('change', (m) => m.matches && movil(false));
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!mv.hidden) { movil(false); bur.focus(); }
  if (!dPan.hidden) { abrir(false); dBtn.focus(); }
});

if (mov) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  $$('[data-reveal]').forEach((e) => io.observe(e));
  // Las animaciones continuas descansan fuera de pantalla
  const vis = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-vis', e.isIntersecting)));
  $$('.flota, .orbita, [data-vis]').forEach((e) => vis.observe(e));
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) $$('[data-luz]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
      if (el.classList.contains('card')) { el.style.setProperty('--ry', ((x / r.width - 0.5) * 5).toFixed(2) + 'deg'); el.style.setProperty('--rx', ((0.5 - y / r.height) * 5).toFixed(2) + 'deg'); }
    }, { passive: true });
    el.addEventListener('pointerleave', () => { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); });
  });
}

// Campaña de origen: se recuerda solo durante la visita y viaja con el formulario de contacto, si está activo.
if (import.meta.env.PUBLIC_FORMULARIO === '1') {
  const u = Object.fromEntries([...new URLSearchParams(location.search)].filter(([k]) => /^utm_(source|medium|campaign|content|term)$/.test(k)).map(([k, v]) => [k, v.slice(0, 120)]));
  if (Object.keys(u).length) try { sessionStorage.setItem('pf_campana', JSON.stringify(u)); } catch { /* sin almacenamiento */ }
}

// Videos de fondo, siempre mudos: se descargan al acercarse. Con movimiento reducido queda la imagen de portada.
if (mov) {
  const cerca = new Set<Element>(), fila = matchMedia('(max-width: 640px)');
  // Solo se reproduce (y se descarga) la frase que se ve: apiladas en pantallas grandes, deslizables en celular.
  const ajustar = (v: HTMLVideoElement) => { const f = v.closest('.frase'); if (cerca.has(v) && (!f || fila.matches || f.classList.contains('is-on'))) v.play().catch(() => {}); else v.pause(); };
  const vv = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && (!fila.matches || !e.target.closest('.frase') || e.intersectionRatio > 0.5)) cerca.add(e.target); else cerca.delete(e.target); ajustar(e.target as HTMLVideoElement); }), { rootMargin: '20% 0px', threshold: [0, 0.51] });
  const cambio = new MutationObserver((ms) => ms.forEach((m) => (m.target as Element).querySelectorAll<HTMLVideoElement>('[data-video]').forEach(ajustar)));
  $$('.frase').forEach((f) => cambio.observe(f, { attributes: true, attributeFilter: ['class'] }));
  $$('[data-video]').forEach((v) => vv.observe(v));
}
