import './styles/tokens.css';
import './styles/base.css';
import './styles/header.css';
import './styles/hero.css';
import './styles/productos.css';
import './styles/marcas.css';
import './styles/skin.css';
import './styles/quiz.css';
import './styles/faq.css';
import './styles/pie.css';
import productos from './data/productos.json';
import quiz from './data/quiz.json';
import faq from './data/faq.json';
import { iniciarHeader } from './header.js';
import { iniciarFiltros } from './filtros.js';
import { iniciarCarrusel } from './carrusel.js';
import { iniciarFaq } from './faq.js';
import { iniciarQuiz } from './quiz.js';
import { iniciarAcciones, pintarIconos } from './ui.js';

document.documentElement.classList.add('js');

pintarIconos(document);
iniciarFiltros(productos);
iniciarCarrusel(productos);
iniciarFaq(faq.items);
iniciarQuiz(document.getElementById('quiz'), quiz, productos);
iniciarAcciones();
iniciarHeader();
