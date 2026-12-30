import { brazo } from './brazo.js';
const portada = document.querySelector('.portada');
const pista = portada.querySelector('.pista'), antes = pista.innerHTML;
const alApilar = lista => { if (lista) pista.textContent = pista.dataset.lista; else pista.innerHTML = antes; };
try { brazo(portada.querySelector('canvas'), portada, alApilar); } catch { portada.classList.add('sin3d'); } // sin WebGL queda la portada con el texto
