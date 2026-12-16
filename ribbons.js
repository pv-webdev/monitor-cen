// Page-wide 3D. 30 days of prices for the 5 biggest movers glow as ribbons pinned to the hero card and swing round
// as you scroll; a field of data points drifts in depth through the rest of the page.
// The layer sits above the page (screen blend), because the hero photo would hide a layer behind it.
import * as THREE from "three";

const host = document.querySelector("[data-ribbons]");
if (host) {
  if (window.monitorSeries) start(host);
  else addEventListener("monitor:series", () => start(host), { once: true });
}

let renderer, scene, camera, lanes, curtains = [], marker, geom = null;

function start(host) {
  const canvas = document.createElement("canvas");
  canvas.className = "scene3d";
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    host.remove(); // no WebGL: the flat SVG chart stays
    return;
  }
  document.body.append(canvas);
  host.closest(".glass").classList.add("is-3d");
  const perf3d = window.perf3d;
  renderer.setPixelRatio(perf3d.dpr());
  scene = new THREE.Scene();
  const FOV = 34, CAM_Z = 14;
  camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  camera.position.z = CAM_Z;
  lanes = new THREE.Group();
  scene.add(lanes);
  build();
  addEventListener("monitor:series", build); // a new language reloads the workbook

  // data points through the page: amber and cyan, at many depths
  const narrow = matchMedia("(max-width: 640px)").matches;
  const N = narrow ? 500 : 1400;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), seed = new Float32Array(N);
  const palette = [new THREE.Color(0xffb547), new THREE.Color(0x5ee7ff), new THREE.Color(0xb9a6ff)];
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 30;
    pos[i * 3 + 1] = Math.random();           // 0..1 along the page height, placed in the shader
    pos[i * 3 + 2] = -16 + Math.random() * 14;
    palette[i % 3].toArray(col, i * 3);
    seed[i] = Math.random();
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  pg.setAttribute("color", new THREE.BufferAttribute(col, 3));
  pg.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  pg.setDrawRange(0, perf3d.count(N)); // light mode draws a share of the points
  const pu = { uTime: { value: 0 }, uTotal: { value: 1 }, uPixel: { value: renderer.getPixelRatio() } };
  scene.add(new THREE.Points(pg, new THREE.ShaderMaterial({
    uniforms: pu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    vertexShader: `uniform float uTime; uniform float uTotal; uniform float uPixel; attribute float aSeed; varying vec3 vC; varying float vA;
      void main() { vec3 p = position; p.y = 4.0 - p.y * uTotal + sin(uTime * 0.5 + aSeed * 30.0) * 0.3; p.x += cos(uTime * 0.3 + aSeed * 20.0) * 0.2;
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = (3.0 + aSeed * 6.0) * uPixel * (16.0 / -mv.z); vC = color; vA = 0.55 + 0.4 * sin(uTime * 2.0 + aSeed * 50.0); }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vC, smoothstep(0.5, 0.0, d) * vA); }`,
  })));

  const resize = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };
  addEventListener("resize", resize);
  resize();
  perf3d.onLite(() => { renderer.setPixelRatio(1); pu.uPixel.value = 1; pg.setDrawRange(0, perf3d.count(N)); resize(); });

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = new THREE.Vector2();
  addEventListener("pointermove", e => pointer.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5), { passive: true });
  const worldPerPx = () => (2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / innerHeight;
  const ray = new THREE.Vector3();
  const onPlane = (x, y) => {
    ray.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize();
    return camera.position.clone().addScaledVector(ray, -camera.position.z / ray.z);
  };
  const LANES_W = 11.5;
  const pace = reduce ? 0.6 : 1; // calmer, not frozen, with reduced motion
  let t = 0, last = performance.now();
  renderer.setAnimationLoop(now => {
    t += Math.min(0.05, (now - last) / 1000) * pace;
    last = now;
    const s = window.scroll3d || { y: scrollY, velocity: 0 };
    const k = worldPerPx();
    camera.position.x += (pointer.x * 0.8 - camera.position.x) * 0.05;
    camera.position.y = -s.y * k - pointer.y * 0.4;
    camera.lookAt(camera.position.x * 0.4, camera.position.y, 0);
    camera.updateMatrixWorld();
    pu.uTime.value = t;
    pu.uTotal.value = document.documentElement.scrollHeight * k;

    // ribbons pinned to the card; they swing round and recede while the hero scrolls away
    const r = host.getBoundingClientRect();
    const hp = THREE.MathUtils.clamp(s.y / (innerHeight * 0.9), 0, 1);
    const c = onPlane(r.left + r.width / 2, r.top + r.height / 2), l = onPlane(r.left, r.top + r.height / 2);
    lanes.position.copy(c).setZ(-hp * 2.5);
    lanes.scale.setScalar(((c.x - l.x) * 2) / LANES_W);
    lanes.rotation.x += (0.38 + pointer.y * 0.1 + hp * 0.5 - lanes.rotation.x) * 0.06;
    lanes.rotation.y += (-0.6 + Math.sin(t * 0.18) * 0.3 + pointer.x * 0.45 + hp * 1.4 - lanes.rotation.y) * 0.05;
    hover(hp);
    renderer.render(scene, camera);
  });
}

