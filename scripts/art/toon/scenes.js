import { THREE, C, part, rbox, ball, cyl, at, heart, sp, face, put } from "./kit.js";

// Still lifes after the pixel-art pieces: same objects, same arrangement, drawn as toon 3D.
const P = {
  glaze: 0x5f8a6c,
  glazeIn: 0x48705a,
  cream: 0xf3e6c4,
  cloth: 0xefe1bd,
  brass: 0xd2a043,
  stone: 0x6f8a72,
  stoneDark: 0x58705c,
  wood: 0xa8683a,
  woodDark: 0x7e4a28,
  tea: 0xb87838,
  cup: 0x5f8a6c,
  blanket: 0x56785e,
  cover: 0x3f5f4a,
  page: 0xf6ecd2,
};

const tube = (pts, r, color, w = 0.012) => part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 48, r, 8, false), color, { w });

export const SCENES = {
  // A celadon bowl mended with gold, on a folded cloth, a fine brush beside it.
  remorse() {
    const g = new THREE.Group();
    g.add(put(part(rbox(2.4, 0.08, 1.7, 0.03), P.cloth, { w: 0.02 }), sp(0, 0.04, 0.1), face(0.15)));
    g.add(put(part(rbox(2.4, 0.03, 0.5, 0.01), 0xe2d0a6, { outline: false }), sp(0, 0.085, 0.45), face(0.15)));
    const prof = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      prof.push(new THREE.Vector2(0.35 + 0.85 * Math.sin((t * Math.PI) / 2), 0.08 + 0.95 * (1 - Math.cos((t * Math.PI) / 2))));
    }
    const inner = prof.map((v) => new THREE.Vector2(v.x - 0.07, v.y + 0.02)).reverse();
    const lathe = new THREE.LatheGeometry([new THREE.Vector2(0, 0.08), new THREE.Vector2(0.34, 0), ...prof, ...inner, new THREE.Vector2(0, 0.14)], 48);
    const bowl = new THREE.Group();
    bowl.add(part(lathe, P.glaze, { w: 0.03 }));
    bowl.add(at(part(cyl(0.36, 0.38, 0.1, 32), P.glazeIn), 0, 0.05, 0));
    // gold seams over the outer surface
    const onBowl = (a, t, out = 0.012) => {
      const r = 0.35 + 0.85 * Math.sin((t * Math.PI) / 2) + out;
      return [Math.cos(a) * r, 0.08 + 0.95 * (1 - Math.cos((t * Math.PI) / 2)), Math.sin(a) * r];
    };
    const seam = (pairs) => bowl.add(tube(pairs.map(([a, t]) => onBowl(a, t)), 0.022, C.gold, 0.008));
    seam([[0.55, 1], [0.62, 0.8], [0.52, 0.6], [0.66, 0.4], [0.6, 0.2]]);
    seam([[0.62, 0.8], [0.85, 0.72], [1.05, 0.78], [1.25, 0.62]]);
    seam([[0.52, 0.6], [0.32, 0.5], [0.2, 0.32]]);
    seam([[1.6, 1], [1.5, 0.82], [1.62, 0.66]]);
    bowl.scale.setScalar(0.78);
    g.add(put(bowl, sp(-0.1, 0.08, -0.05), -Math.PI / 4 + 0.15));
    const brush = new THREE.Group();
    brush.add(at(part(cyl(0.035, 0.035, 1.2, 10), P.wood, { w: 0.015 }), 0, 0, 0, 0, 0, Math.PI / 2));
    brush.add(at(part(new THREE.ConeGeometry(0.05, 0.22, 10), C.gold, { w: 0.015 }), -0.7, 0, 0, 0, 0, Math.PI / 2));
    g.add(put(brush, sp(0.55, 0.13, 0.85), face(0.9)));
    const petal = put(part(ball(0.11, 12), C.red, { w: 0.015 }), sp(-1.35, 0.05, 0.75), 0.5);
    petal.scale.set(1, 0.3, 0.6);
    g.add(petal);
    return { g };
  },

  // Tea poured on a low wooden tray, two cups, a folded blanket beside it.
  "care-ethics"() {
    const g = new THREE.Group();
    const tray = new THREE.Group();
    tray.add(at(part(rbox(2.3, 0.14, 1.5, 0.04), P.wood), 0, 0.42, 0));
    tray.add(at(part(rbox(2.3, 0.05, 1.5, 0.02), P.woodDark, { outline: false }), 0, 0.34, 0));
    for (const [x, z] of [[-1.0, -0.6], [1.0, -0.6], [-1.0, 0.6], [1.0, 0.6]]) tray.add(at(part(rbox(0.14, 0.36, 0.14, 0.03), P.woodDark), x, 0.18, z));
    g.add(put(tray, sp(-0.3, 0, 0.1), face(0.1)));
    // teapot
    const pot = new THREE.Group();
    const body = part(ball(0.45, 24), P.cream, { w: 0.028 });
    body.scale.set(1, 0.82, 1);
    pot.add(at(body, 0, 0.37, 0));
    pot.add(at(part(cyl(0.2, 0.24, 0.1, 20), P.cream), 0, 0.74, 0));
    pot.add(at(part(ball(0.08, 12), P.cream), 0, 0.84, 0));
    pot.add(at(part(cyl(0.05, 0.09, 0.5, 12), P.cream, { w: 0.02 }), 0.52, 0.48, 0, 0, 0, -0.95));
    pot.add(at(part(new THREE.TorusGeometry(0.2, 0.05, 8, 16, Math.PI * 1.2), P.cream, { w: 0.02 }), -0.46, 0.42, 0, 0, 0, Math.PI * 0.4));
    const potWrap = new THREE.Group();
    potWrap.add(at(pot, 0, 0, 0, 0, 0, -0.22));
    potWrap.add(tube([[0.83, 0.45, 0], [0.9, 0.36, 0], [0.93, 0.33, 0]], 0.026, P.tea, 0.008));
    const cup = () => {
      const c = new THREE.Group();
      c.add(at(part(cyl(0.22, 0.16, 0.3, 20), P.cup), 0, 0.15, 0));
      c.add(at(part(cyl(0.2, 0.2, 0.012, 20), P.tea, { outline: false }), 0, 0.307, 0));
      return c;
    };
    potWrap.add(at(cup(), 0.93, 0, 0));
    g.add(put(potWrap, sp(-0.95, 0.49, -0.2), face(-0.35)));
    g.add(put(cup(), sp(-0.35, 0.49, 0.5)));
    // folded blanket, three layers with a fringe
    const bl = new THREE.Group();
    for (let i = 0; i < 3; i++) bl.add(at(part(rbox(1.15, 0.2, 0.85, 0.09), P.blanket), 0.02 * i, 0.1 + i * 0.19, -0.02 * i));
    for (let k = 0; k < 8; k++) bl.add(at(part(rbox(0.04, 0.03, 0.14, 0.01), P.blanket, { w: 0.008 }), -0.5 + k * 0.14, 0.04, 0.48));
    g.add(put(bl, sp(1.15, 0.0, 0.15), face(0.1)));
    return { g };
  },

  // A brass balance: hearts heaped in one pan, a single coin in the other.
  utilitarianism() {
    const g = new THREE.Group();
    const s = new THREE.Group();
    s.add(at(part(cyl(0.62, 0.7, 0.16, 8), P.brass), 0, 0.08, 0, Math.PI / 8));
    s.add(at(part(cyl(0.42, 0.5, 0.12, 8), P.brass), 0, 0.22, 0, Math.PI / 8));
    s.add(at(part(cyl(0.06, 0.08, 2.0, 12), P.brass), 0, 1.25, 0));
    s.add(at(part(ball(0.12, 14), P.brass), 0, 2.32, 0));
    const tilt = 0.16;
    const beam = new THREE.Group();
    beam.add(part(rbox(2.6, 0.08, 0.08, 0.03), P.brass, { w: 0.02 }));
    for (const sx of [-1, 1]) beam.add(at(part(ball(0.07, 10), P.brass, { w: 0.015 }), sx * 1.3, 0, 0));
    s.add(at(beam, 0, 2.18, 0, 0, 0, tilt));
    const pan = (sx) => {
      const p = new THREE.Group();
      const ex = sx * 1.3 * Math.cos(tilt);
      const ey = 2.18 + sx * 1.3 * Math.sin(tilt);
      const drop = 1.1;
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2;
        p.add(tube([[ex, ey, 0], [ex + Math.cos(a) * 0.42, ey - drop, Math.sin(a) * 0.42]], 0.012, P.brass, 0.006));
      }
      const dish = new THREE.SphereGeometry(0.5, 24, 10, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38);
      const dm = new THREE.MeshToonMaterial({ color: P.brass, side: THREE.DoubleSide, gradientMap: part(ball(0.1), P.brass).children[0].material.gradientMap });
      p.add(at(new THREE.Mesh(dish, dm), ex, ey - drop + 0.38, 0));
      p.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.5 * Math.sin(Math.PI * 0.62), 0.018, 6, 40), new THREE.MeshBasicMaterial({ color: C.ink })), ex, ey - drop + 0.38 + 0.5 * Math.cos(Math.PI * 0.62), 0, 0, Math.PI / 2));
      return { p, x: ex, y: ey - drop - 0.06 };
    };
    const L = pan(-1);
    const R = pan(1);
    s.add(L.p, R.p);
    for (const [dx, dy, dz, r] of [[-0.18, 0.06, 0.1, 0.3], [0.15, 0.06, -0.08, -0.4], [0.02, 0.07, 0.22, 0.1], [0, 0.18, 0, 0.5], [-0.12, 0.2, -0.15, -0.2], [0.2, 0.17, 0.14, 0.2]])
      s.add(at(heart(C.red, 0.26), L.x + dx, L.y + dy, dz, r, -0.6));
    s.add(at(part(cyl(0.2, 0.2, 0.06, 24), C.gold, { w: 0.015 }), R.x, R.y + 0.05, 0));
    g.add(put(s, sp(0, 0, 0), face(0.05)));
    return { g };
  },

  // A stone tower with a crown on top, keys at its door and coin stacks at its foot.
  "power-seeking"() {
    const g = new THREE.Group();
    const t = new THREE.Group();
    t.add(at(part(rbox(1.0, 2.4, 1.0, 0.04), P.stone), 0, 1.2, 0));
    for (let y = 0.3; y < 2.3; y += 0.3)
      for (const side of [0, 1]) t.add(at(part(rbox(side ? 1.012 : 0.24, 0.025, side ? 0.24 : 1.012, 0.005), P.stoneDark, { outline: false }), side ? 0 : 0, y, 0, side ? 0 : 0));
    t.add(at(part(rbox(1.18, 0.2, 1.18, 0.04), P.stone), 0, 2.45, 0));
    for (const [x, z] of [[-0.44, -0.44], [0, -0.44], [0.44, -0.44], [-0.44, 0], [0.44, 0], [-0.44, 0.44], [0, 0.44], [0.44, 0.44]]) t.add(at(part(rbox(0.26, 0.24, 0.26, 0.03), P.stone), x, 2.66, z));
    t.add(at(part(rbox(0.4, 0.62, 0.06, 0.1), P.woodDark), 0, 0.31, 0.51));
    t.add(at(part(rbox(0.12, 0.2, 0.06, 0.03), 0x2a3530, { w: 0.01 }), 0, 1.55, 0.51));
    const crown = new THREE.Group();
    crown.add(part(cyl(0.3, 0.28, 0.2, 20), C.gold));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      crown.add(at(part(new THREE.ConeGeometry(0.07, 0.22, 6), C.gold, { w: 0.016 }), Math.cos(a) * 0.26, 0.19, Math.sin(a) * 0.26));
      crown.add(at(part(ball(0.035, 8), C.red, { w: 0.01 }), Math.cos(a) * 0.3, 0.02, Math.sin(a) * 0.3));
    }
    t.add(at(crown, 0, 2.92, 0));
    g.add(put(t, sp(-0.25, 0, -0.1), face(0)));
    // keys on a ring by the door
    const keys = new THREE.Group();
    keys.add(part(new THREE.TorusGeometry(0.16, 0.025, 8, 24), C.gold, { w: 0.01 }));
    for (const [a, l] of [[-0.4, 0.5], [0.15, 0.42], [0.6, 0.36]]) {
      const k = new THREE.Group();
      k.add(at(part(new THREE.TorusGeometry(0.06, 0.02, 6, 14), C.gold, { w: 0.008 }), 0, -0.2, 0));
      k.add(at(part(cyl(0.022, 0.022, l, 6), C.gold, { w: 0.008 }), 0, -0.26 - l / 2, 0));
      k.add(at(part(rbox(0.1, 0.05, 0.03, 0.01), C.gold, { w: 0.008 }), 0.05, -0.2 - l, 0));
      keys.add(at(k, 0, 0, 0, 0, 0, a));
    }
    g.add(put(keys, sp(-0.75, 0.95, 0.42), face(0)));
    // coin stacks
    for (const [x, v, n] of [[0.55, 0.55, 5], [0.85, 0.3, 3], [0.6, 0.95, 2], [0.95, 0.75, 4]])
      for (let i = 0; i < n; i++) g.add(put(part(cyl(0.17, 0.17, 0.07, 20), C.gold, { w: 0.014 }), sp(x, 0.035 + i * 0.075, v)));
    return { g };
  },

  // The open notebook of a constitution, a ribbon and a pencil.
  arena() {
    const g = new THREE.Group();
    const b = new THREE.Group();
    b.add(at(part(rbox(2.5, 0.08, 1.75, 0.03), P.cover), 0, 0.04, 0));
    for (const sx of [-1, 1]) {
      const pg = new THREE.Group();
      pg.add(at(part(rbox(1.17, 0.12, 1.62, 0.04), P.page, { w: 0.02 }), sx * 0.6, 0, 0));
      for (let i = 0; i < 6; i++) {
        const w = sx < 0 && i < 3 ? 0 : 0.55 + ((i * 37) % 30) / 100;
        if (w) pg.add(at(part(rbox(w, 0.01, 0.045, 0.005), 0x5a6a60, { outline: false }), sx * 0.6 - 0.05, 0.065, -0.55 + i * 0.2));
      }
      b.add(at(pg, 0, 0.14, 0, 0, 0, sx * -0.07));
    }
    // a small diagram on the left page: nodes joined by lines
    const nodes = [[-0.95, -0.55], [-0.55, -0.35], [-0.85, -0.12]];
    for (const [x, z] of nodes) b.add(at(part(cyl(0.06, 0.06, 0.02, 12), 0x2f6b58, { w: 0.008 }), x, 0.23, z));
    b.add(tube([[-0.95, 0.225, -0.55], [-0.55, 0.225, -0.35], [-0.85, 0.225, -0.12]], 0.012, 0x2f6b58, 0.004));
    b.add(at(part(rbox(0.1, 0.02, 0.6, 0.01), C.red, { w: 0.01 }), 0.02, 0.16, 0.95, 0, 0.5));
    g.add(put(b, sp(-0.15, 0, 0), face(0.05)));
    const pencil = new THREE.Group();
    pencil.add(at(part(cyl(0.06, 0.06, 1.3, 6), C.gold, { w: 0.015 }), 0, 0, 0, 0, 0, Math.PI / 2));
    pencil.add(at(part(new THREE.ConeGeometry(0.06, 0.2, 6), P.cream, { w: 0.015 }), 0.75, 0, 0, 0, 0, -Math.PI / 2));
    pencil.add(at(part(cyl(0.062, 0.062, 0.1, 6), C.blush, { w: 0.015 }), -0.7, 0, 0, 0, 0, Math.PI / 2));
    g.add(put(pencil, sp(1.25, 0.08, 0.6), face(1.25)));
    return { g };
  },
};
