/* Transición de la grilla (FLIP): las que salen se desvanecen en su lugar,
   las que se quedan se deslizan y las nuevas suben. El alto se anima para que
   la página no salte. Un clic nuevo cancela lo anterior desde donde va. */
const DUR = 300;
const SUAVE = 'cubic-bezier(.2,.7,.3,1)';

export function transicion(grilla, nuevas, animar) {
  const base = grilla.getBoundingClientRect();
  const antes = new Map(
    [...grilla.children]
      .filter((el) => !el.classList.contains('card--sale'))
      .map((el) => {
        const r = el.getBoundingClientRect();
        return [
          el,
          { x: r.left - base.left, y: r.top - base.top, w: el.offsetWidth, h: el.offsetHeight },
        ];
      }),
  );
  const altoAntes = base.height;

  grilla.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  grilla.querySelectorAll('.card--sale').forEach((el) => el.remove());
  nuevas.forEach((el) => {
    el.classList.remove('card--sale');
    el.removeAttribute('style');
    el.inert = false;
  });
  grilla.replaceChildren(...nuevas);
  if (!animar || !antes.size) return;

  const nueva = grilla.getBoundingClientRect();
  nuevas.forEach((el) => {
    const a = antes.get(el);
    if (!a) {
      el.animate(
        [
          { opacity: 0, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: DUR - 60, delay: 60, easing: SUAVE, fill: 'backwards' },
      );
      return;
    }
    const r = el.getBoundingClientRect();
    const dx = a.x - (r.left - nueva.left);
    const dy = a.y - (r.top - nueva.top);
    if (dx || dy)
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
        duration: DUR,
        easing: SUAVE,
      });
  });

  antes.forEach((a, el) => {
    if (nuevas.includes(el)) return;
    el.classList.add('card--sale');
    el.inert = true;
    Object.assign(el.style, {
      position: 'absolute',
      left: `${a.x}px`,
      top: `${a.y}px`,
      width: `${a.w}px`,
      height: `${a.h}px`,
    });
    grilla.append(el);
    const salida = el.animate(
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: 'scale(.96)' },
      ],
      { duration: 180, easing: 'ease-out', fill: 'forwards' },
    );
    salida.onfinish = () => el.remove();
  });

  if (Math.abs(altoAntes - nueva.height) > 1) {
    grilla.animate([{ height: `${altoAntes}px` }, { height: `${nueva.height}px` }], {
      duration: DUR,
      easing: SUAVE,
    });
  }
}
