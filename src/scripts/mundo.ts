// Giro del globo: automático y lento, con arrastre e inercia. Las piezas del fondo se atenúan para dar volumen.
const g = document.querySelector<HTMLElement>('[data-mundo]')!, e = g.querySelector<HTMLElement>('.globo3d__e')!, T = [...e.querySelectorAll<HTMLElement>('img')], R = Math.PI / 180;
const D = T.map((t) => [Number(t.dataset.lat) * R, Number(t.dataset.lon) * R]);
let ry = -20, rx = -8, vy = 0, vx = 0, corre = false, ult = 0, asido: null | { x: number; y: number; t: number } = null; const mueve = document.documentElement.classList.contains('mov');
function pintar() {
  e.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; const a = ry * R, b = rx * R;
  T.forEach((t, i) => { const [la, lo] = D[i], y = Math.sin(la), z0 = Math.cos(la) * Math.cos(lo + a), z = z0 * Math.cos(b) - y * Math.sin(b); t.style.opacity = String(z > 0 ? Math.min(1, 0.55 + z * 0.8).toFixed(2) : (0.16 + (1 + z) * 0.2).toFixed(2)); });
}
const cuadro = (t: number) => { if (!corre) return; const dt = Math.min(50, t - (ult || t)); ult = t; if (!asido) { vy += ((mueve ? 0.011 : 0) - vy) * Math.min(1, dt * 0.0022); vx *= 0.94; ry += vy * dt; rx = Math.max(-38, Math.min(38, rx + vx * dt)); } pintar(); if (mueve || asido || Math.abs(vy) > 0.0005) requestAnimationFrame(cuadro); else corre = false; };
const anda = () => { if (!corre) { corre = true; ult = 0; requestAnimationFrame(cuadro); } };
new IntersectionObserver(([x]) => { if (!x.isIntersecting) { corre = false; return; } g.classList.add('is-cerca'); pintar(); if (mueve) anda(); }, { rootMargin: '40% 0px' }).observe(g); // hasta acercarse, el globo no existe para el navegador
g.addEventListener('pointerdown', (p) => { if (p.button === 0) { asido = { x: p.clientX, y: p.clientY, t: p.timeStamp }; g.setPointerCapture(p.pointerId); g.classList.add('is-asida'); anda(); } });
g.addEventListener('pointermove', (p) => { if (!asido) return; const dx = p.clientX - asido.x, dy = p.clientY - asido.y, dt = Math.max(1, p.timeStamp - asido.t); ry += dx * 0.32; rx = Math.max(-38, Math.min(38, rx - dy * 0.22)); vy = Math.max(-0.35, Math.min(0.35, (dx * 0.32) / dt)); vx = Math.max(-0.2, Math.min(0.2, (-dy * 0.22) / dt)); asido = { x: p.clientX, y: p.clientY, t: p.timeStamp }; });
const suelta = () => { asido = null; g.classList.remove('is-asida'); }; g.addEventListener('pointerup', suelta); g.addEventListener('pointercancel', suelta);
