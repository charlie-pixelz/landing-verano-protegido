/* Eventos listos para Google Tag Manager. Aquí no se carga GTM ni se envía nada:
   solo quedan en window.dataLayer. */
export function medir(evento, datos = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: evento, ...datos });
}
