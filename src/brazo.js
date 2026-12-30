/* Brazo robótico de la portada. Sigue el puntero con cinemática inversa:
   giro de la base + triángulo hombro-codo resuelto con el teorema del coseno.
   Los cubos se agarran con presionar y arrastrar, o tocando uno y luego el destino. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, ShadowMaterial, PlaneGeometry,
  CylinderGeometry, Shape, ExtrudeGeometry, TubeGeometry, CatmullRomCurve3, Vector3, Vector2, Plane, Raycaster,
  CanvasTexture, HemisphereLight, DirectionalLight, PCFShadowMap, SRGBColorSpace, NeutralToneMapping, PMREMGenerator,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const L1 = 2.5, L2 = 2.15, PINZA = 1, ALTO = 1.5; // largos de brazo, antebrazo y muñeca-agarre; altura del hombro
const LADO = .56, M = LADO / 2, FONDO = 2.3; // cubos: lado, medio lado y distancia al frente del robot
const CUBOS = [['SQL', '#161413', '#f6f4f0'], ['.NET', '#4a3aa8', '#ffffff'], ['Angular', '#f6f4f0', '#161413']];
const limita = (v, a, b) => Math.min(b, Math.max(a, v));

export function brazo(lienzo, portada, alApilar = () => {}) {
  const render = new WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true });
  render.outputColorSpace = SRGBColorSpace; render.toneMapping = NeutralToneMapping;
  render.shadowMap.enabled = true; render.shadowMap.type = PCFShadowMap;
  const escena = new Scene(), cam = new PerspectiveCamera(30, 1, .1, 80);
  const pm = new PMREMGenerator(render); escena.environment = pm.fromScene(new RoomEnvironment(), .04).texture; escena.environmentIntensity = .55; pm.dispose();
  escena.add(new HemisphereLight(0xffffff, 0xff6a2a, .7));
  const sol = new DirectionalLight(0xfff4e6, 3); sol.position.set(-5, 10, 7); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 5; sol.shadow.bias = -.0004; sol.shadow.normalBias = .03;
  Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); escena.add(sol, sol.target);

  const claro = new MeshStandardMaterial({ color: 0xf3efe8, roughness: .42, metalness: .05 });
  const negro = new MeshStandardMaterial({ color: 0x1b1918, roughness: .5, metalness: .25 });
  const metal = new MeshStandardMaterial({ color: 0xb9b6b1, roughness: .28, metalness: .9 });
  const goma = new MeshStandardMaterial({ color: 0x121110, roughness: .85 });

  const pieza = (geo, mat, padre, p = [0, 0, 0], r = [0, 0, 0]) => {
    const m = new Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.castShadow = m.receiveShadow = true; padre.add(m); return m;
  };
  const cil = (r1, r2, h, n = 56) => new CylinderGeometry(r1, r2, h, n);
  const X = [0, 0, Math.PI / 2]; // cilindro tumbado a lo ancho
  const tornillos = (padre, n, radio, x, r = .035) => {
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pieza(cil(r, r, .04, 10), metal, padre, [x, Math.cos(a) * radio, Math.sin(a) * radio], X); }
  };
  // Eslabón: contorno que envuelve dos círculos de distinto radio, con el largo sobre +Y
  const eslabon = (largo, a, b, ancho, mat, padre, x = 0) => {
    const s = new Shape(), t = Math.asin((a - b) / largo);
    s.absarc(0, 0, a, Math.PI - t, t, false); s.absarc(0, largo, b, t, Math.PI - t, false); s.closePath();
    const g = new ExtrudeGeometry(s, { depth: ancho, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 4, curveSegments: 40 });
    g.translate(0, 0, -ancho / 2); g.rotateY(Math.PI / 2); return pieza(g, mat, padre, [x, 0, 0]);
  };
  const cable = (pts, padre, r = .045) => pieza(new TubeGeometry(new CatmullRomCurve3(pts.map(p => new Vector3(...p))), 40, r, 10), goma, padre);

  const robot = new Group(); escena.add(robot);
  // Base fija
  pieza(cil(1.12, 1.2, .16), negro, robot, [0, .08, 0]); pieza(cil(.86, .98, .4), claro, robot, [0, .36, 0]); pieza(cil(.8, .8, .07), negro, robot, [0, .59, 0]);
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * Math.PI * 2; pieza(cil(.055, .055, .07, 6), metal, robot, [Math.cos(a) * 1.03, .19, Math.sin(a) * 1.03]); }
  // Torreta
  const torre = new Group(); torre.position.y = .62; robot.add(torre);
  pieza(cil(.7, .8, .28), claro, torre, [0, .14, 0]);
  for (const x of [-.43, .43]) { eslabon(.62, .52, .46, .12, claro, torre, x).position.y = .24; }
  pieza(new RoundedBoxGeometry(.7, .6, .55, 4, .08), negro, torre, [0, .42, -.42]);
  // Hombro
  const hombro = new Group(); hombro.position.y = ALTO - .62; torre.add(hombro);
  pieza(cil(.36, .36, 1.22), negro, hombro, [0, 0, 0], X); pieza(cil(.24, .24, 1.3), metal, hombro, [0, 0, 0], X); tornillos(hombro, 8, .3, .62); tornillos(hombro, 8, .3, -.62);
  eslabon(L1, .42, .33, .4, claro, hombro);
  for (const x of [-.262, .262]) eslabon(L1 - 1.15, .16, .11, .012, negro, hombro, x).position.y = .62;
  // Codo
  const codo = new Group(); codo.position.y = L1; hombro.add(codo);
  pieza(cil(.29, .29, .98), negro, codo, [0, 0, 0], X); pieza(cil(.18, .18, 1.06), metal, codo, [0, 0, 0], X); tornillos(codo, 6, .23, .5); tornillos(codo, 6, .23, -.5);
  for (const x of [-.36, .36]) eslabon(.62, .33, .26, .1, claro, codo, x);
  pieza(new RoundedBoxGeometry(.62, .52, .5, 4, .1), claro, codo, [0, .56, 0]);
  pieza(cil(.17, .235, L2 - .95), claro, codo, [0, .8 + (L2 - .95) / 2, 0]); pieza(cil(.25, .25, .07), negro, codo, [0, .84, 0]); pieza(cil(.2, .2, .07), negro, codo, [0, L2 - .2, 0]);
  cable([[0, .5, -.2], [0, .55, -.42], [0, .85, -.52], [0, 1.25, -.44], [0, 1.7, -.36], [0, L2 - .2, -.3], [0, L2 - .16, -.12]], codo, .04);
  // Muñeca y pinza
  const muneca = new Group(); muneca.position.y = L2; codo.add(muneca);
  pieza(cil(.2, .2, .5), negro, muneca, [0, 0, 0], X); pieza(cil(.12, .12, .56), metal, muneca, [0, 0, 0], X);
  pieza(cil(.17, .17, .26), claro, muneca, [0, .24, 0]);
  const mano = new Group(); mano.position.y = .38; muneca.add(mano);
  pieza(cil(.23, .23, .07), metal, mano); pieza(new RoundedBoxGeometry(1.22, .2, .34, 4, .05), negro, mano, [0, .12, 0]);
  const dedos = [-1, 1].map(l => { const d = new Group(); mano.add(d);
    pieza(new RoundedBoxGeometry(.12, .34, .26, 3, .03), claro, d, [0, .36, 0]); pieza(new RoundedBoxGeometry(.1, .3, .22, 3, .03), claro, d, [-l * .03, .6, 0]);
    pieza(new RoundedBoxGeometry(.035, .24, .2, 2, .012), goma, d, [-l * .095, .6, 0]); d.userData.l = l; return d; });

  const suelo = new Mesh(new PlaneGeometry(60, 60), new ShadowMaterial({ opacity: .3, color: 0x5a1200 })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; escena.add(suelo);

  const cubos = CUBOS.map(([texto, fondo, letra]) => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), mapa = new CanvasTexture(c); mapa.colorSpace = SRGBColorSpace; mapa.anisotropy = 8;
    const pinta = () => { g.fillStyle = fondo; g.fillRect(0, 0, 256, 256); g.fillStyle = letra; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${texto.length > 5 ? 58 : 92}px Schibsted, sans-serif`; g.fillText(texto, 128, 134); mapa.needsUpdate = true; };
    pinta(); document.fonts?.load('800 60px Schibsted').then(pinta, () => {});
    const m = pieza(new RoundedBoxGeometry(LADO, LADO, LADO, 4, .045), new MeshStandardMaterial({ map: mapa, roughness: .5 }), robot);
    return { m, p: m.position, vy: 0 };
  });

  // Encuadre: a la derecha del texto en pantallas anchas, debajo en las estrechas
  let ancho = 1, alto = 1, movil = false, izq = -3, der = 3, colocados = false;
  function medir() {
    ancho = portada.clientWidth; alto = portada.clientHeight; movil = ancho < 1000;
    render.setPixelRatio(Math.min(devicePixelRatio, 2)); render.setSize(ancho, alto, false);
    cam.aspect = ancho / alto; cam.position.set(0, 3.7, movil ? 21 : 15.5); cam.lookAt(0, movil ? 4.4 : 2.55, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const w = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z * cam.aspect;
    robot.position.x = movil ? w * .1 : w * .2;
    const wf = w * (cam.position.z - FONDO) / cam.position.z; // ancho visible en el plano de los cubos
    der = Math.min(3.5, wf / 2 - robot.position.x - .45); izq = Math.max(-3.5, (movil ? -wf / 2 : -wf * .04) - robot.position.x + .45);
    if (!colocados) { colocados = true; cubos.forEach((c, i) => c.p.set(movil ? izq + i * Math.min(1, (der - izq) / 2) : der - 2.1 + i * 1.02 , M, FONDO)); cubos.forEach((c, i) => { c.m.rotation.y = [.35, -.2, .15][i]; }); }
    else cubos.forEach(c => { c.p.x = limita(c.p.x, izq, der); });
    sol.position.x = robot.position.x - 5; sol.target.position.set(robot.position.x, 1, 0);
  }

  const plano = new Plane(new Vector3(0, 0, 1), -FONDO), rayo = new Raycaster(), raton = new Vector2(), meta = new Vector3(), v = new Vector3();
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ultimo = -1e9, cerrar = 0, cierre = 0;
  let objetivo = null, toma = null, soltar = false, abajo = 0, dedo = false, torreHecha = false; // cubo al que va, cubo que lleva, si suelta al llegar
  const destino = new Vector3(), agarre = new Vector3(), aux = new Vector3();
  const cerca = () => cubos.filter(c => Math.abs(c.p.x + robot.position.x - destino.x) < .5 && Math.abs(c.p.y - destino.y) < .5).sort((a, b) => b.p.y - a.p.y)[0];
  const apoyo = (x, y, yo) => Math.max(0, ...cubos.filter(c => c !== yo && c !== toma && Math.abs(c.p.x - x) < LADO * .94 && c.p.y < y).map(c => c.p.y + M)); // altura de lo que hay debajo
  function dejar() { toma.vy = 0; toma = null; soltar = false; cerrar = 0; }
  function moverCubos(d) {
    mano.localToWorld(agarre.set(0, .62, 0)).sub(robot.position);
    if (objetivo) { // baja desde arriba y cierra al llegar
      const lejos = Math.abs(agarre.x - objetivo.p.x);
      meta.copy(objetivo.p).add(robot.position); meta.y += limita(lejos * 1.6 - .1, 0, 1.3);
      if (agarre.distanceTo(objetivo.p) < .13) { cerrar = 1; if (cierre > .75) { toma = objetivo; objetivo = null; toma.giro = toma.m.rotation.y - q.giro; } }
    } else if (toma) { // lo lleva por encima de los demás
      const x = limita(destino.x - robot.position.x, izq, der), piso = apoyo(toma.p.x, 99, toma), piso2 = apoyo(x, 99, toma);
      meta.set(x + robot.position.x, Math.max(soltar ? piso2 + M + .04 : destino.y, piso + M + .02, piso2 + M + .02), FONDO);
      if (soltar && Math.abs(agarre.x - x) > .12) meta.y = Math.max(meta.y, piso2 + M + .5);
      if (soltar && agarre.distanceTo(aux.copy(meta).sub(robot.position)) < .1) { dejar(); destino.y += 1.4; }
    }
    if (toma) {
      const k = 1 - Math.exp(-d * 25); toma.p.lerp(agarre, k); toma.p.y = Math.max(toma.p.y, M);
      const cuarto = Math.PI / 2; toma.giro -= (toma.giro - Math.round(toma.giro / cuarto) * cuarto) * k; toma.m.rotation.y = q.giro + toma.giro;
    }
    for (const c of [...cubos].sort((a, b) => a.p.y - b.p.y)) {
      if (c === toma) continue;
      c.p.z += (FONDO - c.p.z) * (1 - Math.exp(-d * 10));
      const debajo = cubos.find(o => o !== c && o !== toma && o.p.y < c.p.y - .1 && Math.abs(o.p.x - c.p.x) < LADO * .94 && c.p.y - o.p.y < LADO + .05);
      if (debajo && Math.abs(debajo.p.x - c.p.x) > M) { const l = Math.sign(c.p.x - debajo.p.x); c.p.x += l * d * 1.6; } // sin apoyo bajo el centro: resbala
      const piso = apoyo(c.p.x, c.p.y, c) + M; c.vy -= 16 * d; c.p.y += c.vy * d; if (c.p.y <= piso) { c.p.y = piso; c.vy = 0; }
      for (const o of cubos) if (o !== c && o !== toma && Math.abs(o.p.y - c.p.y) < M && Math.abs(o.p.x - c.p.x) < LADO * 1.12) { const l = Math.sign(c.p.x - o.p.x) || 1; c.p.x = limita(c.p.x + l * d * 1.2, izq, der); } // no se encajan entre sí
    }
    const alta = Math.max(...cubos.map(c => c.p.y)), lista = !toma && alta > LADO * 2.4 && cubos.every(c => c.vy === 0);
    if (lista !== torreHecha) { torreHecha = lista; alApilar(lista); }
  }
  const reposo = t => meta.set(robot.position.x - 2.1 + Math.sin(t * .55) * 1.1, 3 + Math.sin(t * .83) * .75, 2.3);
  const q = { giro: -.6, h: .1, c: 1.6, m: .6 };

  function resolver(d) {
    v.copy(meta).sub(robot.position);
    const r = Math.max(.9, Math.hypot(v.x, v.z)), y = limita(v.y, M, 6);
    const giro = limita(Math.atan2(v.x, v.z), -2, 2);
    // La pinza mira hacia abajo cerca del suelo y al llevar un cubo; hacia afuera cuando sube
    const u = limita((y - (toma || objetivo ? 2.3 : 1)) / 2, 0, 1), inc = Math.PI - (Math.PI - 1.45) * u * u * (3 - 2 * u);
    let a = r - Math.sin(inc) * PINZA, b = y - Math.cos(inc) * PINZA - ALTO;
    const D = limita(Math.hypot(a, b), 1.05, L1 + L2 - .02), hacia = Math.atan2(a, b);
    const h = limita(hacia - Math.acos(limita((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)), -1.1, 1.5);
    const c = Math.PI - Math.acos(limita((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
    const k = 1 - Math.exp(-d * 5.5);
    q.giro += (giro - q.giro) * k; q.h += (h - q.h) * k; q.c += (c - q.c) * k; q.m += (inc - h - c - q.m) * k; cierre += (cerrar - cierre) * (1 - Math.exp(-d * 14));
    torre.rotation.y = q.giro; hombro.rotation.x = q.h; codo.rotation.x = q.c; muneca.rotation.x = q.m;
    for (const f of dedos) f.position.x = f.userData.l * (.54 - (toma || objetivo ? .15 : .42) * cierre);
  }
  const apunta = e => {
    const c = lienzo.getBoundingClientRect(); raton.set((e.clientX - c.left) / c.width * 2 - 1, 1 - (e.clientY - c.top) / c.height * 2);
    rayo.setFromCamera(raton, cam); if (!rayo.ray.intersectPlane(plano, destino)) return;
    ultimo = performance.now(); if (!objetivo && !toma) meta.copy(destino);
  };
  const enlace = e => e.target.closest?.('a');
  portada.addEventListener('pointermove', e => { if (!soltar) apunta(e); lienzo.style.cursor = toma || objetivo ? 'grabbing' : cerca() ? 'grab' : ''; }, { passive: true });
  portada.addEventListener('pointerdown', e => {
    if (enlace(e)) return; soltar = false; apunta(e); abajo = performance.now(); dedo = true;
    if (!toma) { objetivo = cerca() || null; if (!objetivo) cerrar = 1; }
  }, { passive: true });
  // Con el dedo sobre un cubo se arrastra el cubo; en el resto de la portada se desplaza la página
  portada.addEventListener('touchstart', e => { const t = e.touches[0]; if (enlace(e)) return; apunta(t); if (cerca()) e.preventDefault(); }, { passive: false });
  addEventListener('pointerup', () => {
    if (!dedo) return; dedo = false;
    if (toma) soltar = true; else if (objetivo) { if (performance.now() - abajo > 350) { objetivo = null; cerrar = 0; } } else cerrar = 0; // un toque corto deja el cubo en la pinza
  });
  addEventListener('pointercancel', () => { dedo = false; if (!toma && !objetivo) cerrar = 0; });

  let visible = true, previo = 0, id = 0;
  function cuadro(t) {
    id = 0; const d = Math.min(.05, (t - previo) / 1000 || .016); previo = t;
    if (t - ultimo > 3500 && !quieto && !toma && !objetivo) reposo(t / 1000);
    moverCubos(d); resolver(d); render.render(escena, cam); seguir();
  }
  function seguir() { if (visible && !document.hidden && !id) id = requestAnimationFrame(cuadro); }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; seguir(); }).observe(portada);
  document.addEventListener('visibilitychange', seguir);
  new ResizeObserver(() => { medir(); if (quieto) reposo(0); }).observe(portada);
  lienzo.cubos = () => cubos.map(c => { aux.copy(c.p).add(robot.position).project(cam); return { x: (aux.x + 1) / 2 * ancho, y: (1 - aux.y) / 2 * alto, alto: +c.p.y.toFixed(2) }; }); // posición en pantalla, para las pruebas
  medir(); reposo(0); for (let i = 0; i < 60; i++) resolver(.05); seguir();
}
