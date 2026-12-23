import { medir } from './analitica.js';
import { descuento, precio, recomendar } from './logic.js';
import { ic } from './ui.js';

const reducido = matchMedia('(prefers-reduced-motion: reduce)');
const CHECK =
  '<svg class="opcion__ok" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const barra = (llenos) =>
  `<div class="progreso" aria-hidden="true">${[0, 1, 2].map((i) => `<i${i < llenos ? ' class="lleno"' : ''}></i>`).join('')}</div>`;

export function iniciarQuiz(panel, { preguntas, reglas, productoSoloQuiz }, productos) {
  const catalogo = [...productos, productoSoloQuiz];
  let paso = 0;
  let respuestas = {};
  let ocupado = false;

  panel.innerHTML = `${barra(0)}<div class="escena"></div>`;
  const progreso = panel.querySelector('.progreso');
  const escena = panel.querySelector('.escena');
  const elegida = (q) => q.opciones.find((o) => o.id === respuestas[q.id]);

  function htmlPregunta(n, marcada) {
    const q = preguntas[n];
    const ultima = n === preguntas.length - 1;
    return `<form class="paso">
      <p class="paso__n">Pregunta ${n + 1} de ${preguntas.length}</p>
      <h3 id="quiz-titulo" tabindex="-1">${q.titulo}</h3>
      <p class="paso__bajada" id="quiz-bajada">${q.bajada}</p>
      <div class="opciones" role="radiogroup" aria-labelledby="quiz-titulo" aria-describedby="quiz-bajada">
        ${q.opciones
          .map(
            (o) => `<label class="opcion${o.anchoCompleto ? ' opcion--ancha' : ''}">
          <input type="radio" name="${q.id}" value="${o.id}"${marcada === o.id ? ' checked' : ''}>
          <span class="opcion__ic">${ic(o.icono)}</span>
          <span><strong>${o.titulo}</strong>${o.texto}</span>
          ${CHECK}
        </label>`,
          )
          .join('')}
      </div>
      <div class="paso__pie">
        <button type="button" class="volver"${n ? '' : ' disabled'}>${ic('flecha-izq')}Volver</button>
        <button type="submit" class="btn btn--primario"${marcada ? '' : ' disabled'}>${ultima ? 'Ver mi resultado' : 'Siguiente'} ${ic('flecha-der')}</button>
      </div>
    </form>`;
  }

  function htmlResultado() {
    const p = recomendar(reglas, catalogo, respuestas);
    const d = p.descuento ?? descuento(p.normal, p.precio);
    return `<div class="resultado">
      <p class="paso__n">Tu resultado</p>
      <h3 id="quiz-titulo" tabindex="-1">Te recomendamos este protector</h3>
      <ul class="chips">${preguntas.map((q) => `<li>${elegida(q).chip}</li>`).join('')}</ul>
      <div class="resultado__prod">
        <div class="resultado__img"><img src="img/${p.img}" alt="" width="96" height="112"></div>
        <div>
          <p class="card__marca">${p.marca}</p>
          <p class="resultado__nombre">${p.nombre}</p>
          <p class="card__precio"><strong>${precio(p.precio)}</strong>${d ? `<span class="dcto">-${d}%</span>` : ''}</p>
          <button type="button" class="resultado__btn" data-agregar="${p.nombre}" data-id="${p.id}" data-precio="${p.precio}">Agregar al carro</button>
        </div>
      </div>
      <button type="button" class="reiniciar">${ic('reiniciar')}Volver a empezar</button>
    </div>`;
  }

  function pintar() {
    const fin = paso === preguntas.length;
    panel.classList.toggle('quiz__panel--resultado', fin);
    progreso.hidden = fin;
    [...progreso.children].forEach((s, i) => s.classList.toggle('lleno', i < paso));
    escena.innerHTML = fin ? htmlResultado() : htmlPregunta(paso, respuestas[preguntas[paso].id]);
  }

  /* El panel toma el alto de la pregunta más alta: no salta entre pasos */
  function fijarAlto() {
    const copia = panel.cloneNode(false);
    copia.classList.remove('quiz__panel--resultado');
    copia.removeAttribute('id');
    Object.assign(copia.style, {
      position: 'absolute',
      visibility: 'hidden',
      minHeight: '',
      width: `${panel.offsetWidth}px`,
    });
    panel.parentElement.append(copia);
    const alto = Math.max(
      ...preguntas.map((_, n) => {
        copia.innerHTML = `${barra(0)}<div>${htmlPregunta(n)}</div>`;
        return copia.offsetHeight;
      }),
    );
    copia.remove();
    panel.style.minHeight = `${alto}px`;
  }

  const animar = (cuadros, opciones, el = escena) => {
    const a = el.animate(cuadros, { fill: 'both', ...opciones });
    const tope = new Promise((ok) => setTimeout(ok, opciones.duration + 100));
    return Promise.race([a.finished, tope]).then(() => a);
  };

  /* Sale y entra hacia el lado en que se avanza; al volver, al revés (250 ms) */
  async function ir(n) {
    if (ocupado) return;
    ocupado = true;
    const lado = n > paso ? 1 : -1;
    const fin = n === preguntas.length;
    const mueve = !reducido.matches;
    let salida;
    let barras;
    if (mueve && fin) {
      /* Se llena la tercera barra y las tres se desvanecen junto con la última pregunta */
      progreso.children[2].classList.add('lleno');
      await new Promise((ok) => setTimeout(ok, 300));
      [barras, salida] = await Promise.all(
        [progreso, escena].map((el) =>
          animar([{ opacity: 1 }, { opacity: 0 }], { duration: 200 }, el),
        ),
      );
    } else if (mueve) {
      salida = await animar(
        [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: `translateX(${-32 * lado}px)` },
        ],
        { duration: 110, easing: 'ease-in' },
      );
    }
    paso = n;
    pintar();
    salida?.cancel();
    barras?.cancel();
    panel.querySelector('#quiz-titulo').focus({ preventScroll: true });
    if (panel.getBoundingClientRect().top < 56) panel.scrollIntoView({ block: 'start' });
    if (mueve) {
      const desde = fin ? 'translateY(20px)' : `translateX(${32 * lado}px)`;
      (
        await animar(
          [
            { opacity: 0, transform: desde },
            { opacity: 1, transform: 'none' },
          ],
          { duration: fin ? 360 : 140, easing: 'ease-out' },
        )
      ).cancel();
    }
    ocupado = false;
  }

  panel.addEventListener('change', (e) => {
    respuestas[e.target.name] = e.target.value;
    panel.querySelector('[type="submit"]').disabled = false;
  });
  panel.addEventListener('submit', (e) => {
    e.preventDefault();
    const respuesta = elegida(preguntas[paso]);
    if (!respuesta || ocupado) return;
    medir('quiz_paso', { paso: paso + 1, respuesta: respuesta.id });
    if (paso === preguntas.length - 1) {
      medir('quiz_completado', { producto: recomendar(reglas, catalogo, respuestas).nombre });
    }
    ir(paso + 1);
  });
  panel.addEventListener('click', (e) => {
    if (e.target.closest('.volver')) ir(paso - 1);
    if (e.target.closest('.reiniciar') && !ocupado) {
      respuestas = {};
      ir(0);
    }
  });

  pintar();
  fijarAlto();
  document.fonts.ready.then(fijarAlto);
  let ancho = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth !== ancho) {
      ancho = innerWidth;
      fijarAlto();
    }
  });
}