// hover a ribbon: a bright dot rides along it and a tooltip names the product, the day and the price
const tip = Object.assign(document.createElement("div"), { className: "tip3d", hidden: true });
document.body.append(tip);
const ndc = new THREE.Vector2(9, 9), caster = new THREE.Raycaster();
addEventListener("pointermove", e => {
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  tip.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 16}px)`;
}, { passive: true });
let tipKey = "";
function hover(hp) {
  if (!geom || hp > 0.4) { marker && (marker.visible = false); tip.hidden = true; tipKey = ""; return; }
  caster.setFromCamera(ndc, camera);
  const hit = caster.intersectObjects(curtains, false)[0];
  if (!hit) { marker.visible = false; tip.hidden = true; tipKey = ""; return; }
  const { series, names, dates, cur, colors } = window.monitorSeries;
  const i = hit.object.userData.lane, local = geom.inner.worldToLocal(hit.point.clone());
  const j = Math.round(THREE.MathUtils.clamp(local.x / geom.W + 0.5, 0, 1) * (geom.n - 1));
  const v = series[i][j];
  if (v === null || v === undefined) { marker.visible = false; tip.hidden = true; tipKey = ""; return; }
  marker.position.set((j / (geom.n - 1) - 0.5) * geom.W, 0.15 + ((v - geom.lo) / (geom.hi - geom.lo || 1)) * geom.H, (i - (series.length - 1) / 2) * geom.LANE);
  marker.material.color.set(colors[i]);
  marker.visible = true;
  const key = i + ":" + j;
  if (key === tipKey) return;
  tipKey = key;
  const lang = document.documentElement.lang;
  const day = new Intl.DateTimeFormat({ pl: "pl-PL", en: "en-GB", uk: "uk-UA", ru: "ru-RU" }[lang] || "pl-PL", { day: "numeric", month: "long" }).format(dates[j]);
  const esc = x => String(x).replace(/[&<>]/g, "");
  tip.innerHTML = `<b style="color:${colors[i]}">${esc(cur)}${v.toFixed(2)}</b><span>${esc(names[i])}</span><span>${day}</span>`;
  tip.hidden = false;
}

// frees GPU memory of a group being thrown away; shared geometries and materials are skipped
function disposeTree(root, keep = []) {
  root.traverse(o => {
    if (o.isSprite) { o.material.map?.dispose(); o.material.dispose(); return; } // sprites share one internal geometry
    if (o.geometry && !keep.includes(o.geometry)) o.geometry.dispose();
    for (const m of [].concat(o.material || [])) if (!keep.includes(m)) { m.map?.dispose(); m.dispose(); }
  });
}

function build() {
  const { series, colors } = window.monitorSeries;
  disposeTree(lanes); // a language switch rebuilds every ribbon
  lanes.clear();
  curtains = [];
  const all = series.flat().filter(v => v !== null);
  const lo = Math.min(...all), hi = Math.max(...all);
  const W = 9, H = 3.8, LANE = 1.05;
  const n = series[0].length;
  const inner = new THREE.Group();
  inner.position.y = -1.6; // centre the lanes vertically
  lanes.add(inner);
  geom = { inner, W, H, LANE, lo, hi, n };
  marker = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
  marker.visible = false;
  inner.add(marker);

  const pts = [];
  for (let j = 0; j < n; j += 7) { const x = (j / (n - 1) - 0.5) * W; pts.push(x, 0, -LANE * 2.8, x, 0, LANE * 2.8); }
  for (let i = -3; i <= 3; i++) pts.push(-W / 2, 0, (i + 0.5) * LANE, W / 2, 0, (i + 0.5) * LANE);
  const gg = new THREE.BufferGeometry();
  gg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  inner.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0x3a3784, transparent: true, opacity: 0.6 })));

  series.forEach((s, i) => {
    const z = (i - (series.length - 1) / 2) * LANE;
    const color = new THREE.Color(colors[i]);
    const p = [];
    s.forEach((v, j) => { if (v !== null) p.push(new THREE.Vector3((j / (n - 1) - 0.5) * W, 0.15 + ((v - lo) / (hi - lo || 1)) * H, z)); });
    if (p.length < 2) return;
    const curve = new THREE.CatmullRomCurve3(p, false, "centripetal");
    inner.add(new THREE.Mesh(new THREE.TubeGeometry(curve, p.length * 6, 0.055, 8, false), new THREE.MeshBasicMaterial({ color, toneMapped: false })));
    const pos = [], alpha = [];
    for (const q of curve.getPoints(p.length * 6)) { pos.push(q.x, q.y, q.z, q.x, 0, q.z); alpha.push(0.42, 0); }
    const idx = [];
    for (let k = 0; k < pos.length / 6 - 1; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const cg = new THREE.BufferGeometry();
    cg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    cg.setAttribute("alpha", new THREE.Float32BufferAttribute(alpha, 1));
    cg.setIndex(idx);
    const curtain = new THREE.Mesh(cg, new THREE.ShaderMaterial({
      uniforms: { uColor: { value: color } }, transparent: true, side: THREE.DoubleSide, depthWrite: false,
      vertexShader: "attribute float alpha; varying float vA; void main() { vA = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 uColor; varying float vA; void main() { gl_FragColor = vec4(uColor, vA); }",
    }));
    curtain.userData.lane = i;
    inner.add(curtain);
    curtains.push(curtain);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    dot.position.copy(p[p.length - 1]);
    inner.add(dot);
  });
}
