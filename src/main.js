import { brazo } from './brazo.js';
const portada = document.querySelector('.portada');
try { brazo(portada.querySelector('canvas'), portada); } catch { portada.classList.add('sin3d'); } // sin WebGL queda la portada con el texto
