import * as T from './vendor/three.module.min.js';

// Adds rich heritage cottage architecture to the ceiling, floor, and walls:
// - Tongue-and-groove planked ceiling + coffered timber beam grid + iron straps + corbels + crown molding + beam fairy lights
// - Wide-plank staggered oak floor texture + warm satin finish + woven entry wool runner
// - Framed board-and-batten wainscoting + chair rails + chunky baseboards + corner timber posts + brass wall sconces
// Coordinates are Three.js world space: x [0, 6], y [0, 3], z [-5 (window), +3 (entry)].

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvasTex(w, h, draw, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  if (repeatX !== 1 || repeatY !== 1) {
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
  }
  t.needsUpdate = true;
  return t;
}

export function installArchitecture(group, data, glow) {
  const root = new T.Group();
  root.name = 'room-architecture';
  group.add(root);

  const geos = [];
  const mats = [];
  const texs = [];
  const trackG = (g) => { g.userData.local = true; geos.push(g); return g; };
  const trackM = (m) => { mats.push(m); return m; };
  const trackT = (t) => { texs.push(t); return t; };

  const box = trackG(new T.BoxGeometry(1, 1, 1));
  const cyl = trackG(new T.CylinderGeometry(1, 1, 1, 14));
  const cone = trackG(new T.ConeGeometry(1, 1, 14));
  const sph = trackG(new T.SphereGeometry(1, 12, 10));

  const add = (parent, g, m, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => {
    const mesh = new T.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    if (rx || ry || rz) mesh.rotation.set(rx, ry, rz);
    parent.add(mesh);
    return mesh;
  };

  // --- TEXTURES ---
  // 1. Rich wide-plank staggered oak floor (warm honey-amber-walnut variation, grain, seams, wooden pegs)
  const floorTex = trackT(makeCanvasTex(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#4a2b17';
    ctx.fillRect(0, 0, w, h);
    const rng = seeded(710);
    const rows = 12;
    const rh = h / rows;
    const palette = [
      [112, 68, 36], [96, 56, 30], [124, 76, 41], [86, 50, 26], [104, 62, 33], [118, 72, 38],
    ];
    for (let r = 0; r < rows; r++) {
      let x = -(rng() * 180);
      while (x < w) {
        const pw = 240 + rng() * 200;
        const [br, bg, bb] = palette[Math.floor(rng() * palette.length)];
        const shift = (rng() - 0.5) * 18;
        ctx.fillStyle = `rgb(${Math.round(br + shift)},${Math.round(bg + shift * 0.7)},${Math.round(bb + shift * 0.5)})`;
        ctx.fillRect(x + 2, r * rh + 2, pw - 4, rh - 4);

        // Fine woodgrain streaks along plank
        for (let g = 0; g < 22; g++) {
          const gy = r * rh + 4 + rng() * (rh - 8);
          ctx.strokeStyle = rng() > 0.45 ? 'rgba(38,20,9,0.22)' : 'rgba(220,168,112,0.14)';
          ctx.lineWidth = 1 + rng() * 2.2;
          ctx.beginPath();
          ctx.moveTo(x + 3, gy);
          ctx.bezierCurveTo(x + pw * 0.35, gy + (rng() - 0.5) * 6, x + pw * 0.7, gy + (rng() - 0.5) * 6, x + pw - 3, gy + (rng() - 0.5) * 3);
          ctx.stroke();
        }

        // Occasional subtle wood knot
        if (rng() > 0.68) {
          const kx = x + 36 + rng() * (pw - 72);
          const ky = r * rh + 16 + rng() * (rh - 32);
          ctx.fillStyle = 'rgba(42,22,10,0.45)';
          ctx.beginPath(); ctx.ellipse(kx, ky, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        }

        // Crisp bevel highlight & shadow groove
        ctx.fillStyle = 'rgba(255,214,162,0.08)';
        ctx.fillRect(x + 2, r * rh + 2, pw - 4, 3);
        ctx.fillStyle = 'rgba(22,10,4,0.55)';
        ctx.fillRect(x, r * rh, pw, 2);
        ctx.fillRect(x, r * rh, 2.5, rh);

        // Heritage wooden dowel pegs at plank butt ends
        ctx.fillStyle = 'rgba(34,17,7,0.55)';
        ctx.beginPath(); ctx.arc(x + 12, r * rh + rh * 0.28, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 12, r * rh + rh * 0.72, 2.5, 0, Math.PI * 2); ctx.fill();

        x += pw;
      }
    }
  }, 2, 2.4));

  // 2. Warm tongue-and-groove planked timber ceiling
  const ceilTex = trackT(makeCanvasTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#3a2214';
    ctx.fillRect(0, 0, w, h);
    const rng = seeded(820);
    const rows = 14;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const shade = 78 + Math.floor((rng() - 0.5) * 24);
      ctx.fillStyle = `rgb(${shade + 24},${Math.round(shade * 0.74)},${Math.round(shade * 0.44)})`;
      ctx.fillRect(0, r * rh + 2, w, rh - 4);
      for (let g = 0; g < 14; g++) {
        const gy = r * rh + 3 + rng() * (rh - 6);
        ctx.strokeStyle = rng() > 0.5 ? 'rgba(32,16,8,0.22)' : 'rgba(218,170,118,0.12)';
        ctx.lineWidth = 1 + rng() * 1.6;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy + (rng() - 0.5) * 4);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(20,10,4,0.58)';
      ctx.fillRect(0, r * rh, w, 2.5);
      ctx.fillStyle = 'rgba(255,220,175,0.06)';
      ctx.fillRect(0, r * rh + 2.5, w, 2);
    }
  }, 1.5, 2.2));

  // 3. Woven festive entry runner (burgundy, forest green, cream & gold geometric weave)
  const runnerTex = trackT(makeCanvasTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#6f1d1f';
    ctx.fillRect(0, 0, w, h);
    // Border stripes
    ctx.strokeStyle = '#d4b276'; ctx.lineWidth = 10; ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.strokeStyle = '#1b402b'; ctx.lineWidth = 14; ctx.strokeRect(36, 36, w - 72, h - 72);
    ctx.strokeStyle = '#ead9b8'; ctx.lineWidth = 4; ctx.strokeRect(48, 48, w - 96, h - 96);
    // Diamond medallions along center
    for (const cy of [120, 256, 392]) {
      ctx.fillStyle = '#1c442d';
      ctx.beginPath(); ctx.moveTo(w / 2, cy - 48); ctx.lineTo(w / 2 + 52, cy); ctx.lineTo(w / 2, cy + 48); ctx.lineTo(w / 2 - 52, cy); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#d8b674'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#b9833a';
      ctx.beginPath(); ctx.moveTo(w / 2, cy - 18); ctx.lineTo(w / 2 + 18, cy); ctx.lineTo(w / 2, cy + 18); ctx.lineTo(w / 2 - 18, cy); ctx.closePath(); ctx.fill();
    }
  }));

  // --- MATERIALS ---
  const floorMat = trackM(new T.MeshStandardMaterial({
    map: floorTex, roughness: 0.56, metalness: 0.05,
    emissive: 0x3a2010, emissiveIntensity: 0.34,
  }));
  const ceilMat = trackM(new T.MeshLambertMaterial({
    map: ceilTex, color: 0xe6d2bc,
    emissive: 0x352012, emissiveIntensity: 0.40,
  }));
  const beamMat = trackM(new T.MeshLambertMaterial({
    color: 0x3b2213, emissive: 0x1a0e07, emissiveIntensity: 0.36,
  }));
  const trimDark = trackM(new T.MeshLambertMaterial({
    color: 0x331d11, emissive: 0x160c06, emissiveIntensity: 0.32,
  }));
  const wainscotBase = trackM(new T.MeshLambertMaterial({
    color: 0x4b2a17, emissive: 0x241309, emissiveIntensity: 0.36,
  }));
  const wainscotFrame = trackM(new T.MeshLambertMaterial({
    color: 0x371f11, emissive: 0x1b0e07, emissiveIntensity: 0.34,
  }));
  const ironMat = trackM(new T.MeshStandardMaterial({ color: 0x1e2024, metalness: 0.65, roughness: 0.45 }));
  const brassMat = trackM(new T.MeshStandardMaterial({ color: 0xd0a04f, metalness: 0.72, roughness: 0.28 }));
  const shadeMat = trackM(new T.MeshBasicMaterial({ color: 0xffdfab }));
  const pineMat = trackM(new T.MeshLambertMaterial({ color: 0x1a3f28, emissive: 0x0a1c11, emissiveIntensity: 0.30 }));
  const berryMat = trackM(new T.MeshBasicMaterial({ color: 0xc82a27 }));

  // Keep track of animated warm glows / fairy lights
  const beamLights = [];
  const sconceHalos = [];

  // --- 1. COZY PLANKED CEILING & COFFERED TIMBER BEAMS ---
  // Planked ceiling plane right beneath the flat room ceiling (y = 2.992)
  const ceilPlane = add(root, trackG(new T.PlaneGeometry(6.0, 8.0)), ceilMat, 3.0, 2.992, -1.0, 1, 1, 1, Math.PI / 2, 0, 0);
  ceilPlane.receiveShadow = true;

  // Complete heritage beam rhythm matching existing room.json beams (-3.30, -1.50) + adding (+0.20, +1.70)
  const allBeamsZ = [-3.30, -1.50, 0.20, 1.70];
  for (const bz of [0.20, 1.70]) {
    add(root, box, beamMat, 3.0, 2.90, bz, 6.0, 0.20, 0.18);
  }
  // Iron strap brackets, brass rivets & timber wall corbels on ALL 4 main beams!
  for (const bz of allBeamsZ) {
    for (const bx of [0.95, 3.0, 5.05]) {
      add(root, box, ironMat, bx, 2.895, bz, 0.06, 0.212, 0.194);
      for (const sz of [-0.10, 0.10]) {
        add(root, sph, brassMat, bx, 2.84, bz + sz, 0.012, 0.012, 0.012);
        add(root, sph, brassMat, bx, 2.94, bz + sz, 0.012, 0.012, 0.012);
      }
    }
    // Carved angled wall corbels (knee braces) supporting beam ends; keep greeting wall swag/lettering clear on x=0
    if (bz < -1.0) add(root, box, beamMat, 0.14, 2.71, bz, 0.28, 0.09, 0.13, 0, 0, 0.72);
    add(root, box, beamMat, 5.86, 2.71, bz, 0.28, 0.09, 0.13, 0, 0, -0.72);
  }
  // Secondary coffered ceiling joists running front-to-back (window to entry)
  for (const jx of [1.50, 3.00, 4.50]) {
    add(root, box, beamMat, jx, 2.935, -1.0, 0.11, 0.11, 8.0);
  }

  // Dark walnut crown molding wrapping all 4 walls
  add(root, box, trimDark, 3.0, 2.94, -4.96, 6.0, 0.11, 0.08);
  add(root, box, trimDark, 3.0, 2.94, 2.96, 6.0, 0.11, 0.08);
  add(root, box, trimDark, 0.04, 2.94, -1.0, 0.08, 0.11, 8.0);
  add(root, box, trimDark, 5.96, 2.94, -1.0, 0.08, 0.11, 8.0);

  // Subtle evergreen pine-and-berry garland wrapped along the central ceiling beam (z = -1.50)
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const gx = 0.28 + t * 5.44;
    const gy = 2.78 - 0.05 * Math.abs(Math.sin(t * Math.PI * 3));
    add(root, sph, pineMat, gx, gy, -1.40, 0.095, 0.068, 0.075);
    if (i % 4 === 2) {
      add(root, sph, berryMat, gx, gy - 0.04, -1.35, 0.022, 0.022, 0.022);
    }
    if (i % 3 === 1) {
      const lm = trackM(new T.SpriteMaterial({
        map: glow, color: 0xffd07a, transparent: true, opacity: 0.72,
        blending: T.AdditiveBlending, depthWrite: false,
      }));
      const sp = new T.Sprite(lm);
      sp.position.set(gx, gy - 0.065, -1.33);
      sp.scale.setScalar(0.18);
      root.add(sp);
      beamLights.push({ mat: lm, phase: i * 0.9, speed: 1.9 });
    }
  }

  // Draped warm fairy-light swags gently spanning between ceiling beams
  for (const [z0, z1] of [[-3.30, -1.50], [-1.50, 0.20], [0.20, 1.70]]) {
    for (const sx of [1.9, 3.6]) {
      for (let i = 1; i < 6; i++) {
        const t = i / 6;
        const z = z0 + t * (z1 - z0);
        const y = 2.81 - 0.14 * Math.sin(t * Math.PI);
        const lm = trackM(new T.SpriteMaterial({
          map: glow, color: 0xffd284, transparent: true, opacity: 0.65,
          blending: T.AdditiveBlending, depthWrite: false,
        }));
        const sp = new T.Sprite(lm);
        sp.position.set(sx + 0.06 * Math.sin(t * Math.PI), y, z);
        sp.scale.setScalar(0.14);
        root.add(sp);
        beamLights.push({ mat: lm, phase: sx + z * 1.3 + i, speed: 1.5 });
      }
    }
  }

  // Warm delicate fairy-light header draped above the window frame inside
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const x = 1.48 + t * 1.74;
    const y = 2.66 - 0.05 * Math.abs(Math.sin(t * Math.PI * 2));
    const lm = trackM(new T.SpriteMaterial({
      map: glow, color: 0xffd58b, transparent: true, opacity: 0.78,
      blending: T.AdditiveBlending, depthWrite: false,
    }));
    const sp = new T.Sprite(lm);
    sp.position.set(x, y, -4.90);
    sp.scale.setScalar(0.14);
    root.add(sp);
    beamLights.push({ mat: lm, phase: i * 0.7, speed: 2.1 });
  }

  // --- 2. WIDE-PLANK STAGGERED OAK FLOOR & COZY RUNNER ---
  const floorPlane = add(root, trackG(new T.PlaneGeometry(6.0, 8.0)), floorMat, 3.0, 0.002, -1.0, 1, 1, 1, -Math.PI / 2, 0, 0);
  floorPlane.receiveShadow = true;

  // Woven festive wool runner leading from the entry doormat into the living room
  add(root, box, trackM(new T.MeshLambertMaterial({ map: runnerTex, emissive: 0x240c0a, emissiveIntensity: 0.25 })), 1.14, 0.008, 1.18, 0.96, 0.012, 1.84);
  // Subtle cream fringe along runner short ends
  const fringeMat = trackM(new T.MeshLambertMaterial({ color: 0xe6d6bc }));
  for (const fz of [0.24, 2.12]) {
    add(root, box, fringeMat, 1.14, 0.007, fz, 0.94, 0.008, 0.05);
  }

  // --- 3. ARCHITECTURAL WALLS: CORNER POSTS, BASEBOARDS, WAINSCOTING, CHAIR RAILS ---
  // 4 Vertical dark walnut corner timber posts grounding the room
  for (const [cx, cz] of [[0.06, -4.94], [5.94, -4.94], [0.06, 2.94], [5.94, 2.94]]) {
    add(root, box, trimDark, cx, 1.50, cz, 0.12, 3.0, 0.12);
  }

  // Helper to place a clean framed board-and-batten wainscot segment + chair rail + baseboard
  function addWainscotWall({ axis, fixed, from, to, normal, underWindow = false }) {
    const len = to - from;
    if (len < 0.25) return;
    const mid = (from + to) / 2;
    const topY = underWindow ? 0.74 : 0.90;
    const bodyH = topY - 0.14;
    const bodyCY = 0.14 + bodyH / 2;
    const panelX = axis === 'x' ? fixed : mid;
    const panelZ = axis === 'x' ? mid : fixed;
    const sx = axis === 'x' ? 0.025 : len;
    const sz = axis === 'x' ? len : 0.025;
    const offX = axis === 'x' ? normal * 0.018 : 0;
    const offZ = axis === 'x' ? 0 : normal * 0.018;

    // Lower wainscot backing board
    add(root, box, wainscotBase, panelX, bodyCY, panelZ, sx, bodyH, sz);
    // Chunky baseboard / skirting (y: 0..0.14)
    add(root, box, trimDark, panelX + offX, 0.07, panelZ + offZ, axis === 'x' ? 0.048 : len, 0.14, axis === 'x' ? len : 0.048);
    // Beveled chair rail cap (omitted under window sill so glass stays unobstructed)
    if (!underWindow) {
      add(root, box, trimDark, panelX + offX, 0.92, panelZ + offZ, axis === 'x' ? 0.056 : len, 0.065, axis === 'x' ? len : 0.056);
    }

    // Recessed vertical battens forming classic cottage squares
    const panels = Math.max(1, Math.round(len / 0.62));
    for (let i = 0; i <= panels; i++) {
      const p = from + (i / panels) * len;
      const bx = axis === 'x' ? fixed + normal * 0.022 : p;
      const bz = axis === 'x' ? p : fixed + normal * 0.022;
      add(root, box, wainscotFrame, bx, bodyCY, bz, axis === 'x' ? 0.032 : 0.055, bodyH - 0.02, axis === 'x' ? 0.055 : 0.032);
    }
    // Lower & upper horizontal molding frame bars inside wainscot bay
    add(root, box, wainscotFrame, panelX + offX * 0.9, 0.22, panelZ + offZ * 0.9, axis === 'x' ? 0.028 : len, 0.04, axis === 'x' ? len : 0.028);
    add(root, box, wainscotFrame, panelX + offX * 0.9, topY - 0.09, panelZ + offZ * 0.9, axis === 'x' ? 0.028 : len, 0.04, axis === 'x' ? len : 0.028);
  }

  // Right / settee wall (x = 5.98, facing -X)
  addWainscotWall({ axis: 'x', fixed: 5.98, from: -4.88, to: 2.88, normal: -1 });
  // Fireplace / greeting wall (x = 0.02, facing +X): stays cleanly below lettering (y = 1.03..2.68) and clears hearth!
  addWainscotWall({ axis: 'x', fixed: 0.02, from: -1.88, to: 2.88, normal: 1 });
  // Window wall (z = -4.98, facing +Z): clear of window curtains & bookshelf!
  addWainscotWall({ axis: 'z', fixed: -4.98, from: 1.45, to: 3.25, normal: 1, underWindow: true }); // cleanly under window sill!
  addWainscotWall({ axis: 'z', fixed: -4.98, from: 4.62, to: 5.88, normal: 1 }); // right of bookshelf
  // Entry wall (z = +2.98, facing -Z): clears entry door [0.59, 1.69]!
  addWainscotWall({ axis: 'z', fixed: 2.98, from: 0.12, to: 0.56, normal: -1 });
  addWainscotWall({ axis: 'z', fixed: 2.98, from: 1.72, to: 5.88, normal: -1 });

  // Vertical upper wall pilaster strips adding subtle architectural rhythm on bare upper wall bays
  for (const pz of [-2.45, 2.40]) {
    add(root, box, wainscotFrame, 5.975, 1.92, pz, 0.035, 1.96, 0.075);
  }
  add(root, box, wainscotFrame, 4.68, 1.92, -4.975, 0.075, 1.96, 0.035);
  add(root, box, wainscotFrame, 5.88, 1.92, -4.975, 0.075, 1.96, 0.035);

  // --- 4. WARM BRASS WALL SCONCES (COZY AMBER WALL GLOW POOLS) ---
  function addSconce(x, y, z, rotY) {
    const sc = new T.Group();
    sc.position.set(x, y, z);
    sc.rotation.y = rotY;
    // Backplate, curved brass arm, socket, warm pleated lampshade
    add(sc, cyl, brassMat, 0, 0, 0.015, 0.068, 0.03, 0.068, Math.PI / 2, 0, 0);
    add(sc, cyl, brassMat, 0, -0.02, 0.085, 0.012, 0.14, 0.012, Math.PI / 2, 0, 0);
    add(sc, cyl, brassMat, 0, 0.03, 0.14, 0.015, 0.09, 0.015);
    add(sc, cone, shadeMat, 0, 0.11, 0.14, 0.092, 0.13, 0.092);
    // Warm amber wall-wash halo sprite
    const hm = trackM(new T.SpriteMaterial({
      map: glow, color: 0xffc672, transparent: true, opacity: 0.62,
      blending: T.AdditiveBlending, depthWrite: false,
    }));
    const sp = new T.Sprite(hm);
    sp.position.set(0, 0.09, 0.16);
    sp.scale.setScalar(0.95);
    sc.add(sp);
    root.add(sc);
    sconceHalos.push({ mat: hm, base: 0.62 });
  }

  // Pair flanking the settee wall framed holiday art prints
  addSconce(5.96, 1.76, -0.78, -Math.PI / 2);
  addSconce(5.96, 1.76, 1.84, -Math.PI / 2);
  // Pair flanking the antique gold mirror on the window wall
  addSconce(4.78, 1.76, -4.96, 0);
  addSconce(5.80, 1.76, -4.96, 0);
  // Pair flanking the entry wall door / console
  addSconce(0.32, 1.78, 2.96, Math.PI);
  addSconce(4.22, 1.78, 2.96, Math.PI);

  return {
    update(time, cue) {
      const warm = Math.max(0.30, cue[3]);
      floorMat.emissiveIntensity = 0.28 + 0.18 * Math.max(cue[2], warm);
      ceilMat.emissiveIntensity = 0.30 + 0.20 * warm;
      for (const bl of beamLights) {
        bl.mat.opacity = Math.max(0.28, warm) * (0.58 + 0.30 * Math.sin(time * bl.speed + bl.phase));
      }
      for (const sh of sconceHalos) {
        sh.mat.opacity = sh.base * (0.45 + 0.62 * warm);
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
