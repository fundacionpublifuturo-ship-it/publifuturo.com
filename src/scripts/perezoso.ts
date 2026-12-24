// GSAP se carga con el primer desplazamiento, no al abrir la página.
const cargar = () => import('./escenas');
if (scrollY > 0) cargar(); else addEventListener('scroll', cargar, { once: true, passive: true });
