/* Brazo robótico de la portada. Sigue el puntero con cinemática inversa:
   giro de la base + triángulo hombro-codo resuelto con el teorema del coseno. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, ShadowMaterial, PlaneGeometry,
  CylinderGeometry, Shape, ExtrudeGeometry, TubeGeometry, CatmullRomCurve3, Vector3, Vector2, Plane, Raycaster,
  HemisphereLight, DirectionalLight, PCFShadowMap, SRGBColorSpace, NeutralToneMapping, PMREMGenerator,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const L1 = 2.5, L2 = 2.15, PINZA = 1.12, ALTO = 1.5; // largos de brazo, antebrazo y pinza; altura del hombro
const limita = (v, a, b) => Math.min(b, Math.max(a, v));

export function brazo(lienzo, portada) {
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
  pieza(cil(.23, .23, .07), metal, mano); pieza(new RoundedBoxGeometry(.78, .2, .34, 4, .05), negro, mano, [0, .12, 0]);
  const dedos = [-1, 1].map(l => { const d = new Group(); mano.add(d);
    pieza(new RoundedBoxGeometry(.12, .34, .26, 3, .03), claro, d, [0, .36, 0]); pieza(new RoundedBoxGeometry(.1, .3, .22, 3, .03), claro, d, [-l * .03, .6, 0]);
    pieza(new RoundedBoxGeometry(.035, .24, .2, 2, .012), goma, d, [-l * .095, .6, 0]); d.userData.l = l; return d; });

  const suelo = new Mesh(new PlaneGeometry(60, 60), new ShadowMaterial({ opacity: .3, color: 0x5a1200 })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; escena.add(suelo);

  // Encuadre: a la derecha del texto en pantallas anchas, debajo en las estrechas
  let ancho = 1, alto = 1, movil = false;
  function medir() {
    ancho = portada.clientWidth; alto = portada.clientHeight; movil = ancho < 1000;
    render.setPixelRatio(Math.min(devicePixelRatio, 2)); render.setSize(ancho, alto, false);
    cam.aspect = ancho / alto; cam.position.set(0, 3.7, movil ? 21 : 15.5); cam.lookAt(0, movil ? 4.4 : 2.55, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const w = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z * cam.aspect;
    robot.position.x = movil ? w * .1 : w * .2; sol.position.x = robot.position.x - 5; sol.target.position.set(robot.position.x, 1, 0);
  }

  const plano = new Plane(new Vector3(0, 0, 1), -2.3), rayo = new Raycaster(), raton = new Vector2(), meta = new Vector3(), v = new Vector3();
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ultimo = -1e9, cerrar = 0, cierre = 0;
  const reposo = t => meta.set(robot.position.x - 2.1 + Math.sin(t * .55) * 1.1, 3 + Math.sin(t * .83) * .75, 2.3);
  const q = { giro: -.6, h: .1, c: 1.6, m: .6 };

  function resolver(d) {
    v.copy(meta).sub(robot.position);
    const r = Math.max(.9, Math.hypot(v.x, v.z)), y = limita(v.y, .55, 6);
    const giro = limita(Math.atan2(v.x, v.z), -2, 2);
    // La pinza mira hacia afuera; más inclinada hacia abajo cuanto más baja está la meta
    const inc = limita(1.72 + (2.6 - y) * .3, .8, 2.6);
    let a = r - Math.sin(inc) * PINZA, b = y - Math.cos(inc) * PINZA - ALTO;
    const D = limita(Math.hypot(a, b), 1.05, L1 + L2 - .02), hacia = Math.atan2(a, b);
    const h = limita(hacia - Math.acos(limita((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)), -1.1, 1.5);
    const c = Math.PI - Math.acos(limita((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
    const k = 1 - Math.exp(-d * 5.5);
    q.giro += (giro - q.giro) * k; q.h += (h - q.h) * k; q.c += (c - q.c) * k; q.m += (inc - h - c - q.m) * k; cierre += (cerrar - cierre) * (1 - Math.exp(-d * 14));
    torre.rotation.y = q.giro; hombro.rotation.x = q.h; codo.rotation.x = q.c; muneca.rotation.x = q.m;
    for (const f of dedos) f.position.x = f.userData.l * (.28 - .16 * cierre);
  }
  const apunta = e => {
    const c = lienzo.getBoundingClientRect(); raton.set((e.clientX - c.left) / c.width * 2 - 1, 1 - (e.clientY - c.top) / c.height * 2);
    rayo.setFromCamera(raton, cam); if (rayo.ray.intersectPlane(plano, meta)) ultimo = performance.now();
  };
  portada.addEventListener('pointermove', apunta, { passive: true });
  portada.addEventListener('pointerdown', e => { apunta(e); cerrar = 1; }, { passive: true });
  addEventListener('pointerup', () => { cerrar = 0; }); addEventListener('pointercancel', () => { cerrar = 0; });

  let visible = true, previo = 0, id = 0;
  function cuadro(t) {
    id = 0; const d = Math.min(.05, (t - previo) / 1000 || .016); previo = t;
    if (t - ultimo > 3500 && !quieto) reposo(t / 1000);
    resolver(d); render.render(escena, cam); seguir();
  }
  function seguir() { if (visible && !document.hidden && !id) id = requestAnimationFrame(cuadro); }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; seguir(); }).observe(portada);
  document.addEventListener('visibilitychange', seguir);
  new ResizeObserver(() => { medir(); if (quieto) reposo(0); }).observe(portada);
  medir(); reposo(0); for (let i = 0; i < 60; i++) resolver(.05); seguir();
}
