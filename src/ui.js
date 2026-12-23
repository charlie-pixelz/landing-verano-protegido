import { medir } from './analitica.js';
import { descuento, precio } from './logic.js';

export const ic = (nombre) => {
  const url = `url(icons/${nombre}.svg)`;
  return `<span class="ic" aria-hidden="true" style="-webkit-mask-image:${url};mask-image:${url}"></span>`;
};

export const pintarIconos = (raiz) =>
  raiz.querySelectorAll('[data-ic]').forEach((el) => {
    el.outerHTML = ic(el.dataset.ic);
  });

export function card(p) {
  const d = descuento(p.normal, p.precio);
  return `<li class="card${p.agotado ? ' card--agotado' : ''}" tabindex="-1">
    <p class="card__franja${p.oferta ? '' : ' vacia'}">${p.oferta ? 'Oferta' : ''}</p>
    <div class="card__img">
      <img src="img/${p.img}" alt="" width="560" height="560" loading="lazy">
      <p class="card__badges">${p.agotado ? '<span class="badge badge--agotado">Agotado</span>' : ''}${p.nuevo ? '<span class="badge badge--nuevo">Nuevo</span>' : ''}</p>
    </div>
    <div class="card__cuerpo">
      <p class="card__marca">${p.marca}</p>
      <h3 class="card__nombre">${p.nombre}</h3>
      <p class="card__entrega"><span>${ic('despacho')}<b>Despacho</b></span><span>${ic('retiro')}<b>Retiro</b></span></p>
      <p class="card__normal">${d ? `<s><span class="solo-lector">Precio normal </span>${precio(p.normal)}</s>` : ''}</p>
      <p class="card__precio"><strong>${precio(p.precio)}</strong>${d ? `<span class="dcto">-${d}%</span>` : ''}</p>
      ${
        p.agotado
          ? '<button type="button" class="card__btn" disabled>Sin stock</button>'
          : `<button type="button" class="card__btn" data-agregar="${p.nombre}" data-id="${p.id}" data-precio="${p.precio}" aria-label="Agregar ${p.nombre}">${ic('carro')}Agregar</button>`
      }
    </div>
  </li>`;
}

let reloj;
export function toast(texto) {
  const t = document.getElementById('toast');
  t.textContent = texto;
  t.classList.add('visible');
  clearTimeout(reloj);
  reloj = setTimeout(() => {
    t.classList.remove('visible');
    t.textContent = '';
  }, 2600);
}

/* "Agregar" es solo confirmación visual (no hay carro) y los botones sin destino avisan */
export function iniciarAcciones() {
  document.addEventListener('click', (e) => {
    const agregar = e.target.closest('[data-agregar]');
    if (agregar && !agregar.classList.contains('agregado')) {
      const { agregar: nombre, id, precio: valor } = agregar.dataset;
      const antes = agregar.innerHTML;
      agregar.classList.add('agregado');
      agregar.textContent = '✓ Agregado';
      toast(`${nombre} agregado (demostración, no hay carro real)`);
      medir('add_to_cart', { item_id: id, item_name: nombre, price: Number(valor) });
      setTimeout(() => {
        agregar.innerHTML = antes;
        agregar.classList.remove('agregado');
      }, 1800);
    }
    if (e.target.closest('[data-demo]')) toast('En esta prueba este botón no tiene destino.');
  });
}
