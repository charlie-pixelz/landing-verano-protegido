/* Aviso, menú mobile y header fijo con la sección visible marcada */
export function iniciarHeader() {
  const header = document.getElementById('header');
  const boton = document.getElementById('hamburguesa');
  const hero = document.getElementById('inicio');
  const enlaces = [...header.querySelectorAll('nav a')];
  const secciones = [...document.querySelectorAll('main > section')];

  document.getElementById('cerrar-aviso').addEventListener('click', () => {
    document.getElementById('aviso').remove();
    header.querySelector('.marca').focus();
  });

  const menu = (abrir) => {
    boton.setAttribute('aria-expanded', abrir);
    header.classList.toggle('abierto', abrir);
  };
  boton.addEventListener('click', () => menu(boton.getAttribute('aria-expanded') !== 'true'));
  document.getElementById('menu').addEventListener('click', (e) => {
    if (e.target.closest('a')) menu(false);
  });
  document.addEventListener('pointerdown', (e) => {
    if (!header.contains(e.target)) menu(false);
  });
  header.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) menu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || boton.getAttribute('aria-expanded') !== 'true') return;
    menu(false);
    boton.focus();
  });
  matchMedia('(min-width: 900px)').addEventListener('change', () => menu(false));

  /* El header se fija al pasar el hero */
  function alDesplazar() {
    const fijo = hero.getBoundingClientRect().bottom <= 56;
    header.classList.toggle('fijo', fijo);
    const linea = innerHeight / 3;
    const alFinal = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const actual = alFinal
      ? secciones.at(-1)
      : secciones.findLast((s) => s.getBoundingClientRect().top <= linea);
    enlaces.forEach((a) => {
      if (fijo && a.hash === `#${actual?.id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', alDesplazar, { passive: true });
  addEventListener('resize', alDesplazar);
  alDesplazar();
}
