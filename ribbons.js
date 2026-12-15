// Hero 3D: 30 days of prices for the 5 biggest movers as glowing ribbons, one lane per product.
import * as THREE from "three";

const host = document.querySelector("[data-ribbons]");
if (host) {
  if (window.monitorSeries) start(host);
  else addEventListener("monitor:series", () => start(host), { once: true });
}

let renderer, scene, camera, world;

function start(host) {
  if (!renderer) {
    const canvas = document.createElement("canvas");
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      host.remove(); // no WebGL: the flat SVG chart stays
      return;
    }
    host.append(canvas);
    host.closest(".glass").classList.add("is-3d");
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0f0e33, 14, 26);
    camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    world = new THREE.Group();
    scene.add(world);
    const resize = () => {
      renderer.setSize(host.clientWidth, host.clientHeight, false);
      camera.aspect = host.clientWidth / host.clientHeight;
      camera.updateProjectionMatrix();
    };
    new ResizeObserver(resize).observe(host);
    resize();
    animate(host);
  }
  build();
  // a new language reloads the workbook; rebuild from the fresh series
  addEventListener("monitor:series", build);
}

function build() {
  const { series, colors } = window.monitorSeries;
  world.clear();
  const all = series.flat().filter(v => v !== null);
  const lo = Math.min(...all), hi = Math.max(...all);
  const W = 9, H = 3.8, LANE = 1.05;
  const n = series[0].length;

  // floor grid: one line per week, one per lane
  const pts = [];
  for (let j = 0; j < n; j += 7) { const x = (j / (n - 1) - 0.5) * W; pts.push(x, 0, -LANE * 2.8, x, 0, LANE * 2.8); }
  for (let i = -3; i <= 3; i++) pts.push(-W / 2, 0, (i + 0.5) * LANE, W / 2, 0, (i + 0.5) * LANE);
  const gg = new THREE.BufferGeometry();
  gg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  world.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0x3a3784, transparent: true, opacity: 0.6 })));

  series.forEach((s, i) => {
    const z = (i - (series.length - 1) / 2) * LANE;
    const color = new THREE.Color(colors[i]);
    const p = [];
    s.forEach((v, j) => { if (v !== null) p.push(new THREE.Vector3((j / (n - 1) - 0.5) * W, 0.15 + ((v - lo) / (hi - lo || 1)) * H, z)); });
    if (p.length < 2) return;
    // the line itself, as a glowing tube
    const curve = new THREE.CatmullRomCurve3(p, false, "centripetal");
    world.add(new THREE.Mesh(new THREE.TubeGeometry(curve, p.length * 6, 0.055, 8, false),
      new THREE.MeshBasicMaterial({ color, toneMapped: false })));
    // a translucent curtain from the line down to the floor gives each lane its volume
    const pos = [], alpha = [];
    for (const q of curve.getPoints(p.length * 6)) { pos.push(q.x, q.y, q.z, q.x, 0, q.z); alpha.push(0.42, 0); }
    const idx = [];
    for (let k = 0; k < pos.length / 6 - 1; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const cg = new THREE.BufferGeometry();
    cg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    cg.setAttribute("alpha", new THREE.Float32BufferAttribute(alpha, 1));
    cg.setIndex(idx);
    world.add(new THREE.Mesh(cg, new THREE.ShaderMaterial({
      uniforms: { uColor: { value: color } }, transparent: true, side: THREE.DoubleSide, depthWrite: false,
      vertexShader: "attribute float alpha; varying float vA; void main() { vA = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 uColor; varying float vA; void main() { gl_FragColor = vec4(uColor, vA); }",
    })));
    // today's price as a bright dot at the end of the lane
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    dot.position.copy(p[p.length - 1]);
    world.add(dot);
  });
}

function animate(host) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = new THREE.Vector2();
  addEventListener("pointermove", e => pointer.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5), { passive: true });
  const frame = now => {
    const t = now / 1000;
    const a = 0.55 + Math.sin(t * (reduce ? 0.1 : 0.18)) * 0.32 + pointer.x * 0.45; // slow orbit; slower, not frozen, with reduced motion
    camera.position.set(Math.sin(a) * 11.4, 4.8 - pointer.y * 1.5, Math.cos(a) * 11.4);
    camera.lookAt(0, 1.6, 0);
    renderer.render(scene, camera);
  };
  new IntersectionObserver(([e]) => renderer.setAnimationLoop(e.isIntersecting ? frame : null)).observe(host);
}
