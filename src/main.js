import './styles/tokens.css';
import './styles/main.css';
import productos from './data/productos.json';
import quizData from './data/quiz.json';
import faq from './data/faq.json';
import { contar, filtrar } from './logic.js';
import { card, ic, pintarIconos, toast } from './ui.js';
import { iniciarQuiz } from './quiz.js';
import { transicion } from './flip.js';

const $ = (s) => document.querySelector(s);
const VISIBLES = 4;
const reducido = matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.classList.add('js');

pintarIconos(document);

/* Aviso */
$('#cerrar-aviso').addEventListener('click', () => {
  $('#aviso').remove();
  $('.marca').focus();
});

/* Filtros y grilla */
const nombres = { todos: 'Todos', rostro: 'Rostro', cuerpo: 'Cuerpo', ninos: 'Niños', deportistas: 'Deportistas' };
const totales = contar(productos);
let filtro = 'todos';
let expandido = false;

$('#filtros').innerHTML = Object.entries(nombres).map(([id, n]) =>
  `<button type="button" class="tab" data-filtro="${id}" aria-pressed="${id === filtro}">${n} <span class="tab__n">${totales[id]}</span></button>`).join('');

/* Un nodo por producto: la transición necesita que las cards que se quedan sean las mismas */
const nodos = new Map(productos.map((p) => {
  const t = document.createElement('template');
  t.innerHTML = card(p);
  return [p.id, t.content.firstElementChild];
}));

function pintarGrilla() {
  const lista = filtrar(productos, filtro);
  const visibles = expandido ? lista : lista.slice(0, VISIBLES);
  transicion($('#grilla'), visibles.map((p) => nodos.get(p.id)), !reducido.matches);
  $('#ver-mas').hidden = visibles.length === lista.length;
  $('#conteo').textContent = `Mostrando ${visibles.length} de ${lista.length} productos`;
}

$('#filtros').addEventListener('click', (e) => {
  const b = e.target.closest('[data-filtro]');
  if (!b || b.dataset.filtro === filtro) return;
  filtro = b.dataset.filtro;
  expandido = false;
  document.querySelectorAll('[data-filtro]').forEach((t) => t.setAttribute('aria-pressed', t === b));
  pintarGrilla();
  b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reducido.matches ? 'auto' : 'smooth' });
});

$('#ver-mas').addEventListener('click', () => {
  expandido = true;
  pintarGrilla();
  $('#grilla').querySelectorAll('.card:not(.card--sale)')[VISIBLES]?.focus({ preventScroll: true });
});
pintarGrilla();

/* Más vendidos */
const vendidos = ['eucerin-oil-control', 'isdin-after-sun', 'laroche-ninos', 'eucerin-pigment', 'eucerin-ninos-spray', 'bananaboat-pack', 'uriage-aqua-fluid'];
const carrusel = $('#carrusel');
carrusel.innerHTML = vendidos.map((id) => card(productos.find((p) => p.id === id))).join('');

const mover = (dir) => {
  const paso = carrusel.firstElementChild.offsetWidth + parseFloat(getComputedStyle(carrusel).columnGap);
  carrusel.scrollBy({ left: dir * paso, behavior: reducido.matches ? 'auto' : 'smooth' });
};
const estadoFlechas = () => {
  $('#ant').setAttribute('aria-disabled', carrusel.scrollLeft < 8);
  $('#sig').setAttribute('aria-disabled', carrusel.scrollLeft > carrusel.scrollWidth - carrusel.clientWidth - 8);
};
$('#ant').addEventListener('click', () => mover(-1));
$('#sig').addEventListener('click', () => mover(1));
carrusel.addEventListener('scroll', estadoFlechas, { passive: true });

/* Agregar (solo confirmación visual) y enlaces sin destino */
document.addEventListener('click', (e) => {
  const agregar = e.target.closest('[data-agregar]');
  if (agregar && !agregar.classList.contains('agregado')) {
    const antes = agregar.innerHTML;
    agregar.classList.add('agregado');
    agregar.textContent = '✓ Agregado';
    toast(`${agregar.dataset.agregar} agregado (demostración, no hay carro real)`);
    setTimeout(() => { agregar.innerHTML = antes; agregar.classList.remove('agregado'); }, 1800);
  }
  if (e.target.closest('[data-demo]')) toast('En esta prueba este botón no tiene destino.');
});

/* FAQ */
$('#faq').innerHTML = faq.items.map((x, i) => `
  <div class="acordeon">
    <h3><button type="button" id="faq-b${i}" aria-expanded="${i === 0}" aria-controls="faq-r${i}">${x.p}<span class="acordeon__ic">${ic('chevron-abajo')}</span></button></h3>
    <div class="acordeon__r" id="faq-r${i}" role="region" aria-labelledby="faq-b${i}"${i ? ' hidden' : ''}><p>${x.r}</p></div>
  </div>`).join('');
$('#faq').addEventListener('click', (e) => {
  const b = e.target.closest('button[aria-controls]');
  if (!b) return;
  const abrir = b.getAttribute('aria-expanded') !== 'true';
  b.setAttribute('aria-expanded', abrir);
  document.getElementById(b.getAttribute('aria-controls')).hidden = !abrir;
});

iniciarQuiz($('#quiz'), quizData, productos);

/* Menú mobile */
const header = $('#header');
const boton = $('#hamburguesa');
const menu = (abrir) => {
  boton.setAttribute('aria-expanded', abrir);
  header.classList.toggle('abierto', abrir);
};
boton.addEventListener('click', () => menu(boton.getAttribute('aria-expanded') !== 'true'));
$('#menu').addEventListener('click', (e) => { if (e.target.closest('a')) menu(false); });
document.addEventListener('pointerdown', (e) => { if (!header.contains(e.target)) menu(false); });
header.addEventListener('focusout', (e) => { if (e.relatedTarget && !header.contains(e.relatedTarget)) menu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || boton.getAttribute('aria-expanded') !== 'true') return;
  menu(false);
  boton.focus();
});
matchMedia('(min-width: 900px)').addEventListener('change', () => menu(false));

/* Header fijo al pasar el hero + sección visible */
const enlaces = [...header.querySelectorAll('nav a')];
const secciones = [...document.querySelectorAll('main > section')];
function alDesplazar() {
  const fijo = $('#inicio').getBoundingClientRect().bottom <= 56;
  header.classList.toggle('fijo', fijo);
  const linea = innerHeight / 3;
  const alFinal = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  const actual = alFinal ? secciones.at(-1) : secciones.findLast((s) => s.getBoundingClientRect().top <= linea);
  enlaces.forEach((a) => {
    if (fijo && a.hash === `#${actual?.id}`) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll', alDesplazar, { passive: true });
addEventListener('resize', () => { alDesplazar(); estadoFlechas(); });
alDesplazar();
estadoFlechas();
