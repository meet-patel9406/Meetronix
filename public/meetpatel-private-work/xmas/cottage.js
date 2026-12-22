import * as T from './vendor/three.module.min.js';

// Constructs a full, proper, snow-laden storybook Christmas cottage wrapped seamlessly around
// the existing interior room (which spans x: [0, 6], y: [0, 3], z: [-5, 3], with protruding
// room.json floor/ceil slabs out to x: [-1, 7], z: [-5.2, 3.0]).
// All exterior walls clear the real glowing living-room window at x: [1.45, 3.25], y: [0.85, 2.60], z = -5.16.
// Also adds proper fenced side yards, a stocked woodshed, and a cozy neighboring cottage on the left
// so standing anywhere on the front lawn shows a complete 360° winter neighborhood.

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  if (rx !== 1 || ry !== 1) {
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(rx, ry);
  }
  t.needsUpdate = true;
  return t;
}

function makeGable(width, height, depth) {
  const s = new T.Shape();
  s.moveTo(-width / 2, 0);
  s.lineTo(width / 2, 0);
  s.lineTo(0, height);
  s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  g.translate(0, 0, -depth / 2);
  g.userData.local = true;
  return g;
}

export function installCottage(root, glow) {
  const gWrap = new T.Group();
  gWrap.name = 'hero-cottage';
  root.add(gWrap);

  const geos = [];
  const mats = [];
  const texs = [];
  const trackG = (g) => { g.userData.local = true; geos.push(g); return g; };
  const trackM = (m) => { mats.push(m); return m; };
  const trackT = (t) => { texs.push(t); return t; };

  const box = trackG(new T.BoxGeometry(1, 1, 1));
  const cyl = trackG(new T.CylinderGeometry(1, 1, 1, 12));
  const cone = trackG(new T.ConeGeometry(1, 1, 12));
  const sph = trackG(new T.SphereGeometry(1, 10, 8));
  const torus = trackG(new T.TorusGeometry(1, 0.24, 8, 18));

  const add = (parent, g, m, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => {
    const mesh = new T.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    if (rx || ry || rz) mesh.rotation.set(rx, ry, rz);
    parent.add(mesh);
    return mesh;
  };

  // --- TEXTURES ---
  // Rich dark walnut / mahogany horizontal wood plank siding (for authentic cozy dark-wood cabin!)
  const sidingTex = trackT(makeCanvasTex(256, 256, (ctx, w, h) => {
    const planks = 14;
    const ph = h / planks;
    const rng = seeded(2026);
    for (let i = 0; i < planks; i++) {
      const shade = (rng() - 0.5) * 14;
      const r0 = Math.round(78 + shade), g0 = Math.round(47 + shade * 0.65), b0 = Math.round(30 + shade * 0.45);
      const r1 = Math.round(58 + shade), g1 = Math.round(34 + shade * 0.65), b1 = Math.round(21 + shade * 0.45);
      const grad = ctx.createLinearGradient(0, i * ph, 0, (i + 1) * ph);
      grad.addColorStop(0.00, `rgb(${r0},${g0},${b0})`);
      grad.addColorStop(0.76, `rgb(${r1},${g1},${b1})`);
      grad.addColorStop(0.91, '#1e110a');
      grad.addColorStop(1.00, `rgb(${Math.round(r1 * 0.85)},${Math.round(g1 * 0.85)},${Math.round(b1 * 0.85)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, i * ph, w, ph);
    }
    for (let i = 0; i < 850; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(195,140,95,0.10)' : 'rgba(16,8,4,0.22)';
      ctx.fillRect(rng() * w, rng() * h, 18 + rng() * 40, 1.4);
    }
  }, 3, 1.6));

  // Separate lighter siding for neighboring blue-slate cottage across the fence
  const nbSidingTex = trackT(makeCanvasTex(256, 256, (ctx, w, h) => {
    const planks = 14, ph = h / planks;
    for (let i = 0; i < planks; i++) {
      const grad = ctx.createLinearGradient(0, i * ph, 0, (i + 1) * ph);
      grad.addColorStop(0.00, '#c8d6e6');
      grad.addColorStop(0.76, '#aabed3');
      grad.addColorStop(0.92, '#7d92a8');
      grad.addColorStop(1.00, '#9eb2c6');
      ctx.fillStyle = grad;
      ctx.fillRect(0, i * ph, w, ph);
    }
  }, 3, 1.6));

  const stoneTex = trackT(makeCanvasTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#404856';
    ctx.fillRect(0, 0, w, h);
    const rng = seeded(4040);
    const rows = 4, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = (r % 2) * -20;
      while (x < w) {
        const sw = 28 + rng() * 28;
        const v = 86 + Math.floor(rng() * 34);
        ctx.fillStyle = `rgb(${v + 4},${v + 2},${v + 6})`;
        ctx.fillRect(x + 2, r * rh + 2, sw - 4, rh - 4);
        x += sw;
      }
    }
  }, 4, 1));

  const brickTex = trackT(makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#9aa0a8';
    ctx.fillRect(0, 0, w, h);
    const rng = seeded(5050);
    const rows = 16, rh = h / rows, cols = 8, cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw / 2);
      for (let c = -1; c <= cols; c++) {
        const v = 175 + Math.floor((rng() - 0.5) * 44);
        ctx.fillStyle = `rgb(${v},${Math.round(v * 0.56)},${Math.round(v * 0.46)})`;
        ctx.fillRect(c * cw + off + 1.5, r * rh + 1.5, cw - 3, rh - 3);
      }
    }
  }, 1.5, 3));

  const warmWinTex = trackT(makeCanvasTex(128, 160, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.56, 8, w * 0.5, h * 0.5, h * 0.65);
    g.addColorStop(0.0, '#fff5d4');
    g.addColorStop(0.45, '#ffcb74');
    g.addColorStop(0.85, '#c9762f');
    g.addColorStop(1.0, '#78401c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#36261e';
    ctx.fillRect(w * 0.5 - 3, 0, 6, h);
    ctx.fillRect(0, h * 0.5 - 3, w, 6);
  }));

  // --- MATERIALS (rich dark wood cottage with subtle warm moonlight so grain & trim stay crisp!) ---
  const sidingMat = trackM(new T.MeshLambertMaterial({ map: sidingTex, color: 0xffffff, emissive: 0x26160c, emissiveIntensity: 0.44 }));
  const neighborSiding = trackM(new T.MeshLambertMaterial({ map: nbSidingTex, color: 0xa8bcd0, emissive: 0x263445, emissiveIntensity: 0.46 }));
  const trimWhite = trackM(new T.MeshLambertMaterial({ color: 0xefe4cf, emissive: 0x453e34, emissiveIntensity: 0.42 }));
  const darkWoodTrim = trackM(new T.MeshLambertMaterial({ color: 0x3b2214, emissive: 0x190e08, emissiveIntensity: 0.42 }));
  const greenTrim = trackM(new T.MeshLambertMaterial({ color: 0x1e4731, emissive: 0x0e2418, emissiveIntensity: 0.42 }));
  const redDoorMat = trackM(new T.MeshLambertMaterial({ color: 0x7e1e20, emissive: 0x2e0b0c, emissiveIntensity: 0.40 }));
  const stoneMat = trackM(new T.MeshLambertMaterial({ map: stoneTex, color: 0xd0d6e0, emissive: 0x252f42, emissiveIntensity: 0.42 }));
  const brickMat = trackM(new T.MeshLambertMaterial({ map: brickTex, color: 0xd8a898, emissive: 0x351916, emissiveIntensity: 0.42 }));
  const slateMat = trackM(new T.MeshLambertMaterial({ color: 0x2c3648, emissive: 0x192336, emissiveIntensity: 0.46 }));
  const snowMat = trackM(new T.MeshLambertMaterial({ color: 0xdde9fb, emissive: 0x465b82, emissiveIntensity: 0.52 }));
  const woodMat = trackM(new T.MeshLambertMaterial({ color: 0x623c24, emissive: 0x22140b, emissiveIntensity: 0.40 }));
  const logMat = trackM(new T.MeshLambertMaterial({ color: 0xa47b54, emissive: 0x2e2116, emissiveIntensity: 0.38 }));
  const ironMat = trackM(new T.MeshStandardMaterial({ color: 0x1e242e, metalness: 0.60, roughness: 0.44, emissive: 0x0f141e, emissiveIntensity: 0.4 }));
  const goldMat = trackM(new T.MeshStandardMaterial({ color: 0xdfb259, metalness: 0.72, roughness: 0.28, emissive: 0x4a310a, emissiveIntensity: 0.35 }));
  const pineMat = trackM(new T.MeshLambertMaterial({ color: 0x1c442b, emissive: 0x0d2118, emissiveIntensity: 0.46 }));
  const berryMat = trackM(new T.MeshBasicMaterial({ color: 0xd4302d }));
  const warmWinMat = trackM(new T.MeshBasicMaterial({ map: warmWinTex }));
  const glassIceMat = trackM(new T.MeshBasicMaterial({ color: 0xd9ecff, transparent: true, opacity: 0.68 }));

  const lights = [];
  const smoke = [];

  const addLightSprite = (x, y, z, color = 0xffd380, size = 0.16, phase = 0) => {
    const m = trackM(new T.SpriteMaterial({
      map: glow, color, transparent: true, opacity: 0.80,
      blending: T.AdditiveBlending, depthWrite: false,
    }));
    const sp = new T.Sprite(m);
    sp.position.set(x, y, z);
    sp.scale.setScalar(size);
    gWrap.add(sp);
    lights.push({ mat: m, phase, speed: 1.8 });
  };

  // --- 1. MAIN COTTAGE ENVELOPE (wraps x: -1.16..7.16, z: -5.28..+3.22, hides ALL protruding slabs!) ---
  const xL = -1.16, xR = 7.16, zF = -5.28, zB = 3.22;
  const cW = xR - xL;        // 8.32 m wide
  const cD = zB - zF;        // 8.50 m deep
  const cCX = (xL + xR) / 2; // 3.00
  const cCZ = (zF + zB) / 2; // -1.03
  const wallT = 0.16;
  const eaveY = 3.22;
  const roofH = 3.05;        // roof peak at y = 6.27!

  // Stone foundation plinth running around all 4 walls
  add(gWrap, box, stoneMat, cCX, 0.16, zF + 0.02, cW + 0.14, 0.72, 0.30);
  add(gWrap, box, stoneMat, xL + 0.02, 0.16, cCZ, 0.30, 0.72, cD + 0.14);
  add(gWrap, box, stoneMat, xR - 0.02, 0.16, cCZ, 0.30, 0.72, cD + 0.14);
  add(gWrap, box, stoneMat, cCX, 0.16, zB - 0.02, cW + 0.14, 0.72, 0.30);

  // Front facade (z = -5.28) cleanly framed around the real living-room window x:[1.45..3.25], y:[0.85..2.60]!
  add(gWrap, box, sidingMat, (xL + 1.45) / 2, 1.50, zF, 1.45 - xL, 3.44, wallT); // left of window
  add(gWrap, box, sidingMat, (3.25 + xR) / 2, 1.50, zF, xR - 3.25, 3.44, wallT); // right of window
  add(gWrap, box, sidingMat, 2.35, 0.32, zF, 1.82, 1.08, wallT);                  // under window
  add(gWrap, box, sidingMat, 2.35, 2.91, zF, 1.82, 0.62, wallT);                  // above window

  // Solid left, right, and back exterior walls hiding the protruding floor & ceiling slabs completely
  add(gWrap, box, sidingMat, xL, 1.50, cCZ, wallT, 3.44, cD);
  add(gWrap, box, sidingMat, xR, 1.50, cCZ, wallT, 3.44, cD);
  add(gWrap, box, sidingMat, cCX, 1.50, zB, cW, 3.44, wallT);

  // Crisp cream corner pilaster boards & fascia trim
  for (const [px, pz] of [[xL - 0.02, zF - 0.02], [xR + 0.02, zF - 0.02], [xL - 0.02, zB + 0.02], [xR + 0.02, zB + 0.02]]) {
    add(gWrap, box, trimWhite, px, 1.62, pz, 0.24, 3.24, 0.24);
  }
  add(gWrap, box, trimWhite, cCX, eaveY - 0.06, zF - 0.06, cW + 0.16, 0.16, 0.18);
  add(gWrap, box, trimWhite, xL - 0.06, eaveY - 0.06, cCZ, 0.18, 0.16, cD + 0.16);
  add(gWrap, box, trimWhite, xR + 0.06, eaveY - 0.06, cCZ, 0.18, 0.16, cD + 0.16);

  // White exterior casing around the real glowing living-room window (x: 1.45..3.25, y: 0.85..2.60)
  add(gWrap, box, trimWhite, 1.38, 1.72, zF - 0.08, 0.14, 1.94, 0.14);
  add(gWrap, box, trimWhite, 3.32, 1.72, zF - 0.08, 0.14, 1.94, 0.14);
  add(gWrap, box, trimWhite, 2.35, 2.66, zF - 0.08, 2.04, 0.15, 0.16);
  add(gWrap, box, trimWhite, 2.35, 0.81, zF - 0.10, 2.08, 0.10, 0.20);
  // Forest-green louvered exterior shutters
  for (const sx of [1.14, 3.56]) {
    add(gWrap, box, greenTrim, sx, 1.72, zF - 0.10, 0.36, 1.76, 0.06);
  }
  // Snowy wooden window flowerbox packed with evergreens & holly
  add(gWrap, box, woodMat, 2.35, 0.68, zF - 0.20, 1.96, 0.20, 0.24);
  for (let fx = 1.54; fx <= 3.16; fx += 0.24) {
    add(gWrap, sph, pineMat, fx, 0.81, zF - 0.20, 0.13, 0.11, 0.12);
    if (Math.sin(fx * 9) > 0.2) add(gWrap, sph, berryMat, fx, 0.87, zF - 0.30, 0.025, 0.025, 0.025);
  }
  add(gWrap, sph, snowMat, 2.35, 0.88, zF - 0.19, 0.88, 0.045, 0.09);
  // Brass exterior coach lanterns flanking window
  for (const lx of [0.84, 3.86]) {
    add(gWrap, box, ironMat, lx, 1.74, zF - 0.16, 0.15, 0.26, 0.15);
    add(gWrap, box, trackM(new T.MeshBasicMaterial({ color: 0xffd78c })), lx, 1.74, zF - 0.18, 0.10, 0.19, 0.10);
    add(gWrap, cone, ironMat, lx, 1.92, zF - 0.16, 0.13, 0.12, 0.13);
    addLightSprite(lx, 1.74, zF - 0.28, 0xffca72, 1.05, lx);
  }

  // Secondary glowing ground-floor window on left wing of facade (x = 0.02)
  add(gWrap, box, trimWhite, 0.02, 1.72, zF - 0.09, 1.08, 1.38, 0.09);
  add(gWrap, box, warmWinMat, 0.02, 1.72, zF - 0.13, 0.88, 1.18, 0.04);
  for (const sx of [-0.62, 0.66]) add(gWrap, box, greenTrim, sx, 1.72, zF - 0.10, 0.24, 1.30, 0.05);
  add(gWrap, box, snowMat, 0.02, 1.00, zF - 0.16, 1.16, 0.09, 0.18);

  // --- 2. STEEP SNOW-LADEN PITCHED GABLE ROOF, DORMERS, ICICLES & BRICK CHIMNEY ---
  const overhangX = 0.55;
  const overhangZ = 0.62;
  // Triangular left & right gable walls (closing the attic seamlessly!)
  const gableGeo = trackG(makeGable(cD, roofH, cW));
  const gableMesh = add(gWrap, gableGeo, sidingMat, cCX, eaveY, cCZ);
  gableMesh.rotation.y = Math.PI / 2;

  // Glowing attic circular/arch windows on left & right gables
  for (const gx of [xL - 0.09, xR + 0.09]) {
    add(gWrap, cyl, trimWhite, gx, eaveY + roofH * 0.42, cCZ, 0.48, 0.08, 0.48, 0, 0, Math.PI / 2);
    add(gWrap, cyl, warmWinMat, gx + (gx < 0 ? -0.04 : 0.04), eaveY + roofH * 0.42, cCZ, 0.36, 0.04, 0.36, 0, 0, Math.PI / 2);
  }

  // Front & back steep roof slopes + thick snow blanket
  const slopeLen = Math.hypot(cD / 2 + overhangZ, roofH + 0.14);
  const slopeAng = Math.atan2(roofH, cD / 2);
  for (const s of [-1, 1]) {
    const rz = cCZ + s * (cD / 4 + overhangZ * 0.34);
    const ry = eaveY + roofH / 2 + 0.04;
    add(gWrap, box, slateMat, cCX, ry, rz, cW + overhangX * 2, 0.18, slopeLen, s * slopeAng, 0, 0);
    add(gWrap, box, snowMat, cCX, ry + 0.14, rz, cW + overhangX * 2 + 0.10, 0.19, slopeLen + 0.08, s * slopeAng, 0, 0);
  }
  // Ridge snow cap running across top peak
  add(gWrap, box, snowMat, cCX, eaveY + roofH + 0.22, cCZ, cW + overhangX * 2 + 0.14, 0.20, 0.42);

  // Two cozy glowing front dormer windows jutting from the snowy front roof slope
  for (const dx of [1.45, 5.20]) {
    const dy = eaveY + 1.05;
    const dz = zF + 1.55;
    add(gWrap, box, sidingMat, dx, dy, dz, 1.56, 1.32, 1.85);
    add(gWrap, trackG(makeGable(1.76, 0.78, 2.05)), snowMat, dx, dy + 0.66, dz - 0.06);
    add(gWrap, box, trimWhite, dx, dy, dz - 0.94, 0.98, 1.02, 0.09);
    add(gWrap, box, warmWinMat, dx, dy, dz - 0.98, 0.80, 0.84, 0.04);
    add(gWrap, box, snowMat, dx, dy - 0.54, dz - 1.01, 1.08, 0.09, 0.18);
  }

  // Row of glistening translucent icicles + warm fairy lights hanging along front roof eave!
  const frontEaveZ = zF - overhangZ + 0.04;
  for (let x = xL - overhangX + 0.2; x <= xR + overhangX - 0.2; x += 0.38) {
    const ih = 0.18 + Math.abs(Math.sin(x * 3.7)) * 0.22;
    add(gWrap, cone, glassIceMat, x, eaveY - 0.16 - ih / 2, frontEaveZ, 0.024, ih, 0.024, Math.PI, 0, 0);
  }
  for (let x = xL - overhangX + 0.15; x <= xR + overhangX - 0.15; x += 0.42) {
    addLightSprite(x, eaveY - 0.10 - 0.05 * Math.abs(Math.sin(x * 1.9)), frontEaveZ - 0.04, 0xffd584, 0.17, x * 0.6);
  }

  // Tall textured brick fireplace chimney rising directly above the indoor hearth (x = -0.58, z = -2.90)
  add(gWrap, box, brickMat, -0.58, 5.15, -2.90, 1.05, 4.10, 1.38);
  add(gWrap, box, stoneMat, -0.58, 7.22, -2.90, 1.24, 0.18, 1.56);
  add(gWrap, box, snowMat, -0.58, 7.36, -2.90, 1.14, 0.12, 1.46);
  for (let i = 0; i < 4; i++) {
    const sm = trackM(new T.SpriteMaterial({ map: glow, color: 0xc8d4e8, transparent: true, opacity: 0.22, depthWrite: false }));
    const sp = new T.Sprite(sm);
    gWrap.add(sp);
    smoke.push({ sp, mat: sm, origin: new T.Vector3(-0.58, 7.52, -2.90), offset: i / 4 });
  }

  // --- 3. PROPER COVERED FRONT PORCH & CRIMSON FRONT DOOR (right side, x: 4.30..6.95) ---
  const pX0 = 4.30, pX1 = 6.95, pCX = (pX0 + pX1) / 2, pW = pX1 - pX0;
  const pDepth = 1.42, pZ = zF - pDepth / 2;
  // Raised porch deck & stone skirt + steps
  add(gWrap, box, woodMat, pCX, 0.14, pZ, pW, 0.28, pDepth);
  add(gWrap, box, stoneMat, pCX, -0.02, pZ, pW + 0.08, 0.16, pDepth + 0.08);
  add(gWrap, box, woodMat, 5.62, -0.04, zF - pDepth - 0.26, 1.36, 0.14, 0.44);
  add(gWrap, box, snowMat, pCX, 0.29, zF - pDepth + 0.12, pW - 0.1, 0.04, 0.22);

  // Sloped snow-covered porch roof overhanging deck
  add(gWrap, box, slateMat, pCX, 2.72, pZ - 0.10, pW + 0.36, 0.14, pDepth + 0.44, 0.24, 0, 0);
  add(gWrap, box, snowMat, pCX, 2.83, pZ - 0.10, pW + 0.42, 0.13, pDepth + 0.48, 0.24, 0, 0);
  add(gWrap, box, trimWhite, pCX, 2.52, zF - pDepth + 0.04, pW + 0.24, 0.14, 0.12);

  // 3 White turned wooden porch columns + stone base plinths
  for (const cx of [pX0 + 0.14, 4.98, pX1 - 0.14]) {
    add(gWrap, box, stoneMat, cx, 0.56, zF - pDepth + 0.08, 0.24, 0.58, 0.24);
    add(gWrap, box, trimWhite, cx, 1.66, zF - pDepth + 0.08, 0.13, 1.68, 0.13);
  }
  // Porch railing & balusters on left side of deck
  add(gWrap, box, trimWhite, pX0 + 0.14, 0.90, pZ, 0.08, 0.07, pDepth - 0.16);
  for (let z = zF - 0.24; z >= zF - pDepth + 0.24; z -= 0.22) {
    add(gWrap, box, trimWhite, pX0 + 0.14, 0.58, z, 0.04, 0.62, 0.04);
  }
  // Crimson wooden front door + brass knob + evergreen Christmas wreath + glowing porch sconce
  const dX = 5.62;
  add(gWrap, box, trimWhite, dX, 1.44, zF - 0.09, 1.24, 2.24, 0.10);
  add(gWrap, box, redDoorMat, dX, 1.42, zF - 0.13, 1.04, 2.12, 0.06);
  add(gWrap, box, warmWinMat, dX, 1.88, zF - 0.165, 0.62, 0.58, 0.02);
  add(gWrap, sph, goldMat, dX - 0.36, 1.28, zF - 0.19, 0.042, 0.042, 0.042);
  add(gWrap, torus, pineMat, dX, 1.46, zF - 0.18, 0.22, 0.24, 0.22);
  add(gWrap, sph, redDoorMat, dX, 1.68, zF - 0.22, 0.065, 0.045, 0.03);
  addLightSprite(dX + 0.78, 1.86, zF - 0.26, 0xffca72, 1.0, 2.4);
  // Subtle twinkling garland across porch beam
  for (let x = pX0 + 0.18; x <= pX1 - 0.18; x += 0.32) {
    add(gWrap, sph, pineMat, x, 2.48 - 0.05 * Math.abs(Math.sin(x * 2.5)), zF - pDepth + 0.02, 0.09, 0.065, 0.08);
    if (Math.sin(x * 8) > 0) addLightSprite(x, 2.42, zF - pDepth - 0.04, 0xffd584, 0.14, x);
  }

  // --- 4. CLOSE UP LEFT & RIGHT SIDE FLANKS (zero floating edge or empty gap!) ---
  // Left yard dark-stained cedar picket fence closing off x: -1.16.. -4.25 toward street wall
  for (let x = -1.35; x >= -4.25; x -= 0.24) {
    add(gWrap, box, darkWoodTrim, x, 0.52, -5.28, 0.15, 1.28, 0.05);
    add(gWrap, cone, snowMat, x, 1.20, -5.28, 0.09, 0.08, 0.05);
  }
  add(gWrap, box, darkWoodTrim, -2.80, 0.88, -5.25, 3.05, 0.08, 0.08);
  add(gWrap, box, darkWoodTrim, -2.80, 0.24, -5.25, 3.05, 0.08, 0.08);

  // Cute wooden snow-dusted woodshed stacked with firewood right beside the left flank (x = -4.25, z = -6.8)
  const ws = new T.Group();
  ws.position.set(-4.35, -0.14, -6.95);
  add(ws, box, woodMat, 0, 1.05, 0, 1.8, 2.1, 2.2);
  add(ws, box, slateMat, 0, 2.26, 0, 2.2, 0.14, 2.6, 0, 0, 0.22);
  add(ws, box, snowMat, 0, 2.38, 0, 2.24, 0.14, 2.64, 0, 0, 0.22);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      add(ws, cyl, logMat, 0.94, 0.22 + row * 0.20, -0.72 + col * 0.36, 0.085, 0.30, 0.085, 0, 0, Math.PI / 2);
    }
  }
  gWrap.add(ws);

  // Cozy neighboring blue-slate Christmas cottage on the far left (x = -9.6, z = -4.2)
  const nb = new T.Group();
  nb.position.set(-9.8, -0.14, -4.0);
  add(nb, box, stoneMat, 0, 0.28, 0, 6.8, 0.56, 7.2);
  add(nb, box, neighborSiding, 0, 2.15, 0, 6.5, 3.25, 6.9);
  const ng = add(nb, trackG(makeGable(6.9, 2.7, 6.5)), neighborSiding, 0, 3.78, 0);
  ng.rotation.y = Math.PI / 2;
  for (const s of [-1, 1]) {
    const sl = Math.hypot(3.45 + 0.5, 2.7 + 0.1);
    const sa = Math.atan2(2.7, 3.45);
    add(nb, box, slateMat, 0, 5.14, s * 1.98, 7.4, 0.16, sl, s * sa, 0, 0);
    add(nb, box, snowMat, 0, 5.26, s * 1.98, 7.48, 0.16, sl + 0.06, s * sa, 0, 0);
  }
  for (const wx of [-1.7, 1.5]) {
    add(nb, box, trimWhite, wx, 2.05, -3.50, 1.06, 1.32, 0.09);
    add(nb, box, warmWinMat, wx, 2.05, -3.54, 0.88, 1.12, 0.04);
    add(nb, box, snowMat, wx, 1.35, -3.57, 1.14, 0.09, 0.18);
  }
  gWrap.add(nb);

  // Matching dark-stained cedar right-side fence closing x: 7.16..11.2
  for (let x = 7.35; x <= 11.15; x += 0.24) {
    add(gWrap, box, darkWoodTrim, x, 0.52, -5.28, 0.15, 1.28, 0.05);
    add(gWrap, cone, snowMat, x, 1.20, -5.28, 0.09, 0.08, 0.05);
  }
  add(gWrap, box, darkWoodTrim, 9.25, 0.88, -5.25, 4.0, 0.08, 0.08);
  add(gWrap, box, darkWoodTrim, 9.25, 0.24, -5.25, 4.0, 0.08, 0.08);

  // --- 5. FULL WRAP-AROUND SNOWY SIDE & BACKYARD LAWN (seamless ground behind & beside cottage!) ---
  const backSnowMat = trackM(new T.MeshLambertMaterial({ color: 0xcedcf2, emissive: 0x3b4d6e, emissiveIntensity: 0.46 }));
  // Joins outdoor.js snow plane at z = -5.16 seamlessly at y = -0.15 (safely below indoor floor y = 0!)
  add(gWrap, box, backSnowMat, 0, -0.25, 16.0, 180, 0.20, 42.4);

  // Cozy snowy back yard rolling hills framing behind the cottage & fences
  const hillBackMat = trackM(new T.MeshLambertMaterial({ color: 0x566f96, emissive: 0x263858, emissiveIntensity: 0.52 }));
  for (const [hx, hz, rx, ry, rz] of [
    [-26, 20, 18, 3.8, 10], [-4, 24, 22, 4.6, 11], [20, 22, 20, 4.1, 10], [42, 20, 18, 3.6, 9],
  ]) {
    add(gWrap, sph, hillBackMat, hx, -0.35, hz, rx, ry, rz);
  }

  // Backyard cedar split-rail fence enclosing side & rear yard behind our cottage
  for (const fx of [-10, -5, 0, 5, 10, 15]) {
    add(gWrap, box, darkWoodTrim, fx, 0.42, 13.5, 0.14, 1.15, 0.14);
    add(gWrap, box, snowMat, fx, 1.02, 13.5, 0.18, 0.06, 0.18);
  }
  add(gWrap, box, darkWoodTrim, 2.5, 0.72, 13.5, 25.2, 0.09, 0.08);
  add(gWrap, box, darkWoodTrim, 2.5, 0.36, 13.5, 25.2, 0.09, 0.08);
  add(gWrap, box, snowMat, 2.5, 0.79, 13.5, 25.2, 0.05, 0.10);

  // Side-yard return fences joining front pickets to backyard fence
  for (const sx of [-4.25, 11.15]) {
    add(gWrap, box, darkWoodTrim, sx, 0.72, 4.1, 0.08, 0.09, 18.8);
    add(gWrap, box, darkWoodTrim, sx, 0.36, 4.1, 0.08, 0.09, 18.8);
    add(gWrap, box, snowMat, sx, 0.79, 4.1, 0.10, 0.05, 18.8);
    for (let z = -3.0; z <= 13.0; z += 4.0) {
      add(gWrap, box, darkWoodTrim, sx, 0.42, z, 0.14, 1.15, 0.14);
    }
  }

  // Lush backyard & side-yard snowy pine trees (visible peeking over both side fences!)
  const backTrees = [
    [-2.9, -2.4, 4.8, 1.35], [-3.6, 2.2, 5.4, 1.48], [-2.5, 7.6, 5.1, 1.40],
    [-7.8, 2.5, 5.8, 1.55], [-12.2, -0.5, 5.2, 1.42],
    [8.8, -2.2, 5.2, 1.45], [9.6, 2.6, 5.8, 1.60], [10.4, 8.0, 5.0, 1.38],
    [13.2, -0.8, 5.5, 1.50], [15.0, 4.8, 6.0, 1.62],
    [-0.2, 10.5, 5.6, 1.52], [4.2, 11.2, 5.3, 1.44], [7.2, 9.8, 5.7, 1.54],
  ];
  for (const [tx, tz, th, tr] of backTrees) {
    const tGroup = new T.Group();
    tGroup.position.set(tx, -0.14, tz);
    add(tGroup, cyl, woodMat, 0, th * 0.12, 0, tr * 0.12, th * 0.24, tr * 0.12);
    for (let i = 0; i < 5; i++) {
      const k = i / 4;
      const r = tr * (1 - k * 0.70);
      const ch = th * 0.30 * (1 - k * 0.35);
      const y = th * 0.22 + k * th * 0.64;
      add(tGroup, cone, pineMat, 0, y + ch * 0.35, 0, r, ch, r);
      add(tGroup, cone, snowMat, 0, y + ch * 0.44, 0, r * 0.90, ch * 0.54, r * 0.90);
    }
    gWrap.add(tGroup);
  }

  return {
    update(time) {
      for (const l of lights) {
        l.mat.opacity = 0.62 + 0.28 * Math.sin(time * l.speed + l.phase);
      }
      for (const c of smoke) {
        const t = (time * 0.15 + c.offset) % 1;
        c.sp.position.set(
          c.origin.x + t * 1.15 + 0.20 * Math.sin(time * 0.8 + c.offset * 6),
          c.origin.y + t * 3.1,
          c.origin.z - t * 0.30,
        );
        c.sp.scale.setScalar(0.65 + t * 2.1);
        c.mat.opacity = Math.sin(t * Math.PI) * 0.22;
      }
    },
    dispose() {
      root.remove(gWrap);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
    },
  };
}
