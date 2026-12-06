import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

export { THREE };

// Brand palette, softened for pictures.
export const C = {
  ink: 0x182020,
  paper: 0xf1e8d4,
  paperEdge: 0xd9ccb0,
  sheet: 0xfbfaf6,
  blue: 0x8fa8d8,
  sage: 0x93c3a2,
  tan: 0xdcc49a,
  grey: 0xb8b8b4,
  blush: 0xeab0a6,
  violet: 0xb3a4d0,
  accent: 0x2f6b58,
  bronze: 0xc07a32,
  gold: 0xe7b54e,
  red: 0xd0564a,
  wood: 0xa8703f,
  white: 0xffffff,
  sky: 0xa9cbe8,
  cloud: 0x9ea3a8,
};

// Three flat tones: shadow, mid, lit.
const grad = (() => {
  const d = new Uint8Array([120, 120, 120, 255, 200, 200, 200, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

export const toon = (color) => new THREE.MeshToonMaterial({ color, gradientMap: grad });

// Ink outline: an inside-out hull pushed out along smoothed normals by a constant width on screen.
const outlineMat = (w) =>
  new THREE.ShaderMaterial({
    uniforms: { w: { value: w } },
    vertexShader: `uniform float w; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vec3 n = normalize(normalMatrix*normal); mv.xyz += n*w; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `void main(){ gl_FragColor = vec4(0.094,0.125,0.125,1.0); }`,
    side: THREE.BackSide,
  });

const hullCache = new WeakMap();
function hullOf(geo) {
  if (hullCache.has(geo)) return hullCache.get(geo);
  const g = geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== "position") g.deleteAttribute(k);
  const m = mergeVertices(g, 1e-3);
  m.computeVertexNormals();
  hullCache.set(geo, m);
  return m;
}

/** A mesh with toon shading and an ink outline. */
export function part(geo, color, { w = 0.028, outline = true } = {}) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, typeof color === "number" ? toon(color) : color);
  g.add(m);
  if (outline) g.add(new THREE.Mesh(hullOf(geo), outlineMat(w)));
  return g;
}

export const rbox = (x, y, z, r = 0.08, seg = 4) => new RoundedBoxGeometry(x, y, z, seg, Math.min(r, x / 2 - 1e-3, y / 2 - 1e-3, z / 2 - 1e-3));
export const ball = (r, s = 20) => new THREE.SphereGeometry(r, s, Math.round(s * 0.75));
export const cyl = (r1, r2, h, s = 24) => new THREE.CylinderGeometry(r1, r2, h, s);

export function at(obj, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
  obj.position.set(x, y, z);
  obj.rotation.set(rx, ry, rz);
  return obj;
}

/** Place by screen: sx to the right, sv toward the viewer. */
export const sp = (sx, y, sv) => [(sx + sv) / Math.SQRT2, y, (sv - sx) / Math.SQRT2];
/** Facing the viewer, turned by `t` toward screen right (negative: left). */
export const face = (t = 0) => Math.PI / 4 + t;
export function put(obj, [x, y, z], ry = face(), rx = 0, rz = 0) {
  return at(obj, x, y, z, ry, rx, rz);
}

/** The paper board everything stands on. */
export function board(w = 3.05, d = 3.05) {
  return at(part(rbox(w, 0.22, d, 0.06), C.paper, { w: 0.03 }), 0, -0.11, 0);
}

/**
 * The mascot: a soft cube with a nub on top and googly eyes. `look` moves the pupils,
 * `lids` closes the eyes from above (0 to 1), `brows` tilts two brows (radians, + is worried).
 */
export function blob(color, { s = 1, look = [0, 0], lids = 0, brows = null, mouth = null, squash = 1 } = {}) {
  const g = new THREE.Group();
  const body = part(rbox(1, 0.88 * squash, 0.92, 0.34, 5), color);
  at(body, 0, 0.44 * squash, 0);
  g.add(body);
  g.add(at(part(ball(0.13, 14), color), 0.18, 0.88 * squash + 0.02, -0.05));
  for (const sx of [-1, 1]) {
    const eye = new THREE.Group();
    eye.add(part(ball(0.15, 18), C.white, { w: 0.022 }));
    eye.add(at(new THREE.Mesh(ball(0.075, 12), new THREE.MeshBasicMaterial({ color: C.ink })), 0.06 * look[0], 0.06 * look[1], 0.105));
    if (lids > 0) {
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.158, 18, 12, 0, Math.PI * 2, 0, Math.PI * lids * 0.62), toon(color));
      lid.rotation.x = 0.5;
      eye.add(lid);
    }
    at(eye, sx * 0.2, 0.5 * squash, 0.43);
    g.add(eye);
    if (brows !== null) {
      const b = new THREE.Mesh(rbox(0.2, 0.045, 0.04, 0.02), new THREE.MeshBasicMaterial({ color: C.ink }));
      at(b, sx * 0.2, 0.71 * squash, 0.46, 0, 0, -sx * brows);
      g.add(b);
    }
  }
  if (mouth) {
    const arc = mouth === "smile" ? Math.PI : Math.PI;
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.022, 6, 16, arc), new THREE.MeshBasicMaterial({ color: C.ink }));
    at(t, 0, mouth === "smile" ? 0.3 : 0.24, 0.47, 0, 0, mouth === "smile" ? Math.PI : 0);
    g.add(t);
  }
  g.scale.setScalar(s);
  return g;
}

export function heart(color = C.red, size = 0.5) {
  const s = new THREE.Shape();
  const k = size;
  s.moveTo(0, -0.5 * k);
  s.bezierCurveTo(-0.15 * k, -0.35 * k, -0.55 * k, -0.1 * k, -0.5 * k, 0.15 * k);
  s.bezierCurveTo(-0.45 * k, 0.45 * k, -0.08 * k, 0.48 * k, 0, 0.22 * k);
  s.bezierCurveTo(0.08 * k, 0.48 * k, 0.45 * k, 0.45 * k, 0.5 * k, 0.15 * k);
  s.bezierCurveTo(0.55 * k, -0.1 * k, 0.15 * k, -0.35 * k, 0, -0.5 * k);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.12 * k, bevelEnabled: true, bevelThickness: 0.06 * k, bevelSize: 0.05 * k, bevelSegments: 3, curveSegments: 16 });
  geo.center();
  return part(geo, color);
}

/** A speech bubble: a soft slab with a tail. */
export function bubble(w = 1, h = 0.62, color = C.sheet) {
  const g = new THREE.Group();
  g.add(part(rbox(w, h, 0.16, 0.14), color));
  const tail = part(new THREE.ConeGeometry(0.1, 0.26, 4), color);
  at(tail, -w * 0.25, -h / 2 - 0.08, 0, 0, 0, 0.5);
  tail.rotation.z = Math.PI + 0.45;
  g.add(tail);
  return g;
}

/** Render the scene with an isometric camera to a transparent canvas, framing `fit` world units. */
export function render(scene, { fit = 6.2, target = [0, 0.7, 0], size = 1024 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(size, size);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.body.appendChild(renderer.domElement);
  const h = fit / 2;
  const cam = new THREE.OrthographicCamera(-h, h, h, -h, 0.1, 100);
  cam.position.set(target[0] + 10, target[1] + 8.2, target[2] + 10);
  cam.lookAt(...target);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe8e0cc, 1.55));
  const sun = new THREE.DirectionalLight(0xffffff, 1.9);
  sun.position.set(-4, 9, 6);
  scene.add(sun);
  renderer.render(scene, cam);
  window.done = true;
}
