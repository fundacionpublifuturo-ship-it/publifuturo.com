// Órbita de revistas: gira sola, se arrastra con inercia y descansa fuera de pantalla.
const o = document.querySelector<HTMLElement>('[data-orbita]')!, caja = o.parentElement!, P = [...o.querySelectorAll<HTMLElement>('.orb__p')], N = P.length;
const mueve = document.documentElement.classList.contains('mov'), textos = [...caja.querySelectorAll<HTMLElement>('.pal, .hero__p, .btn--v')];
if (!matchMedia('(max-width: 640px)').matches) { // en celular las revistas son una fila que se desliza con el dedo
  const G = P.map((p) => parseFloat(getComputedStyle(p).getPropertyValue('--g')));
  let rx = 0, ry = 0, reparto = 0.2 /* separa las revistas donde la elipse es más cerrada */, ang = -Math.PI / 2, vel = 0.0011, ult = 0, corre = false, baja: null | { x: number; a: number; lx: number; lt: number; m: boolean } = null, mudo = false, encima = false;
  let zonas: { x: number; y: number; w: number; h: number }[] = [], tam: number[][] = [];
  const BASE = 0.00007, medir = () => { const s = getComputedStyle(o); rx = (o.clientWidth * parseFloat(s.getPropertyValue('--rx'))) / 100; ry = (o.clientHeight * parseFloat(s.getPropertyValue('--ry'))) / 100; reparto = Math.max(-0.2, Math.min(0.2, (rx - ry) / (rx + ry)));
    const c = caja.getBoundingClientRect(), cx = c.left + o.offsetLeft + o.clientWidth / 2, cy = c.top + o.offsetTop + o.clientHeight / 2;
    zonas = textos.map((e) => { const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2 - cx, y: q.top + q.height / 2 - cy, w: q.width / 2, h: q.height / 2 }; });
    tam = P.map((p) => [p.offsetWidth / 2, p.offsetHeight / 2]);
  };
  const pintar = (t: number) => P.forEach((p, i) => {
    const u = ang + (i / N) * Math.PI * 2, a = u + reparto * Math.sin(2 * u), f = (Math.sin(a) + 1) / 2, viaja = p.classList.contains('orb__v');
    const x = rx * Math.cos(a), e = 0.8 + 0.26 * f, y = ry * Math.sin(a) + Math.sin(t / 1400 + i * 1.7) * (viaja ? 9 : 4);
    p.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(G[i] + Math.cos(a) * 5 + (viaja ? Math.sin(t / 2100 + i) * 5 : 0)).toFixed(2)}deg) scale(${e.toFixed(3)})`;
    // Lo que se acerca al texto se atenúa: distancia real entre la pieza y el bloque más próximo.
    const libre = Math.min(...zonas.map((z) => Math.max(Math.abs(x - z.x) - z.w - tam[i][0] * e, Math.abs(y - z.y) - z.h - tam[i][1] * e)));
    p.style.opacity = Math.max(0.16, Math.min(1, libre / 24)).toFixed(2);
    p.style.zIndex = String(1 + Math.round(f * 20));
  });
  const cuadro = (t: number) => { if (!corre) return; const dt = Math.min(50, t - (ult || t)); ult = t; if (!baja?.m) { vel += ((encima ? 0 : BASE) - vel) * Math.min(1, dt * 0.002); ang += vel * dt; } pintar(t); requestAnimationFrame(cuadro); };
  const ya = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 300)); let listo = false, visible = false;
  const arranca = () => { if (listo && visible && !corre && mueve) { corre = true; ult = 0; requestAnimationFrame(cuadro); } };
  const lista = () => ya(() => { medir(); pintar(performance.now()); listo = true; arranca(); }); if (document.readyState === 'complete') lista(); else addEventListener('load', lista); caja.addEventListener('animationend', medir); /* la entrada mueve el texto */ addEventListener('resize', () => { medir(); if (!corre) pintar(0); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) arranca(); else corre = false; }).observe(caja);
  o.addEventListener('pointerover', (e) => { encima = e.pointerType === 'mouse' && !!(e.target as Element).closest('.rv'); }); o.addEventListener('pointerleave', () => { encima = false; });
  o.addEventListener('focusin', () => { encima = true; }); o.addEventListener('focusout', () => { encima = false; });
  o.addEventListener('pointerdown', (e) => { if (e.button === 0) baja = { x: e.clientX, a: ang, lx: e.clientX, lt: e.timeStamp, m: false }; });
  o.addEventListener('pointermove', (e) => {
    if (!baja) return; const dx = e.clientX - baja.x; if (!baja.m && Math.abs(dx) > 6) { baja.m = true; o.setPointerCapture(e.pointerId); o.classList.add('is-asida'); } if (!baja.m) return;
    ang = baja.a - dx / rx; if (!mueve) pintar(0); vel = -((e.clientX - baja.lx) / rx) / Math.max(1, e.timeStamp - baja.lt); baja.lx = e.clientX; baja.lt = e.timeStamp;
  });
  const suelta = () => { if (baja?.m) { mudo = true; setTimeout(() => (mudo = false), 0); } vel = Math.max(-0.005, Math.min(0.005, vel)); baja = null; o.classList.remove('is-asida'); };
  o.addEventListener('pointerup', suelta); o.addEventListener('pointercancel', suelta);
  o.addEventListener('click', (e) => { if (mudo) e.preventDefault(); }, true);
}
