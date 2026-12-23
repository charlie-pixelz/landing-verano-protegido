/* Filtros de productos, grilla, "Ver más" y barra de desplazamiento de las pills (mobile) */
import { medir } from './analitica.js';
import { transicion } from './flip.js';
import { contar, filtrar } from './logic.js';
import { card } from './ui.js';

const NOMBRES = {
  todos: 'Todos',
  rostro: 'Rostro',
  cuerpo: 'Cuerpo',
  ninos: 'Niños',
  deportistas: 'Deportistas',
};
const VISIBLES = 4;

export function iniciarFiltros(productos) {
  const filtros = document.getElementById('filtros');
  const grilla = document.getElementById('grilla');
  const verMas = document.getElementById('ver-mas');
  const riel = document.getElementById('riel');
  const reducido = matchMedia('(prefers-reduced-motion: reduce)');
  const totales = contar(productos);
  let filtro = 'todos';
  let expandido = false;

  filtros.innerHTML = Object.entries(NOMBRES)
    .map(
      ([id, nombre]) =>
        `<button type="button" class="tab" data-filtro="${id}" aria-pressed="${id === filtro}">${nombre} <span class="tab__n">${totales[id]}</span></button>`,
    )
    .join('');

  /* Un nodo por producto: la transición necesita que las cards que se quedan sean las mismas */
  const nodos = new Map(
    productos.map((p) => {
      const plantilla = document.createElement('template');
      plantilla.innerHTML = card(p);
      return [p.id, plantilla.content.firstElementChild];
    }),
  );

  function pintarGrilla() {
    const lista = filtrar(productos, filtro);
    const visibles = expandido ? lista : lista.slice(0, VISIBLES);
    transicion(
      grilla,
      visibles.map((p) => nodos.get(p.id)),
      !reducido.matches,
    );
    verMas.hidden = visibles.length === lista.length;
    document.getElementById('conteo').textContent =
      `Mostrando ${visibles.length} de ${lista.length} productos`;
  }

  /* La barra muestra qué parte de la fila se ve; solo aparece si hay filtros ocultos */
  function pintarRiel() {
    const margen = parseFloat(getComputedStyle(filtros).paddingRight);
    riel.hidden = filtros.scrollWidth - margen <= filtros.clientWidth + 1;
    const barra = riel.firstElementChild;
    barra.style.width = `${(filtros.clientWidth / filtros.scrollWidth) * 100}%`;
    barra.style.transform = `translateX(${(filtros.scrollLeft / filtros.clientWidth) * 100}%)`;
  }

  filtros.addEventListener('click', (e) => {
    const boton = e.target.closest('[data-filtro]');
    if (!boton || boton.dataset.filtro === filtro) return;
    filtro = boton.dataset.filtro;
    expandido = false;
    filtros
      .querySelectorAll('[data-filtro]')
      .forEach((b) => b.setAttribute('aria-pressed', b === boton));
    pintarGrilla();
    boton.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
      behavior: reducido.matches ? 'auto' : 'smooth',
    });
    medir('filtrar_productos', { filtro });
  });

  verMas.addEventListener('click', () => {
    expandido = true;
    pintarGrilla();
    grilla.querySelectorAll('.card:not(.card--sale)')[VISIBLES]?.focus({ preventScroll: true });
  });

  filtros.addEventListener('scroll', pintarRiel, { passive: true });
  addEventListener('resize', pintarRiel);
  document.fonts.ready.then(pintarRiel);

  pintarGrilla();
  pintarRiel();
}
