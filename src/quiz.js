import { descuento, precio, recomendar } from './logic.js';
import { ic } from './ui.js';

export function iniciarQuiz(panel, { preguntas, reglas, productoSoloQuiz }, productos) {
  const catalogo = [...productos, productoSoloQuiz];
  let paso = 0;
  let respuestas = {};

  const elegida = (q) => q.opciones.find((o) => o.id === respuestas[q.id]);

  function pregunta() {
    const q = preguntas[paso];
    const ultima = paso === preguntas.length - 1;
    panel.classList.remove('quiz__panel--resultado');
    panel.innerHTML = `<form class="paso">
      <p class="paso__n">Pregunta ${paso + 1} de ${preguntas.length}</p>
      <h3 id="quiz-titulo" tabindex="-1">${q.titulo}</h3>
      <p class="paso__bajada" id="quiz-bajada">${q.bajada}</p>
      <div class="opciones" role="radiogroup" aria-labelledby="quiz-titulo" aria-describedby="quiz-bajada">
        ${q.opciones.map((o) => `<label class="opcion${o.anchoCompleto ? ' opcion--ancha' : ''}">
          <input type="radio" name="${q.id}" value="${o.id}"${respuestas[q.id] === o.id ? ' checked' : ''}>
          <span class="opcion__ic">${ic(o.icono)}</span>
          <span><strong>${o.titulo}</strong>${o.texto}</span>
        </label>`).join('')}
      </div>
      <div class="paso__pie">
        <button type="button" class="volver"${paso ? '' : ' disabled'}>${ic('flecha-izq')}Volver</button>
        <button type="submit" class="btn btn--primario"${elegida(q) ? '' : ' disabled'}>${ultima ? 'Ver mi resultado' : 'Siguiente'} ${ic('flecha-der')}</button>
      </div>
    </form>`;
  }

  function resultado() {
    const p = recomendar(reglas, catalogo, respuestas);
    const d = p.descuento ?? descuento(p.normal, p.precio);
    panel.classList.add('quiz__panel--resultado');
    panel.innerHTML = `<div class="resultado paso">
      <p class="paso__n">Tu resultado</p>
      <h3 id="quiz-titulo" tabindex="-1">Te recomendamos este protector</h3>
      <ul class="chips">${preguntas.map((q) => `<li>${elegida(q).chip}</li>`).join('')}</ul>
      <div class="resultado__prod">
        <div class="resultado__img"><img src="img/${p.img}" alt="" width="96" height="112"></div>
        <div>
          <p class="card__marca">${p.marca}</p>
          <p class="resultado__nombre">${p.nombre}</p>
          <p class="card__precio"><strong>${precio(p.precio)}</strong>${d ? `<span class="dcto">-${d}%</span>` : ''}</p>
          <button type="button" class="resultado__btn" data-agregar="${p.nombre}">Agregar al carro</button>
        </div>
      </div>
      <button type="button" class="reiniciar">${ic('reiniciar')}Volver a empezar</button>
    </div>`;
  }

  /* ZONA ABIERTA: transición entre pasos (hoy: fade simple en .paso) */
  function ir(n) {
    paso = n;
    if (paso < preguntas.length) pregunta();
    else resultado();
    panel.querySelector('#quiz-titulo').focus({ preventScroll: true });
    if (panel.getBoundingClientRect().top < 56) panel.scrollIntoView({ block: 'start' });
  }

  panel.addEventListener('change', (e) => {
    respuestas[e.target.name] = e.target.value;
    panel.querySelector('[type="submit"]').disabled = false;
  });
  panel.addEventListener('submit', (e) => {
    e.preventDefault();
    if (elegida(preguntas[paso])) ir(paso + 1);
  });
  panel.addEventListener('click', (e) => {
    if (e.target.closest('.volver')) ir(paso - 1);
    if (e.target.closest('.reiniciar')) { respuestas = {}; ir(0); }
  });

  pregunta();
}
