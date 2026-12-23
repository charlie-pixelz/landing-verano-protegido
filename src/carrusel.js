/* "Más vendidos": scroll-snap nativo y dos flechas */
import { card } from './ui.js';

const VENDIDOS = [
  'eucerin-oil-control',
  'isdin-after-sun',
  'laroche-ninos',
  'eucerin-pigment',
  'eucerin-ninos-spray',
  'bananaboat-pack',
  'uriage-aqua-fluid',
];

export function iniciarCarrusel(productos) {
  const carrusel = document.getElementById('carrusel');
  const anterior = document.getElementById('ant');
  const siguiente = document.getElementById('sig');
  const reducido = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 559px)');

  carrusel.innerHTML = VENDIDOS.map((id) => card(productos.find((p) => p.id === id))).join('');

  /* En mobile cada card se detiene centrada (la primera, al inicio) */
  function posiciones() {
    const base = carrusel.getBoundingClientRect().left - carrusel.scrollLeft;
    const max = carrusel.scrollWidth - carrusel.clientWidth;
    return [...carrusel.children].map((c, i) => {
      const r = c.getBoundingClientRect();
      return i ? Math.min(max, r.left - base - (carrusel.clientWidth - r.width) / 2) : 0;
    });
  }

  function mover(direccion) {
    const behavior = reducido.matches ? 'auto' : 'smooth';
    if (mobile.matches) {
      const p = posiciones();
      const distancia = (i) => Math.abs(p[i] - carrusel.scrollLeft);
      const actual = p.reduce((mejor, _, i) => (distancia(i) < distancia(mejor) ? i : mejor), 0);
      const destino = Math.max(0, Math.min(p.length - 1, actual + direccion));
      carrusel.scrollTo({ left: p[destino], behavior });
      return;
    }
    const paso =
      carrusel.firstElementChild.offsetWidth + parseFloat(getComputedStyle(carrusel).columnGap);
    carrusel.scrollBy({ left: direccion * paso, behavior });
  }

  function estadoFlechas() {
    const fin = carrusel.scrollWidth - carrusel.clientWidth;
    anterior.setAttribute('aria-disabled', carrusel.scrollLeft < 8);
    siguiente.setAttribute('aria-disabled', carrusel.scrollLeft > fin - 8);
  }

  anterior.addEventListener('click', () => mover(-1));
  siguiente.addEventListener('click', () => mover(1));
  carrusel.addEventListener('scroll', estadoFlechas, { passive: true });
  addEventListener('resize', estadoFlechas);
  estadoFlechas();
}
