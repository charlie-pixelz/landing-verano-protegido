# Verano protegido

Landing hecha como **prueba técnica**. No es un sitio oficial de Cruz Verde.

Publicada en https://charlie-pixelz.github.io/landing-verano-protegido/

## Cómo correrlo

```bash
npm install     # instalar
npm run dev     # servidor de desarrollo
npm test        # tests de la lógica (precios, filtros y quiz)
npm run build   # versión de producción en dist/
```

## Estructura

```
index.html      secciones estáticas
src/main.js     importa e inicia cada módulo
src/*.js        un archivo por responsabilidad (header, filtros, carrusel, faq, quiz)
src/styles/     un CSS por sección, con sus media queries al final
src/data/       productos, quiz y preguntas frecuentes en JSON
public/         imágenes e íconos
tests/          tests con el runner de Node
```

## Decisiones

- Vite con HTML, CSS y JavaScript, sin framework ni librerías de interfaz.
- Datos en JSON y contadores de los filtros calculados desde los datos.
- "Más vendidos" se agregó: el menú la enlaza y el diseño de desktop no la incluye.
- En mobile y tablet, menú hamburguesa y productos en 2 columnas.
- Animaciones nativas: CSS y Web Animations API.
- Los eventos de analítica quedan en `window.dataLayer`; no se carga GTM ni se envían datos.

## Accesibilidad

- Se usa completa con teclado, con foco visible y manejo del foco al cambiar de paso en el quiz.
- Las animaciones respetan `prefers-reduced-motion`.

## Contenido propuesto

4 respuestas de las preguntas frecuentes, las reglas del quiz y las categorías de los productos.
Redactado con ayuda de Claude y revisado por Charlie.

## Uso de IA

Claude para analizar el Figma y planificar, y Claude Code para programar. El diseño mobile, las
decisiones y la revisión son de Charlie.

## Pendientes conocidos

- El botón verde con texto blanco tiene contraste 3,8:1 (AA pide 4,5:1).
- El footer dice 2025 y la campaña termina en febrero de 2027.
