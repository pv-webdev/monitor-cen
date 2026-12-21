// 30 days of prices for the 5 biggest movers glow as ribbons inside the hero card and swing round as you scroll.
// Nothing is drawn once the card is off screen.
import * as THREE from "./vendor/three.js";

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
  host.append(canvas);
  host.closest(".glass").classList.add("is-3d");
  const perf3d = window.perf3d;
  renderer.setPixelRatio(perf3d.dpr());
  scene = new THREE.Scene();
  const FOV = 34, LANES_W = 11.5;
  camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  lanes = new THREE.Group();
  scene.add(lanes);
  build();
  addEventListener("monitor:series", build); // a new language reloads the workbook

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = LANES_W / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * camera.aspect); // the lanes fill the width
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(host);
  resize();
  perf3d.onLite(() => { renderer.setPixelRatio(1); resize(); });

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = new THREE.Vector2();
  addEventListener("pointermove", e => pointer.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5), { passive: true });
  const pace = reduce ? 0.6 : 1; // calmer, not frozen, with reduced motion
  let t = 0, last = performance.now();
  const frame = now => {
    t += Math.min(0.05, (now - last) / 1000) * pace;
    last = now;
    const y = window.scroll3d?.y ?? scrollY;
    const hp = THREE.MathUtils.clamp(y / (innerHeight * 0.9), 0, 1);
    lanes.rotation.x += (0.38 + pointer.y * 0.1 + hp * 0.5 - lanes.rotation.x) * 0.06;
    lanes.rotation.y += (-0.6 + Math.sin(t * 0.18) * 0.3 + pointer.x * 0.45 + hp * 1.4 - lanes.rotation.y) * 0.05;
    hover(hp);
    renderer.render(scene, camera);
  };
  new IntersectionObserver(([e]) => {
    last = performance.now();
    renderer.setAnimationLoop(e.isIntersecting ? frame : null);
    if (!e.isIntersecting) tip.hidden = true;
  }).observe(host);
}

// hover a ribbon: a bright dot rides along it and a tooltip names the product, the day and the price
const tip = Object.assign(document.createElement("div"), { className: "tip3d", hidden: true });
document.body.append(tip);
const ndc = new THREE.Vector2(9, 9), caster = new THREE.Raycaster();
addEventListener("pointermove", e => {
  if (!renderer) return;
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  tip.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 16}px)`;
}, { passive: true });
let tipKey = "";
function hover(hp) {
  if (!geom || hp > 0.4) { marker && (marker.visible = false); tip.hidden = true; tipKey = ""; return; }
  caster.setFromCamera(ndc, camera);
  const hit = Math.max(Math.abs(ndc.x), Math.abs(ndc.y)) <= 1 && caster.intersectObjects(curtains, false)[0];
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
  tip.innerHTML = `<b style="color:${colors[i]}">${esc(cur)}${window.num2(v)}</b><span>${esc(names[i])}</span><span>${day}</span>`;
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
