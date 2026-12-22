import * as T from './vendor/three.module.min.js';

// Adds rich handcrafted Christmas Eve interior details in Three.js world space.
// Room bounds: x [0, 6], y [0, 3], z [-5 (window), +3 (entry)].
// Zero overlap with existing tree, cat, hearth, greeting wall, sofa, chairs, or walking paths.

function makeCanvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

export function installInterior(group, data, glow) {
  const root = new T.Group();
  root.name = 'interior-details';
  group.add(root);

  const geos = [];
  const mats = [];
  const texs = [];
  const trackG = (g) => { g.userData.local = true; geos.push(g); return g; };
  const trackM = (m) => { mats.push(m); return m; };
  const trackT = (t) => { texs.push(t); return t; };

  const box = trackG(new T.BoxGeometry(1, 1, 1));
  const cyl = trackG(new T.CylinderGeometry(1, 1, 1, 16));
  const cone = trackG(new T.ConeGeometry(1, 1, 16));
  const sph = trackG(new T.SphereGeometry(1, 14, 12));
  const torus = trackG(new T.TorusGeometry(1, 0.28, 10, 22));

  const add = (parent, g, m, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => {
    const mesh = new T.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    if (rx || ry || rz) mesh.rotation.set(rx, ry, rz);
    parent.add(mesh);
    return mesh;
  };

  // Shared cozy festive materials
  const brassMat = trackM(new T.MeshStandardMaterial({ color: 0xc99a4a, metalness: 0.72, roughness: 0.30 }));
  const ironMat = trackM(new T.MeshStandardMaterial({ color: 0x1e1f24, metalness: 0.62, roughness: 0.45 }));
  const woodDark = trackM(new T.MeshLambertMaterial({ color: 0x3b2316 }));
  const woodWarm = trackM(new T.MeshLambertMaterial({ color: 0x6a3c22 }));
  const wickerMat = trackM(new T.MeshLambertMaterial({ color: 0x825a36 }));
  const birchMat = trackM(new T.MeshLambertMaterial({ color: 0xd9cbb8 }));
  const logEndMat = trackM(new T.MeshLambertMaterial({ color: 0x9b7048 }));
  const pineMat = trackM(new T.MeshLambertMaterial({ color: 0x1a3d28 }));
  const pineLightMat = trackM(new T.MeshLambertMaterial({ color: 0x265236 }));
  const velvetRed = trackM(new T.MeshLambertMaterial({ color: 0x7a1a1c }));
  const velvetGreen = trackM(new T.MeshLambertMaterial({ color: 0x1c4430 }));
  const creamMat = trackM(new T.MeshLambertMaterial({ color: 0xf2e4cc }));
  const goldMat = trackM(new T.MeshStandardMaterial({ color: 0xd9a84e, metalness: 0.65, roughness: 0.32 }));
  const berryMat = trackM(new T.MeshBasicMaterial({ color: 0xc92c28 }));
  const candleWax = trackM(new T.MeshLambertMaterial({ color: 0xfff0d4 }));
  const flameMat = trackM(new T.MeshBasicMaterial({ color: 0xffd578 }));
  const starPaperMat = trackM(new T.MeshBasicMaterial({ color: 0xffe4ad }));
  const glassMat = trackM(new T.MeshPhysicalMaterial({
    color: 0xeef5ff, transparent: true, opacity: 0.30, roughness: 0.08, metalness: 0.05, depthWrite: false,
  }));
  const skinMat = trackM(new T.MeshLambertMaterial({ color: 0xefc2a2 }));

  const plaidTex = trackT(makeCanvasTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#7b1e20';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(24,62,40,0.68)';
    ctx.fillRect(0, 18, w, 26); ctx.fillRect(0, 82, w, 22);
    ctx.fillRect(18, 0, 26, h); ctx.fillRect(82, 0, 22, h);
    ctx.fillStyle = 'rgba(222,182,92,0.75)';
    ctx.fillRect(0, 56, w, 4); ctx.fillRect(56, 0, 4, h);
    ctx.fillRect(0, 114, w, 3); ctx.fillRect(114, 0, 3, h);
  }));
  const plaidMat = trackM(new T.MeshLambertMaterial({ map: plaidTex }));

  const artHollyTex = trackT(makeCanvasTex(256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#f0e5d1'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c5b08d'; ctx.lineWidth = 6; ctx.strokeRect(18, 18, w - 36, h - 36);
    // Painted botanical Christmas wreath
    ctx.translate(w / 2, h / 2 - 6);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = i % 2 ? '#234f33' : '#356642';
      ctx.beginPath(); ctx.ellipse(0, -68, 14, 24, 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.2;
      ctx.fillStyle = '#a82321';
      ctx.beginPath(); ctx.arc(Math.cos(a) * 66, Math.sin(a) * 66, 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#8b1f1e';
    ctx.beginPath(); ctx.moveTo(0, 62); ctx.lineTo(-20, 96); ctx.lineTo(-6, 92); ctx.lineTo(0, 74); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 62); ctx.lineTo(20, 96); ctx.lineTo(6, 92); ctx.lineTo(0, 74); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-18, 60, 18, 10, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(18, 60, 18, 10, 0.35, 0, Math.PI * 2); ctx.fill();
  }));

  const artTreeTex = trackT(makeCanvasTex(256, 320, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#192a46'); g.addColorStop(0.65, '#31496c'); g.addColorStop(1, '#c8d6ea');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // Moon
    ctx.fillStyle = '#fff0cb'; ctx.beginPath(); ctx.arc(185, 72, 22, 0, Math.PI * 2); ctx.fill();
    // Snow hills
    ctx.fillStyle = '#dbe5f4'; ctx.beginPath(); ctx.moveTo(0, 232); ctx.quadraticCurveTo(128, 198, 256, 236); ctx.lineTo(256, 320); ctx.lineTo(0, 320); ctx.fill();
    // Stylized snowy pines
    for (const [tx, ty, sc] of [[68, 250, 1.0], [134, 240, 1.35], [198, 252, 0.85]]) {
      ctx.fillStyle = '#1d3c2b';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(tx, ty - (64 + i * 26) * sc);
        ctx.lineTo(tx - (34 - i * 8) * sc, ty - (i * 22) * sc);
        ctx.lineTo(tx + (34 - i * 8) * sc, ty - (i * 22) * sc);
        ctx.closePath(); ctx.fill();
      }
    }
    // Snow dots
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 38; i++) {
      ctx.beginPath(); ctx.arc((i * 73) % w, (i * 41) % 240, 2 + (i % 2), 0, Math.PI * 2); ctx.fill();
    }
  }));

  const mirrorTex = trackT(makeCanvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.45, h * 0.45, 18, w * 0.5, h * 0.5, 145);
    g.addColorStop(0, '#5a4e42'); g.addColorStop(0.55, '#3b3a3e'); g.addColorStop(1, '#252834');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,228,180,0.22)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(30, 220); ctx.lineTo(220, 30); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(64, 232); ctx.lineTo(234, 62); ctx.stroke();
  }));

  const doorMatTex = trackT(makeCanvasTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#9a6f42'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#731e1d'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(Math.PI);
    ctx.fillStyle = '#2f1f14'; ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('MERRY', 0, -14);
    ctx.fillText('CHRISTMAS', 0, 18);
    ctx.restore();
  }));

  // Vintage brass wall clock reading 11:55 PM (5 minutes to Christmas!)
  const clockTex = trackT(makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f5ead2';
    ctx.beginPath(); ctx.arc(128, 128, 122, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8b6332'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(128, 128, 114, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#362113'; ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const numerals = ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(numerals[i], 128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88);
    }
    ctx.strokeStyle = '#26180f'; ctx.lineCap = 'round';
    // Hour hand near 12
    ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(122, 68); ctx.stroke();
    // Minute hand at 11 (11:55)
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(84, 52); ctx.stroke();
    ctx.fillStyle = '#9c2220'; ctx.beginPath(); ctx.arc(128, 128, 8, 0, Math.PI * 2); ctx.fill();
  }));

  // Track animated flames, glowing halos, hanging stars, and twinkling micro-lights
  const flames = [];
  const halos = [];
  const twinkle = [];
  const hangingStars = [];

  const addFlame = (parent, x, y, z, scale = 1.0, phase = 0) => {
    const fl = add(parent, sph, flameMat, x, y, z, 0.014 * scale, 0.028 * scale, 0.014 * scale);
    const hm = trackM(new T.SpriteMaterial({
      map: glow, color: 0xffba63, transparent: true, opacity: 0.65,
      blending: T.AdditiveBlending, depthWrite: false,
    }));
    const sp = new T.Sprite(hm);
    sp.position.set(x, y + 0.01, z);
    sp.scale.setScalar(0.18 * scale);
    parent.add(sp);
    flames.push({ mesh: fl, baseScale: scale, baseY: y, phase });
    halos.push({ mat: hm, base: 0.65, phase });
  };

  // --- 1. FIREPLACE HEARTH EXTRAS: LOG BASKET, TOOL SET, FIRESCREEN, LANTERN ---
  // Woven wicker firewood basket stacked with birch & oak logs
  const bx = 0.84, bz = -1.62;
  add(root, cyl, wickerMat, bx, 0.16, bz, 0.19, 0.30, 0.19);
  add(root, torus, wickerMat, bx, 0.31, bz, 0.185, 0.08, 0.185, Math.PI / 2, 0, 0);
  const logs = [
    [-0.06, 0.27, -0.04, 0.18, 0.22],
    [0.06,  0.29,  0.03, -0.15, -0.18],
    [0.00,  0.31, -0.07, 0.22, 0.08],
    [-0.04, 0.32,  0.06, -0.25, 0.15],
  ];
  for (const [ox, oy, oz, rx, rz] of logs) {
    add(root, cyl, birchMat, bx + ox, oy, bz + oz, 0.048, 0.34, 0.048, rx, 0, rz);
    add(root, cyl, logEndMat, bx + ox, oy + 0.17, bz + oz, 0.046, 0.01, 0.046, rx, 0, rz);
  }

  // Wrought-iron fireplace tool stand + poker, shovel, tongs on right hearth corner (clear of tree)
  const tx = 0.56, tz = -1.94;
  add(root, cyl, ironMat, tx, 0.02, tz, 0.10, 0.04, 0.10);
  add(root, cyl, ironMat, tx, 0.38, tz, 0.014, 0.72, 0.014);
  add(root, sph, brassMat, tx, 0.76, tz, 0.032, 0.032, 0.032);
  add(root, torus, ironMat, tx, 0.67, tz, 0.065, 0.12, 0.065, Math.PI / 2, 0, 0);
  for (const [ang, tip] of [[0, 'poker'], [2.1, 'shovel'], [4.2, 'tongs']]) {
    const px = tx + Math.cos(ang) * 0.06;
    const pz = tz + Math.sin(ang) * 0.06;
    add(root, cyl, ironMat, px, 0.38, pz, 0.009, 0.56, 0.009);
    add(root, sph, brassMat, px, 0.67, pz, 0.02, 0.026, 0.02);
    if (tip === 'shovel') add(root, box, ironMat, px, 0.09, pz, 0.06, 0.09, 0.012);
  }

  // Brass-framed subtle mesh firescreen (lets the fire glow right through!)
  const fz = -2.90, fx = 0.62;
  add(root, box, brassMat, fx, 0.66, fz, 0.022, 0.026, 1.06);
  add(root, box, brassMat, fx, 0.08, fz, 0.022, 0.026, 1.06);
  for (const sz of [-0.52, -0.26, 0, 0.26, 0.52]) {
    add(root, box, brassMat, fx, 0.37, fz + sz, 0.018, 0.58, 0.018);
  }
  for (let y = 0.18; y < 0.62; y += 0.11) {
    add(root, box, ironMat, fx, y, fz, 0.008, 0.008, 1.04);
  }

  // Warm brass floor lantern sitting on the right corner of the hearth slab
  const lx = 0.86, lz = -2.14;
  add(root, box, brassMat, lx, 0.065, lz, 0.18, 0.03, 0.18);
  add(root, box, glassMat, lx, 0.21, lz, 0.15, 0.26, 0.15);
  for (const [cx, cz] of [[-0.075, -0.075], [0.075, -0.075], [-0.075, 0.075], [0.075, 0.075]]) {
    add(root, box, brassMat, lx + cx, 0.21, lz + cz, 0.014, 0.26, 0.014);
  }
  add(root, box, brassMat, lx, 0.35, lz, 0.19, 0.03, 0.19);
  add(root, cone, brassMat, lx, 0.41, lz, 0.11, 0.10, 0.11);
  add(root, cyl, candleWax, lx, 0.15, lz, 0.036, 0.14, 0.036);
  addFlame(root, lx, 0.235, lz, 1.15, 0.4);

  // Subtle brass mini candlesticks on open mantel spots (between existing photos & center candle)
  for (const [mz, ph] of [[-2.69, 1.2], [-3.11, 2.7]]) {
    add(root, cyl, brassMat, 0.60, 1.435, mz, 0.035, 0.03, 0.035);
    add(root, cyl, brassMat, 0.60, 1.485, mz, 0.012, 0.08, 0.012);
    add(root, cyl, candleWax, 0.60, 1.565, mz, 0.014, 0.11, 0.014);
    addFlame(root, 0.60, 1.635, mz, 0.85, ph);
  }

  // --- 2. BOOKSHELF TOP (y = 2.18, open right side x: 4.18..4.52, z: -4.82) ---
  // Classic painted wooden Nutcracker soldier
  const nx = 4.30, nz = -4.82, ny = 2.18;
  add(root, box, woodDark, nx, ny + 0.015, nz, 0.10, 0.03, 0.10); // plinth
  add(root, cyl, ironMat, nx - 0.022, ny + 0.075, nz, 0.018, 0.10, 0.018); // boots
  add(root, cyl, ironMat, nx + 0.022, ny + 0.075, nz, 0.018, 0.10, 0.018);
  add(root, cyl, velvetRed, nx, ny + 0.17, nz, 0.044, 0.11, 0.036); // red coat
  add(root, box, goldMat, nx, ny + 0.18, nz + 0.038, 0.025, 0.06, 0.008); // gold buttons
  add(root, cyl, velvetRed, nx - 0.056, ny + 0.17, nz, 0.014, 0.095, 0.014); // arms
  add(root, cyl, velvetRed, nx + 0.056, ny + 0.17, nz, 0.014, 0.095, 0.014);
  add(root, sph, skinMat, nx, ny + 0.255, nz, 0.038, 0.038, 0.038); // head
  add(root, box, creamMat, nx, ny + 0.228, nz + 0.032, 0.036, 0.042, 0.016); // beard
  add(root, cyl, ironMat, nx, ny + 0.315, nz, 0.036, 0.075, 0.036); // tall hat
  add(root, cyl, goldMat, nx, ny + 0.285, nz, 0.039, 0.014, 0.039); // hat trim

  // Glass Snow Globe with tiny pine tree inside
  const sgx = 4.49, sgz = -4.82;
  add(root, cyl, woodWarm, sgx, ny + 0.025, sgz, 0.058, 0.05, 0.058);
  add(root, sph, glassMat, sgx, ny + 0.105, sgz, 0.062, 0.062, 0.062);
  add(root, sph, creamMat, sgx, ny + 0.064, sgz, 0.048, 0.018, 0.048);
  add(root, cone, pineMat, sgx, ny + 0.105, sgz, 0.028, 0.065, 0.028);

  // --- 3. EMPTY CORNER RIGHT OF BOOKSHELF (x: 4.85..5.85, z: -4.9..-3.5) ---
  // Round antique gold wall mirror
  const mirX = 5.30, mirY = 1.68, mirZ = -4.94;
  add(root, torus, brassMat, mirX, mirY, mirZ, 0.38, 0.08, 0.38);
  add(root, cyl, trackM(new T.MeshBasicMaterial({ map: mirrorTex })), mirX, mirY, mirZ - 0.005, 0.36, 0.015, 0.36, Math.PI / 2, 0, 0);
  // Small holiday bow at top of mirror
  add(root, sph, velvetRed, mirX, mirY + 0.41, mirZ + 0.02, 0.06, 0.04, 0.03);

  // Wicker basket with rolled red plaid blanket & extra gift box
  const cbX = 5.42, cbZ = -4.42;
  add(root, cyl, wickerMat, cbX, 0.19, cbZ, 0.23, 0.38, 0.23);
  add(root, torus, wickerMat, cbX, 0.38, cbZ, 0.225, 0.075, 0.225, Math.PI / 2, 0, 0);
  add(root, cyl, plaidMat, cbX - 0.06, 0.36, cbZ, 0.085, 0.38, 0.085, 0.24, 0.3, -0.22);
  add(root, cyl, creamMat, cbX + 0.08, 0.34, cbZ + 0.04, 0.072, 0.32, 0.072, -0.20, 0.1, 0.26);
  // Extra tucked gift box next to basket
  add(root, box, velvetGreen, 5.02, 0.14, -4.52, 0.28, 0.28, 0.26, 0, 0.38, 0);
  add(root, box, goldMat, 5.02, 0.14, -4.52, 0.29, 0.04, 0.27, 0, 0.38, 0);
  add(root, box, goldMat, 5.02, 0.14, -4.52, 0.04, 0.29, 0.27, 0, 0.38, 0);

  // Potted mini cypress Christmas tree on a wooden stand with micro fairy lights
  const ptX = 5.28, ptZ = -3.62;
  add(root, cyl, woodWarm, ptX, 0.19, ptZ, 0.17, 0.035, 0.17);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    add(root, cyl, woodDark, ptX + Math.cos(a) * 0.12, 0.095, ptZ + Math.sin(a) * 0.12, 0.02, 0.19, 0.02);
  }
  add(root, cyl, velvetRed, ptX, 0.31, ptZ, 0.13, 0.22, 0.13);
  for (let i = 0; i < 4; i++) {
    add(root, cone, i % 2 ? pineLightMat : pineMat, ptX, 0.56 + i * 0.22, ptZ, 0.28 - i * 0.055, 0.34 - i * 0.03, 0.28 - i * 0.055);
  }
  add(root, sph, goldMat, ptX, 1.38, ptZ, 0.038, 0.038, 0.038);
  for (let i = 0; i < 10; i++) {
    const t = i / 9;
    const ang = i * 2.2;
    const rad = (0.24 - t * 0.17);
    const lm = trackM(new T.SpriteMaterial({
      map: glow, color: 0xffd27c, transparent: true, opacity: 0.78,
      blending: T.AdditiveBlending, depthWrite: false,
    }));
    const sp = new T.Sprite(lm);
    sp.position.set(ptX + Math.cos(ang) * rad, 0.50 + t * 0.72, ptZ + Math.sin(ang) * rad);
    sp.scale.setScalar(0.16);
    root.add(sp);
    twinkle.push({ mat: lm, phase: i * 1.1 });
  }

  // --- 4. LOW OAK TEA TABLE (x: 3.86..4.64, y = 0.54, z: +0.30..+1.43) ---
  // Serving tray with brass teapot, two festive mugs, and flickering taper candle (clear of existing books/bowl)
  const trX = 4.10, trZ = 0.52, trY = 0.54;
  add(root, cyl, woodDark, trX, trY + 0.012, trZ, 0.20, 0.024, 0.20);
  // Brass teapot
  add(root, sph, brassMat, trX - 0.04, trY + 0.095, trZ - 0.02, 0.072, 0.068, 0.072);
  add(root, cyl, brassMat, trX - 0.04, trY + 0.165, trZ - 0.02, 0.028, 0.022, 0.028);
  add(root, cyl, brassMat, trX - 0.12, trY + 0.11, trZ - 0.02, 0.013, 0.08, 0.013, 0, 0, 0.75);
  add(root, torus, brassMat, trX + 0.035, trY + 0.10, trZ - 0.02, 0.04, 0.20, 0.04);
  // Festive ceramic mugs
  add(root, cyl, velvetRed, trX + 0.07, trY + 0.062, trZ + 0.09, 0.036, 0.072, 0.036);
  add(root, cyl, creamMat, trX + 0.10, trY + 0.062, trZ - 0.08, 0.036, 0.072, 0.036);
  // Cozy small candle on opposite corner of tea table
  const tcX = 4.46, tcZ = 1.16;
  add(root, cyl, brassMat, tcX, trY + 0.018, tcZ, 0.046, 0.036, 0.046);
  add(root, cyl, candleWax, tcX, trY + 0.085, tcZ, 0.022, 0.11, 0.022);
  addFlame(root, tcX, trY + 0.155, tcZ, 0.90, 3.1);

  // Cozy round tufted velvet floor pouf near the green settee
  add(root, cyl, velvetRed, 4.52, 0.17, -0.18, 0.26, 0.34, 0.26);
  add(root, sph, velvetRed, 4.52, 0.33, -0.18, 0.26, 0.065, 0.26);
  add(root, sph, goldMat, 4.52, 0.39, -0.18, 0.028, 0.018, 0.028);

  // --- 5. ENTRY CONSOLE & DOOR (x: 2.16..3.90, y = 0.90, z: +2.43..+2.88) ---
  // Warm console table lantern + pair of bottlebrush mini trees
  const coX = 3.04, coZ = 2.66, coY = 0.90;
  add(root, box, brassMat, coX, coY + 0.02, coZ, 0.16, 0.04, 0.16);
  add(root, box, glassMat, coX, coY + 0.14, coZ, 0.13, 0.22, 0.13);
  add(root, box, brassMat, coX, coY + 0.26, coZ, 0.17, 0.03, 0.17);
  add(root, cyl, candleWax, coX, coY + 0.095, coZ, 0.03, 0.11, 0.03);
  addFlame(root, coX, coY + 0.165, coZ, 1.0, 1.9);

  for (const [ox, h, m] of [[-0.24, 0.28, pineLightMat], [0.23, 0.22, goldMat]]) {
    add(root, cyl, woodWarm, coX + ox, coY + 0.018, coZ, 0.045, 0.036, 0.045);
    add(root, cone, m, coX + ox, coY + 0.036 + h / 2, coZ, 0.065, h, 0.065);
  }

  // Festive wreath on the inside of the entry door (x: 1.14, y: 1.62, z: +2.84)
  const drX = 1.14, drY = 1.62, drZ = 2.84;
  add(root, torus, pineMat, drX, drY, drZ, 0.24, 0.24, 0.24);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    add(root, sph, berryMat, drX + Math.cos(a) * 0.24, drY + Math.sin(a) * 0.24, drZ - 0.055, 0.025, 0.025, 0.025);
  }
  add(root, sph, velvetRed, drX, drY + 0.24, drZ - 0.06, 0.068, 0.044, 0.034);
  // Welcome doormat in front of entry door
  add(root, box, trackM(new T.MeshLambertMaterial({ map: doorMatTex })), 1.14, 0.010, 2.40, 0.86, 0.018, 0.46);

  // --- 5B. RICH LOUNGE, CONSOLE & CORNER DETAILS (fills empty right/entry nook!) ---
  // 1. Under-console styling: 3 woven baskets + 2 tucked wrapped gifts + mini pine/berry garland across console front
  for (const [bx, filled] of [[2.58, false], [3.06, true], [3.54, false]]) {
    add(root, box, wickerMat, bx, 0.16, 2.66, 0.36, 0.30, 0.32);
    add(root, box, woodDark, bx, 0.315, 2.66, 0.38, 0.03, 0.34);
    if (filled) {
      add(root, cyl, plaidMat, bx - 0.07, 0.34, 2.65, 0.068, 0.28, 0.068, 0.15, 0.3, -0.35);
      add(root, cyl, creamMat, bx + 0.08, 0.33, 2.67, 0.062, 0.26, 0.062, -0.18, -0.2, 0.28);
    }
  }
  // Low slatted wooden shelf resting between console legs holding the baskets
  add(root, box, woodWarm, 3.04, 0.035, 2.66, 1.56, 0.04, 0.34);
  // Tucked gift boxes beside left end of console
  add(root, box, velvetGreen, 2.02, 0.13, 2.62, 0.24, 0.26, 0.24, 0, 0.34, 0);
  add(root, box, goldMat, 2.02, 0.13, 2.62, 0.25, 0.036, 0.25, 0, 0.34, 0);
  add(root, box, goldMat, 2.02, 0.13, 2.62, 0.036, 0.27, 0.25, 0, 0.34, 0);
  add(root, box, creamMat, 1.96, 0.315, 2.62, 0.17, 0.12, 0.17, 0, -0.25, 0);
  add(root, box, velvetRed, 1.96, 0.315, 2.62, 0.18, 0.025, 0.04, 0, -0.25, 0);
  add(root, box, velvetRed, 1.96, 0.315, 2.62, 0.04, 0.025, 0.18, 0, -0.25, 0);

  // Lush evergreen garland + berries + twinkling warm micro-lights draped across front edge of console
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const gx = 2.20 + t * 1.68;
    const gy = 0.85 - 0.065 * Math.abs(Math.sin(t * Math.PI * 2));
    add(root, sph, pineMat, gx, gy, 2.41, 0.068, 0.048, 0.055);
    if (i % 3 === 1) add(root, sph, berryMat, gx, gy - 0.02, 2.365, 0.018, 0.018, 0.018);
    if (i % 2 === 0) {
      const lm = trackM(new T.SpriteMaterial({
        map: glow, color: 0xffd27c, transparent: true, opacity: 0.72,
        blending: T.AdditiveBlending, depthWrite: false,
      }));
      const sp = new T.Sprite(lm);
      sp.position.set(gx, gy - 0.03, 2.34);
      sp.scale.setScalar(0.14);
      root.add(sp);
      twinkle.push({ mat: lm, phase: i * 0.8 });
    }
  }

  // 2. Empty far-right corner (x: 4.55..5.85, z: +1.95..+2.85): Blanket ladder + Potted lit pine + Cozy basket
  // Wooden blanket ladder leaning warmly against the corner wall
  const lad = new T.Group();
  lad.position.set(5.58, 0, 2.58);
  lad.rotation.set(-0.20, -Math.PI * 0.78, 0);
  add(lad, cyl, woodWarm, -0.22, 0.92, 0, 0.024, 1.84, 0.024);
  add(lad, cyl, woodWarm, 0.22, 0.92, 0, 0.024, 1.84, 0.024);
  for (const ry of [0.42, 0.82, 1.22, 1.58]) {
    add(lad, cyl, woodWarm, 0, ry, 0, 0.018, 0.44, 0.018, 0, 0, Math.PI / 2);
  }
  // Folded red tartan plaid throw & cream knit throw hanging over ladder rungs
  add(lad, box, plaidMat, 0, 1.12, 0.03, 0.34, 0.36, 0.065);
  add(lad, box, creamMat, 0, 0.72, 0.03, 0.34, 0.34, 0.065);
  root.add(lad);

  // Tall cozy potted corner Christmas cypress in a cream ceramic planter with twinkling lights
  const cpX = 4.78, cpZ = 2.48;
  add(root, cyl, creamMat, cpX, 0.19, cpZ, 0.21, 0.38, 0.21);
  add(root, cyl, goldMat, cpX, 0.36, cpZ, 0.225, 0.035, 0.225);
  add(root, cyl, woodDark, cpX, 0.44, cpZ, 0.045, 0.24, 0.045);
  for (let i = 0; i < 5; i++) {
    add(root, cone, i % 2 ? pineLightMat : pineMat, cpX, 0.64 + i * 0.26, cpZ, 0.36 - i * 0.062, 0.42 - i * 0.035, 0.36 - i * 0.062);
  }
  add(root, sph, goldMat, cpX, 1.80, cpZ, 0.042, 0.042, 0.042);
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const ang = i * 2.1;
    const rad = 0.30 - t * 0.21;
    const lm = trackM(new T.SpriteMaterial({
      map: glow, color: 0xffd27c, transparent: true, opacity: 0.78,
      blending: T.AdditiveBlending, depthWrite: false,
    }));
    const sp = new T.Sprite(lm);
    sp.position.set(cpX + Math.cos(ang) * rad, 0.56 + t * 1.05, cpZ + Math.sin(ang) * rad);
    sp.scale.setScalar(0.16);
    root.add(sp);
    twinkle.push({ mat: lm, phase: i * 0.9 + 2 });
  }

  // Tiny brass bell cluster tucked onto right lower edge of entry door wreath
  for (const [ox, oy] of [[-0.06, -0.18], [0.06, -0.19]]) {
    add(root, cone, goldMat, drX + ox, drY + oy, drZ - 0.075, 0.038, 0.06, 0.038);
  }
  // Vintage coat hook rail with red knit scarf hanging just left of the console
  add(root, box, woodDark, 1.96, 1.48, 2.94, 0.38, 0.07, 0.04);
  for (const hx of [1.86, 1.96, 2.06]) {
    add(root, sph, brassMat, hx, 1.48, 2.91, 0.015, 0.015, 0.025);
  }
  add(root, box, plaidMat, 1.96, 1.18, 2.90, 0.11, 0.58, 0.055);
  add(root, box, creamMat, 1.96, 0.89, 2.90, 0.11, 0.04, 0.055);

  // Cute cozy red slippers resting neatly beside the entry door
  for (const sx of [1.74, 1.88]) {
    add(root, sph, velvetRed, sx, 0.045, 2.34, 0.055, 0.045, 0.11);
    add(root, box, creamMat, sx, 0.07, 2.40, 0.085, 0.03, 0.08);
  }

  // 3. Enrich Settee, Tea Table & Floor-Lamp Corner
  // Center lumbar bolster cushion in cozy cream knit on the green settee
  add(root, sph, creamMat, 5.56, 0.62, 0.82, 0.10, 0.14, 0.24);
  add(root, box, goldMat, 5.47, 0.62, 0.82, 0.015, 0.06, 0.40);
  // Folded red tartan plaid throw draped warmly over the right arm of the settee
  add(root, box, plaidMat, 5.44, 0.72, 1.84, 0.38, 0.10, 0.19);
  add(root, box, plaidMat, 5.44, 0.50, 1.92, 0.36, 0.42, 0.055);
  add(root, box, creamMat, 5.44, 0.28, 1.92, 0.36, 0.04, 0.055);

  // Small ceramic cookie plate with gingerbread cookies on tea table (clear of existing bowl & books)
  add(root, cyl, creamMat, 4.48, 0.552, 0.86, 0.088, 0.018, 0.088);
  for (const [cx, cz] of [[-0.028, -0.02], [0.028, -0.01], [0.0, 0.032]]) {
    add(root, cyl, woodWarm, 4.48 + cx, 0.568, 0.86 + cz, 0.024, 0.014, 0.024);
  }
  // Mini evergreen berry ring around the tea table candle
  add(root, torus, pineMat, tcX, trY + 0.022, tcZ, 0.072, 0.22, 0.072, Math.PI / 2, 0, 0);

  // Wicker magazine/log basket & warm mini lantern tucked left of the floor lamp (x: 5.38, z: -1.48)
  add(root, cyl, wickerMat, 5.38, 0.15, -1.48, 0.19, 0.30, 0.19);
  add(root, box, velvetRed, 5.34, 0.29, -1.46, 0.16, 0.24, 0.03, 0.15, 0.2, 0.25);
  add(root, box, creamMat, 5.42, 0.28, -1.50, 0.16, 0.22, 0.03, -0.18, -0.1, -0.22);

  // Heirloom brass wall clock reading 11:55 PM above the floor lamp (CircleGeometry keeps XII upright!)
  add(root, cyl, brassMat, 5.965, 1.84, -1.55, 0.24, 0.045, 0.24, 0, 0, Math.PI / 2);
  add(root, trackG(new T.CircleGeometry(0.215, 28)), trackM(new T.MeshBasicMaterial({ map: clockTex })), 5.936, 1.84, -1.55, 1, 1, 1, 0, -Math.PI / 2, 0);

  // --- 6. FRAMED HOLIDAY ART PRINTS ON SETTEE WALL (x = 5.95) ---
  for (const [az, texImg] of [[-0.08, artHollyTex], [1.18, artTreeTex]]) {
    add(root, box, brassMat, 5.97, 1.72, az, 0.045, 0.80, 0.64);
    add(root, box, creamMat, 5.948, 1.72, az, 0.015, 0.72, 0.56);
    add(root, box, trackM(new T.MeshBasicMaterial({ map: texImg })), 5.938, 1.72, az, 0.01, 0.64, 0.48);
  }

  // --- 7. HANGING GLOWING PAPER MORAVIAN STARS FROM CEILING ---
  for (const [sx, sy, sz, rad, ph] of [
    [2.35, 2.58, -4.52, 0.11, 0.2], // delicate star framing upper window without blocking aurora/moon
    [3.12, 2.44, -1.65, 0.17, 1.8], // cozy center-room pendant star
  ]) {
    const sg = new T.Group();
    sg.position.set(sx, sy, sz);
    // Cord up to ceiling
    add(sg, cyl, brassMat, 0, (3.0 - sy) / 2, 0, 0.006, 3.0 - sy, 0.006);
    // 3D intersecting octahedra points for classic Moravian star silhouette
    const starGeo = trackG(new T.OctahedronGeometry(rad, 0));
    add(sg, starGeo, starPaperMat, 0, 0, 0, 1, 1.15, 1);
    add(sg, starGeo, starPaperMat, 0, 0, 0, 1.0, 1.0, 1.0, Math.PI / 4, Math.PI / 4, 0);
    const hm = trackM(new T.SpriteMaterial({
      map: glow, color: 0xffd185, transparent: true, opacity: 0.52,
      blending: T.AdditiveBlending, depthWrite: false,
    }));
    const sp = new T.Sprite(hm);
    sp.scale.setScalar(rad * 4.8);
    sg.add(sp);
    root.add(sg);
    hangingStars.push({ group: sg, mat: hm, phase: ph });
  }

  // --- 8. SUBTLE WARM FLOATING DUST MOTES INDOORS ---
  const moteCount = 90;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3 + 0] = 0.7 + ((i * 71) % 480) / 100;
    motePos[i * 3 + 1] = 0.4 + ((i * 53) % 230) / 100;
    motePos[i * 3 + 2] = -4.5 + ((i * 97) % 680) / 100;
  }
  const moteGeo = trackG(new T.BufferGeometry());
  moteGeo.setAttribute('position', new T.BufferAttribute(motePos, 3));
  const moteMat = trackM(new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, glow: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `uniform float time; varying float vFade; void main(){
      vec3 p = position;
      p.y += 0.14 * sin(time * 0.4 + p.x * 2.1 + p.z);
      p.x += 0.10 * cos(time * 0.3 + p.y * 1.9);
      vFade = 0.5 + 0.5 * sin(time * 1.1 + p.x * 5.0 + p.z * 3.0);
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = clamp(10.0 / max(0.3, -mv.z), 1.0, 2.8);
    }`,
    fragmentShader: `uniform float glow; varying float vFade; void main(){
      float d = length(gl_PointCoord - 0.5);
      if (d > 0.5) discard;
      float a = (1.0 - d * 2.0) * vFade * 0.34 * glow;
      gl_FragColor = vec4(1.0, 0.87, 0.64, a);
    }`,
  }));
  root.add(new T.Points(moteGeo, moteMat));

  return {
    update(time, cue) {
      const warmLevel = Math.max(0.28, cue[3]);
      moteMat.uniforms.time.value = time;
      moteMat.uniforms.glow.value = warmLevel;
      for (const f of flames) {
        const flick = 0.88 + 0.18 * Math.sin(time * 11.7 + f.phase) + 0.08 * Math.sin(time * 23.3 + f.phase * 2);
        f.mesh.scale.set(0.014 * f.baseScale * (0.9 + 0.1 * flick), 0.028 * f.baseScale * flick, 0.014 * f.baseScale * (0.9 + 0.1 * flick));
        f.mesh.position.y = f.baseY + 0.004 * (flick - 1);
      }
      for (const h of halos) {
        h.mat.opacity = h.base * (0.85 + 0.18 * Math.sin(time * 9.5 + h.phase)) * Math.max(0.5, warmLevel);
      }
      for (const tw of twinkle) {
        tw.mat.opacity = Math.max(0.25, warmLevel) * (0.58 + 0.34 * Math.sin(time * 2.4 + tw.phase));
      }
      for (const hs of hangingStars) {
        hs.group.rotation.y = Math.sin(time * 0.28 + hs.phase) * 0.18;
        hs.mat.opacity = 0.34 + 0.26 * warmLevel;
      }
    },
    dispose() {
      group.remove(root);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
    },
  };
}
