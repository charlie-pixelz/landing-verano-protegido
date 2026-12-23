export const descuento = (normal, oferta) =>
  normal ? Math.floor(100 - (oferta * 100) / normal) : 0;
export const precio = (n) => '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const filtrar = (productos, filtro) =>
  filtro === 'todos' ? productos : productos.filter((p) => p.filtros.includes(filtro));
export const contar = (productos) =>
  Object.fromEntries(
    ['todos', 'rostro', 'cuerpo', 'ninos', 'deportistas'].map((f) => [
      f,
      filtrar(productos, f).length,
    ]),
  );
/** Primera regla que calza, de arriba hacia abajo; nunca un agotado. */
export function recomendar(reglas, productos, respuestas) {
  for (const { si, producto } of reglas) {
    if (!Object.entries(si).every(([k, v]) => respuestas[k] === v)) continue;
    const p = productos.find((x) => x.id === producto);
    if (p && !p.agotado) return p;
  }
}
