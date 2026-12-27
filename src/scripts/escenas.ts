// Escenas ligadas al scroll (GSAP). Solo se cargan con movimiento permitido.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

// Escena fija (position: sticky): el avance del scroll elige qué paso está activo
$$('[data-escena]').forEach((esc) => {
  const pasos = $$('[data-paso]', esc), vistas = $$('[data-vista]', esc);
  const n = pasos.length;
  const poner = (i: number) => { [pasos, vistas].forEach((l) => l.forEach((el, k) => { el.classList.toggle('is-on', k === i); el.classList.toggle('is-antes', k < i); })); pasos.forEach((p, k) => p.matches('button') && p.setAttribute('aria-pressed', String(k === i))); };
  // En celular la escena no se fija: los pasos se eligen con un toque.
  let st: ScrollTrigger | undefined;
  gsap.matchMedia().add('(min-width: 641px)', () => { st = ScrollTrigger.create({ trigger: esc, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { poner(Math.min(n - 1, Math.floor(s.progress * n))); esc.style.setProperty('--p', s.progress.toFixed(4)); } }); return () => { st = undefined; }; });
  pasos.forEach((p, i) => p.matches('button') && p.addEventListener('click', () => (st ? scrollTo({ top: st.start + ((i + 0.5) / n) * (st.end - st.start), behavior: 'smooth' }) : poner(i))));
});

$$('[data-linea]').forEach((l) => gsap.fromTo(l, { scale: 0 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: l.parentElement!.parentElement!, start: 'top 75%', end: 'bottom 60%', scrub: 0.5 } }));
$$('[data-sube]').forEach((el) => gsap.fromTo(el, { yPercent: 0 }, { yPercent: Number(el.dataset.sube), ease: 'none', scrollTrigger: { trigger: el.closest('section')!, start: 'top top', end: 'bottom top', scrub: 0.6 } }));

// Cifras: cuentan al entrar. El HTML ya trae el valor real.
$$('[data-cuenta]').forEach((el) => {
  const fin = Number(el.dataset.cuenta), o = { v: 0 };
  ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => gsap.to(o, { v: fin, duration: 1.4, ease: 'power3.out', onUpdate: () => { el.textContent = String(Math.round(o.v)); } }) });
});

// Secuencias que se reproducen una vez al entrar
$$('[data-secuencia]').forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 62%', once: true, onEnter: () => el.classList.add('is-run') }));

document.fonts?.ready.then(() => ScrollTrigger.refresh());
addEventListener('load', () => ScrollTrigger.refresh());
