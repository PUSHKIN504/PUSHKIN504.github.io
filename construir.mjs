import { build } from 'esbuild'; import { writeFileSync, mkdirSync } from 'node:fs'; import { comun as c, es, en } from './src/textos.mjs';
const x = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const datos = d => `<dl>${d.map(([n, t]) => `<div><dt>${x(t)}</dt><dd>${x(n)}</dd></div>`).join('')}</dl>`;
const aciertos = [[1, 45.3, 46.7], [2, 64.6, 65.5], [3, 76.5, 77.5], [5, 88.5, 89.7]]; // CycleSense, results/external_utah.json: declared_hitN y hitN
const grafico = t => `<figure><figcaption><h3>${x(t.t)}</h3><p>${x(t.eje)}</p><p class="leyenda"><span class="a">${t.a}</span><span class="b">${t.b}</span></p></figcaption>
<div class="barras">${aciertos.map(([d, a, b]) => `<div><p>${t.m(d)}</p><div><i class="a" style="width:calc((100% - 5em)*${a / 100})"></i><span>${t.n(a)}</span></div><div><i class="b" style="width:calc((100% - 5em)*${b / 100})"></i><b>${t.n(b)}</b></div></div>`).join('')}</div><p class="fuente">${x(t.f)}</p></figure>`;
const pagina = (t, b, otra) => `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${x(t.titulo)}</title>
<meta name="description" content="${x(t.desc)}"><meta name="theme-color" content="#ff5c1f">
<meta property="og:title" content="${x(t.titulo)}"><meta property="og:description" content="${x(t.desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${c.sitio}${t.lang === 'en' ? 'en/' : ''}"><meta property="og:image" content="${c.sitio}img/portada.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="alternate" hreflang="es" href="${c.sitio}"><link rel="alternate" hreflang="en" href="${c.sitio}en/">
<link rel="icon" href="${b}img/icono.svg" type="image/svg+xml">
<link rel="preload" href="${b}css/fuente.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${b}css/estilo.css">
<script src="${b}js/brazo.js" defer></script>
</head>
<body>
<a class="saltar" href="#proyectos">${t.saltar}</a>
<header class="portada">
<canvas aria-hidden="true"></canvas>
<nav><a href="#proyectos">${t.nav[0]}</a><a href="#experiencia">${t.nav[1]}</a><a href="#contacto">${t.nav[2]}</a><a class="idioma" href="${otra}" lang="${t.lang === 'es' ? 'en' : 'es'}">${t.otro}</a></nav>
<div class="saludo"><h1>${c.nombre}</h1><p>${x(t.intro)}</p><p class="acciones"><a class="boton" href="#proyectos">${t.ver}</a><a href="mailto:${c.correo}">${t.escribir}</a></p></div>
<p class="pista" aria-live="polite" data-lista="${x(t.lista)}"><span class="fino">${t.pista}</span><span class="tactil">${t.pistaTactil}</span></p>
</header>
<main>
<section class="chern" id="proyectos">
<img src="${b}img/chernobil-corte.webp" width="1600" height="1000" alt="${x(t.chern.alt)}">
<div class="ancho"><div><h2>${t.chern.h}</h2><p>${x(t.chern.p)}</p><p class="tec">${t.chern.t}</p><p class="acciones"><a class="boton" href="https://pushkin504.github.io/chernobil-por-dentro/">${t.abrir}</a><a href="${c.github}/chernobil-por-dentro">${t.codigo}</a></p></div>${datos(t.chern.d)}</div>
</section>
<section class="ciclo"><div class="ancho">
<div><h2>${t.ciclo.h}</h2><p>${x(t.ciclo.p)}</p><p class="tec">${t.ciclo.t}</p>${datos(t.ciclo.d)}<p class="acciones"><a class="boton" href="https://pushkin504.github.io/cyclesense-web/demo/">${t.demo}</a><a href="https://pushkin504.github.io/cyclesense-web/">${t.abrir}</a></p><p class="nota">${x(t.ciclo.nota)}</p></div>
<div class="moviles"><img src="${b}img/cyclesense-prediccion.webp" width="780" height="1688" loading="lazy" alt="${x(t.ciclo.alt1)}"><img src="${b}img/cyclesense-fases.webp" width="780" height="1688" loading="lazy" alt="${x(t.ciclo.alt2)}"></div>
</div></section>
<section class="analisis"><div class="ancho"><div><h2>${t.ana.h}</h2><p>${x(t.ana.p)}</p><dl class="grupos">${t.ana.d.map(([a, d]) => `<div><dt>${a}</dt><dd>${x(d)}</dd></div>`).join('')}</dl></div>${grafico(t.ana)}</div></section>
<section class="claro" id="experiencia"><div class="ancho">
<h2>${t.exp}</h2>
${t.trabajos.map(j => `<article><div><h3>${j.e}</h3><p>${j.f}</p></div><ul>${j.l.map(i => `<li>${x(i)}</li>`).join('')}</ul></article>`).join('\n')}
<h2>${t.her}</h2>
<dl class="grupos">${t.grupos.map(([a, d]) => `<div><dt>${a}</dt><dd>${x(d)}</dd></div>`).join('')}</dl>
<h2>${t.edu}</h2>
<dl class="grupos">${t.estudios.map(([a, d]) => `<div><dt>${a}</dt><dd>${x(d)}</dd></div>`).join('')}</dl>
</div></section>
</main>
<footer id="contacto"><div class="ancho"><h2>${t.con}</h2><p>${t.conp}</p><p><a class="correo" href="mailto:${c.correo}">${c.correo.replace('@', '<wbr>@')}</a></p><p><a href="${c.github}">GitHub</a></p></div></footer>
</body>
</html>
`;
mkdirSync('en', { recursive: true });
writeFileSync('index.html', pagina(es, '', 'en/')); writeFileSync('en/index.html', pagina(en, '../', '../'));
await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', outfile: 'js/brazo.js', logLevel: 'info' });
