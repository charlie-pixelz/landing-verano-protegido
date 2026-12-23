/* Acordeón de preguntas frecuentes: una abierta a la vez, o ninguna */
import { ic } from './ui.js';

/* Alto del header fijo más un respiro */
const MARGEN_SUPERIOR = 64;

export function iniciarFaq(items) {
  const lista = document.getElementById('faq');

  lista.innerHTML = items
    .map(
      (x, i) => `
  <div class="acordeon${i ? '' : ' acordeon--abierto'}">
    <h3><button type="button" id="faq-b${i}" aria-expanded="${i === 0}" aria-controls="faq-r${i}">${x.p}<span class="acordeon__ic">${ic('chevron-abajo')}</span></button></h3>
    <div class="acordeon__r" id="faq-r${i}" role="region" aria-labelledby="faq-b${i}"><div><p>${x.r}</p></div></div>
  </div>`,
    )
    .join('');

  lista.addEventListener('click', (e) => {
    const boton = e.target.closest('button[aria-controls]');
    if (!boton) return;
    const abrir = boton.getAttribute('aria-expanded') !== 'true';
    lista.querySelectorAll('.acordeon').forEach((item) => {
      const abierto = abrir && item.contains(boton);
      item.classList.toggle('acordeon--abierto', abierto);
      item.querySelector('button').setAttribute('aria-expanded', abierto);
    });
    sostenerEnPantalla(boton);
  });
}

/* Si al cerrarse una de más arriba la pregunta tocada sube bajo el header, acompaña con el scroll */
function sostenerEnPantalla(boton) {
  const fin = performance.now() + 500;
  (function cuadro() {
    const sobra = boton.getBoundingClientRect().top - MARGEN_SUPERIOR;
    if (sobra < 0) scrollBy({ top: sobra, behavior: 'instant' });
    if (performance.now() < fin) requestAnimationFrame(cuadro);
  })();
}
