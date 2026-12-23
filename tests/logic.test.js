import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { descuento, precio, filtrar, contar, recomendar } from '../src/logic.js';

const leer = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url)));
const productos = leer('productos.json');
const quiz = leer('quiz.json');

test('descuentos calzan con el Figma', () => {
  assert.deepEqual([[14990, 9990], [15890, 10990], [24690, 17283], [22990, 18392]].map(([n, p]) => descuento(n, p)), [33, 30, 30, 20]);
  assert.equal(descuento(null, 15990), 0);
  assert.equal(precio(17283), '$17.283');
});

test('contadores y filtros salen de los datos', () => {
  assert.deepEqual(contar(productos), { todos: 8, rostro: 4, cuerpo: 3, ninos: 2, deportistas: 2 });
  assert.equal(filtrar(productos, 'ninos').length, 2);
});

test('el quiz siempre recomienda un producto existente y con stock', () => {
  const [a, b, c] = quiz.preguntas.map((q) => q.opciones.map((o) => o.id));
  const todos = [...productos, quiz.productoSoloQuiz];
  for (const piel of a) for (const actividad of b) for (const zona of c) {
    const p = recomendar(quiz.reglas, todos, { piel, actividad, zona });
    assert.ok(p && !p.agotado, `${piel}/${actividad}/${zona}`);
  }
  assert.equal(recomendar(quiz.reglas, todos, { piel: 'mixta', actividad: 'ciudad', zona: 'rostro' }).id, 'dermaluz');
});
