import * as T from './vendor/three.module.min.js';
import { installCottage } from './cottage.js';
import { installSanta } from './santa.js';
import { installMeet } from './meet.js';

// Adds an interactive "Step outside for fireworks" door experience:
// 1. Floating cute prompt on the inside of the entry door + raycast click/tap on the door
// 2. Smooth fade transition to a richly detailed fenced snowy front lawn (cannot walk into the street!)
// 3. Closed ornate wrought-iron double gate, festive cottage exterior, garden shrubs/berries/flowers/bench,
//    pathway bollard lights, frosted holly, street lamp wreaths & festooned street lights
// 4. Spectacular 3D physics-based fireworks engine (5 burst styles, sky-click launch, Auto Show, subtle audio)

const DOOR_CENTER = new T.Vector3(1.14, 1.48, 2.86);
const INSIDE_SPAWN = { pos: new T.Vector3(1.85, 1.65, 1.35), yaw: -0.35, pitch: -0.05 };
const OUTSIDE_SPAWN = { pos: new T.Vector3(0.45, 1.62, -7.25), yaw: 0.08, pitch: 0.14 };

// Front lawn walkable bounds (keeps player safely inside the yard, right up near the gate & wall, clear of porch deck)
const LAWN_BOUNDS = { minX: -2.85, maxX: 6.15, minZ: -8.98, maxZ: -6.92 };

const DOOR_QUIPS = [
  'best seats on the front lawn ✨',
  'bundle up… it’s snowing ❄️',
  'click the door for the show 🎆',
];

const FIREWORK_PALETTES = [
  // 0: Golden Brocade Crown
  { core: 0xfff3c9, outer: 0xffb84d, drag: 0.966, gravity: 1.55, speed: 7.9, life: 2.65, mode: 'sphere', crossette: false },
  // 1: Crimson & Emerald Christmas Peony
  { core: 0xff3b52, outer: 0x3ef08a, drag: 0.956, gravity: 1.35, speed: 7.6, life: 2.35, mode: 'sphere', crossette: false },
  // 2: Sapphire & Ice-Silver Willow
  { core: 0x6ec5ff, outer: 0xf4f9ff, drag: 0.971, gravity: 1.85, speed: 7.1, life: 2.85, mode: 'sphere', crossette: false },
  // 3: Rose-Gold Saturn Double Ring
  { core: 0xffe49c, outer: 0xff9ec2, drag: 0.961, gravity: 1.18, speed: 8.3, life: 2.35, mode: 'ring', crossette: false },
  // 4: Grand Multi-Color Crossette (splits into secondary mini-bursts!)
  { core: 0xfff0b0, outer: 0xc28cff, drag: 0.958, gravity: 1.35, speed: 7.8, life: 1.72, mode: 'sphere', crossette: true },
  // 5: Warm White Strobe Glitter
  { core: 0xffffff, outer: 0xffe6b3, drag: 0.968, gravity: 1.12, speed: 7.4, life: 2.75, mode: 'strobe', crossette: false },
  // 6: Spiral Comet Finale
  { core: 0xffc864, outer: 0x5eead4, drag: 0.962, gravity: 1.38, speed: 8.1, life: 2.45, mode: 'spiral', crossette: false },
  // 7: Giant Glowing Golden 5-Point Christmas Star!
  { core: 0xffffff, outer: 0xffd56a, drag: 0.964, gravity: 0.78, speed: 8.2, life: 2.85, mode: 'star', crossette: false },
];

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function injectStyles() {
  if (document.getElementById('xmas-yard-styles')) return;
  const style = document.createElement('style');
  style.id = 'xmas-yard-styles';
  style.textContent = `
    #door-popup {
      position: fixed;
      z-index: 4;
      left: 0;
      top: 0;
      transform: translate(-50%, -100%);
      cursor: pointer;
      user-select: none;
      display: none;
      flex-direction: column;
      align-items: center;
      background: linear-gradient(180deg, #1b2844 0%, #111b30 100%);
      color: #fff6e6;
      border: 2px solid #d5a95a;
      border-radius: 16px;
      padding: 8px 14px 7px;
      box-shadow: 0 10px 26px rgba(0,0,0,0.48), 0 0 22px rgba(130,180,255,0.34);
      font-family: Georgia, serif;
      text-align: center;
      white-space: nowrap;
      animation: doorBob 2.4s ease-in-out infinite;
    }
    #door-popup:hover {
      box-shadow: 0 12px 30px rgba(0,0,0,0.58), 0 0 30px rgba(255,214,122,0.55);
    }
    #door-popup .dp-title {
      font-size: 13.5px;
      font-weight: 700;
      color: #ffe4ad;
      letter-spacing: 0.2px;
    }
    #door-popup .dp-sub {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11px;
      color: #c5d6f2;
      margin-top: 2px;
    }
    #door-popup::after {
      content: '';
      position: absolute;
      bottom: -9px;
      left: 50%;
      width: 14px;
      height: 14px;
      margin-left: -7px;
      background: #111b30;
      border-right: 2px solid #d5a95a;
      border-bottom: 2px solid #d5a95a;
      transform: rotate(45deg);
    }
    @keyframes doorBob {
      0%, 100% { margin-top: 0px; }
      50% { margin-top: -7px; }
    }

    #yard-fade {
      position: fixed;
      inset: 0;
      z-index: 30;
      background: #0b101d;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.36s ease;
    }
    #yard-fade.active { opacity: 1; pointer-events: auto; }

    #yard-bar {
      position: fixed;
      z-index: 5;
      left: 50%;
      bottom: 56px;
      transform: translateX(-50%);
      display: none;
      align-items: center;
      gap: 6px;
      flex-wrap: nowrap;
      justify-content: center;
      max-width: calc(100vw - 20px);
      background: rgba(18, 17, 22, 0.72);
      border: 1px solid rgba(255, 226, 176, 0.22);
      border-radius: 999px;
      padding: 5px;
      box-shadow: 0 10px 28px rgba(0,0,0,0.44);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
    }
    #yard-bar.show { display: flex; }
    .yb-btn {
      font: 500 13px system-ui, -apple-system, sans-serif;
      min-height: 34px;
      padding: 6px 14px;
      border-radius: 999px;
      cursor: pointer;
      border: 1px solid transparent;
      background: rgba(255, 244, 224, 0.10);
      color: #f7ebd6;
      white-space: nowrap;
      transition: transform 0.12s ease, background 0.15s ease;
    }
    .yb-btn:hover { background: rgba(255, 244, 224, 0.18); transform: translateY(-1px); }
    .yb-btn.fire {
      background: linear-gradient(180deg, #c6352e 0%, #8c1b1b 100%);
      color: #fff6e6;
      font-weight: 600;
      box-shadow: 0 2px 12px rgba(210, 62, 50, 0.42);
    }
    .yb-btn.fire:hover {
      background: linear-gradient(180deg, #dc4139 0%, #9f2222 100%);
    }
    .yb-btn[aria-pressed="true"] {
      background: #f1d7a3;
      color: #2b1f10;
      font-weight: 600;
    }

    #yard-hint {
      position: fixed;
      z-index: 4;
      top: 72px;
      left: 50%;
      transform: translateX(-50%);
      display: none;
      padding: 6px 14px;
      border-radius: 999px;
      background: rgba(16, 24, 42, 0.78);
      border: 1px solid rgba(213, 169, 90, 0.55);
      color: #ffebc7;
      font: 12.5px system-ui, -apple-system, sans-serif;
      pointer-events: none;
      white-space: nowrap;
    }
    #yard-hint.show { display: block; }

    @media (any-pointer: coarse), (max-width: 760px) {
      #yard-bar {
        top: max(64px, calc(env(safe-area-inset-top) + 56px));
        bottom: auto;
        gap: 4px;
        padding: 4px;
      }
      .yb-btn { font-size: 11.5px; min-height: 32px; padding: 5px 10px; }
      #door-popup .dp-title { font-size: 12px; }
      #door-popup .dp-sub { font-size: 10px; }
      #bench-popup { font-size: 9.5px; padding: 2px 7px; min-height: 0; }
      #yard-hint { display: none !important; }
    }
  `;
  document.head.appendChild(style);
}

// Realistic multi-layer Web Audio firework SFX (mortar thump, rising whistle, booming burst, crackling fizz + echo!)
function createFireworkAudio() {
  let ctx = null;
  const ensure = () => {
    try {
      ctx ??= new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    } catch {
      return null;
    }
  };
  const makeNoise = (c, dur, shapeFn) => {
    const buf = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = shapeFn(i / d.length);
    return buf;
  };
  return {
    playLaunch() {
      const c = ensure();
      if (!c) return;
      const now = c.currentTime;
      // 1. Crisp mortar tube thump right outside the gate
      const thump = c.createOscillator();
      thump.type = 'triangle';
      thump.frequency.setValueAtTime(105, now);
      thump.frequency.exponentialRampToValueAtTime(38, now + 0.16);
      const tGain = c.createGain();
      tGain.gain.setValueAtTime(0.001, now);
      tGain.gain.linearRampToValueAtTime(0.22, now + 0.012);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      thump.connect(tGain).connect(c.destination);
      thump.start(now); thump.stop(now + 0.20);

      // 2. Rising comet whoosh & faint whistle
      const dur = 0.62;
      const src = c.createBufferSource();
      src.buffer = makeNoise(c, dur, (t) => (Math.random() * 2 - 1) * (1 - t * 0.7));
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.exponentialRampToValueAtTime(2150, now + dur);
      filter.Q.value = 4.2;
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.10);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(filter).connect(gain).connect(c.destination);
      src.start(now);
    },
    playBurst(isCrackle = false) {
      const c = ensure();
      if (!c) return;
      const now = c.currentTime;
      // 1. Full deep chest-warming detonation boom
      const osc = c.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140 + Math.random() * 40, now);
      osc.frequency.exponentialRampToValueAtTime(26, now + 0.56);
      const oGain = c.createGain();
      oGain.gain.setValueAtTime(0.001, now);
      oGain.gain.linearRampToValueAtTime(isCrackle ? 0.14 : 0.26, now + 0.015);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.60);
      osc.connect(oGain).connect(c.destination);
      osc.start(now); osc.stop(now + 0.62);

      // 2. Mid-range air crack punch
      const punch = c.createBufferSource();
      punch.buffer = makeNoise(c, 0.28, (t) => (Math.random() * 2 - 1) * Math.pow(1 - t, 2.2));
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 780;
      const pGain = c.createGain();
      pGain.gain.setValueAtTime(isCrackle ? 0.12 : 0.22, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      punch.connect(lp).connect(pGain).connect(c.destination);
      punch.start(now);

      // 3. Glittering sparkle crackle tail (stereo randomized micro-pops!)
      const dur = isCrackle ? 0.65 : 1.35;
      const tail = c.createBufferSource();
      tail.buffer = makeNoise(c, dur, (t) => {
        const env = Math.pow(1 - t, 1.45);
        const pop = Math.random() < 0.022 ? 1.0 : Math.random() < 0.10 ? 0.55 : 0.14;
        return (Math.random() * 2 - 1) * env * pop;
      });
      const hp = c.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 1950;
      const sGain = c.createGain();
      sGain.gain.setValueAtTime(isCrackle ? 0.10 : 0.15, now + 0.04);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      tail.connect(hp).connect(sGain).connect(c.destination);
      tail.start(now + 0.04);
    },
    playCracklePop() {
      const c = ensure();
      if (!c) return;
      const now = c.currentTime;
      const src = c.createBufferSource();
      src.buffer = makeNoise(c, 0.18, (t) => (Math.random() * 2 - 1) * Math.pow(1 - t, 2.5));
      const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2600;
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      src.connect(hp).connect(gain).connect(c.destination);
      src.start(now);
    },
  };
}

export function installYard(world, camera, canvas, glow, getState) {
  injectStyles();
  const root = new T.Group();
  root.name = 'front-lawn-and-fireworks';
  world.add(root);

  const geos = [];
  const mats = [];
  const trackG = (g) => { g.userData.local = true; geos.push(g); return g; };
  const trackM = (m) => { mats.push(m); return m; };

  const box = trackG(new T.BoxGeometry(1, 1, 1));
  const cyl = trackG(new T.CylinderGeometry(1, 1, 1, 12));
  const cone = trackG(new T.ConeGeometry(1, 1, 12));
  const sph = trackG(new T.SphereGeometry(1, 10, 8));
  const torus = trackG(new T.TorusGeometry(1, 0.22, 8, 18));

  const add = (parent, g, m, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => {
    const mesh = new T.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    if (rx || ry || rz) mesh.rotation.set(rx, ry, rz);
    parent.add(mesh);
    return mesh;
  };

  // Materials (soft moonlit bounce so garden plants & cottage look lush and detailed at night!)
  const ironMat = trackM(new T.MeshStandardMaterial({ color: 0x1c222d, metalness: 0.62, roughness: 0.42, emissive: 0x0d131c, emissiveIntensity: 0.4 }));
  const goldMat = trackM(new T.MeshStandardMaterial({ color: 0xe0b256, metalness: 0.72, roughness: 0.28, emissive: 0x452d0a, emissiveIntensity: 0.35 }));
  const woodMat = trackM(new T.MeshLambertMaterial({ color: 0x5d3924, emissive: 0x1e130c, emissiveIntensity: 0.4 }));
  const woodDark = trackM(new T.MeshLambertMaterial({ color: 0x3b2316, emissive: 0x160e08, emissiveIntensity: 0.38 }));
  const sidingMat = trackM(new T.MeshLambertMaterial({ color: 0x7e6452, emissive: 0x241d19, emissiveIntensity: 0.45 }));
  const stoneMat = trackM(new T.MeshLambertMaterial({ color: 0x626b7d, emissive: 0x232c3d, emissiveIntensity: 0.42 }));
  const snowMat = trackM(new T.MeshLambertMaterial({ color: 0xdde8fb, emissive: 0x44597e, emissiveIntensity: 0.50 }));
  const pineMat = trackM(new T.MeshLambertMaterial({ color: 0x1b422a, emissive: 0x0d2118, emissiveIntensity: 0.46 }));
  const pineAlt = trackM(new T.MeshLambertMaterial({ color: 0x245238, emissive: 0x112a1d, emissiveIntensity: 0.46 }));
  const berryMat = trackM(new T.MeshBasicMaterial({ color: 0xd6322f }));
  const redVelvet = trackM(new T.MeshLambertMaterial({ color: 0x8e1e20, emissive: 0x320a0b, emissiveIntensity: 0.35 }));
  const warmGlass = trackM(new T.MeshBasicMaterial({ color: 0xffd78c }));
  const flowerGold = trackM(new T.MeshBasicMaterial({ color: 0xffd27c }));
  const planterMat = trackM(new T.MeshLambertMaterial({ color: 0x804231, emissive: 0x2a1510, emissiveIntensity: 0.38 }));
  const grassMat = trackM(new T.MeshLambertMaterial({ color: 0x6f7c6b, emissive: 0x2a332d, emissiveIntensity: 0.42 }));

  const gardenTwinkles = [];
  const addTwinkle = (x, y, z, color = 0xffd27c, size = 0.16, phase = 0) => {
    const m = trackM(new T.SpriteMaterial({
      map: glow, color, transparent: true, opacity: 0.78,
      blending: T.AdditiveBlending, depthWrite: false,
    }));
    const sp = new T.Sprite(m);
    sp.position.set(x, y, z);
    sp.scale.setScalar(size);
    root.add(sp);
    gardenTwinkles.push({ mat: m, phase, speed: 1.5 + (phase % 1.4) });
  };

  // --- 1. HINGED ORNATE WROUGHT-IRON DOUBLE GATE (x: -1.45..+0.25, z = -9.70) ---
  // Clearly blocks the player from leaving the lawn, and smoothly swings open when Meet arrives!
  const gateX0 = -1.24, gateX1 = 0.04, gateZ = -9.70;
  const gateMid = (gateX0 + gateX1) / 2;
  const leftGatePivot = new T.Group(); leftGatePivot.position.set(gateX0, 0, gateZ); root.add(leftGatePivot);
  const rightGatePivot = new T.Group(); rightGatePivot.position.set(gateX1, 0, gateZ); root.add(rightGatePivot);

  const buildGateLeaf = (pivot, side) => {
    const w = 0.62;
    const cx = side * (w / 2);
    add(pivot, box, ironMat, cx, 0.12, 0, w, 0.045, 0.045);
    add(pivot, box, ironMat, cx, 0.88, 0, w, 0.045, 0.045);
    add(pivot, box, ironMat, cx, 1.06, 0, w, 0.036, 0.036);
    for (let i = 0; i <= 4; i++) {
      const px = side * (i / 4) * w;
      const ph = 1.08 + 0.12 * Math.sin((i / 4) * Math.PI);
      add(pivot, box, ironMat, px, ph / 2, 0, 0.028, ph, 0.028);
      add(pivot, cone, goldMat, px, ph + 0.055, 0, 0.032, 0.09, 0.032);
    }
  };
  buildGateLeaf(leftGatePivot, 1);
  buildGateLeaf(rightGatePivot, -1);

  // Wreath attached to right leaf so it swings naturally with the gate!
  add(rightGatePivot, torus, pineMat, -0.58, 0.72, 0.05, 0.21, 0.24, 0.21);
  add(rightGatePivot, sph, redVelvet, -0.58, 0.93, 0.09, 0.065, 0.042, 0.038);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    add(rightGatePivot, sph, berryMat, -0.58 + Math.cos(a) * 0.20, 0.72 + Math.sin(a) * 0.20, 0.09, 0.022, 0.022, 0.022);
  }
  // Overhead fixed ornate arch crest & warm twinkling arch lights
  add(root, torus, ironMat, gateMid, 1.05, gateZ, 0.56, 0.09, 0.14);
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const a = Math.PI * t;
    addTwinkle(gateMid + Math.cos(a) * 0.56, 1.06 + Math.sin(a) * 0.52, gateZ + 0.08, 0xffd178, 0.16, i * 0.6);
  }
  let gateTargetAngle = 0;
  let gateAngle = 0;
  const setGateOpen = (open) => { gateTargetAngle = open ? 1.38 : 0; };

  // --- 2. FULL PROPER STORYBOOK COTTAGE, PORCH, ROOF, CHIMNEY, SANTA & MEET ---
  const cottage = installCottage(root, glow);
  const santa = installSanta(root, glow);
  const meet = installMeet(root, camera, glow, { setGateOpen });

  // --- 3. RICH FRONT LAWN GARDEN, PLANTS, SHRUBS, BOLLARDS & WINTER BENCH ---
  // Stepping stones & glowing warm pathway bollards lining the shoveled walkway to the gate
  for (const bz of [-6.35, -7.65, -8.88]) {
    for (const bx of [-1.42, 0.22]) {
      add(root, cyl, ironMat, bx, 0.16, bz, 0.052, 0.56, 0.052);
      add(root, cyl, warmGlass, bx, 0.46, bz, 0.046, 0.13, 0.046);
      add(root, cone, ironMat, bx, 0.56, bz, 0.088, 0.09, 0.088);
      add(root, cone, snowMat, bx, 0.59, bz, 0.072, 0.045, 0.072);
      addTwinkle(bx, 0.46, bz, 0xffcb72, 0.62, bx + bz);
    }
  }

  // Lush layered frosted holly shrubs, ornamental winter grasses & snow-dusted boxwoods around the lawn
  const rngG = seeded(321);
  const shrubCoords = [
    [-2.4, -6.1, 0.62], [-3.6, -7.2, 0.58], [-3.8, -8.8, 0.66],
    [-2.3, -9.05, 0.48], [1.4, -9.05, 0.52], [2.4, -5.95, 0.44],
    [3.8, -6.05, 0.56], [4.9, -6.15, 0.60], [5.8, -7.4, 0.62],
    [5.6, -8.95, 0.58], [4.2, -9.05, 0.52], [0.95, -5.9, 0.42],
  ];
  for (const [sx, sz, sc] of shrubCoords) {
    const m = rngG() > 0.4 ? pineMat : pineAlt;
    add(root, sph, m, sx, 0.04 + sc * 0.22, sz, sc * 0.92, sc * 0.64, sc * 0.85);
    add(root, sph, m, sx + sc * 0.32, 0.04 + sc * 0.16, sz + sc * 0.18, sc * 0.62, sc * 0.46, sc * 0.58);
    add(root, sph, snowMat, sx, 0.16 + sc * 0.40, sz, sc * 0.72, sc * 0.22, sc * 0.66);
    // Bright holly berry clusters
    for (let b = 0; b < 4; b++) {
      const a = rngG() * Math.PI * 2;
      add(root, sph, berryMat, sx + Math.cos(a) * sc * 0.62, 0.18 + sc * 0.18 + rngG() * 0.15, sz + Math.sin(a) * sc * 0.58, 0.032, 0.032, 0.032);
    }
  }

  // Ornamental winter grass tufts near path & bench
  for (const [gx, gz] of [[-1.78, -6.9], [0.58, -7.1], [2.05, -8.55], [3.55, -8.55], [-1.95, -8.4]]) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      add(root, cyl, grassMat, gx + Math.cos(a) * 0.08, 0.06, gz + Math.sin(a) * 0.08, 0.014, 0.42 + (i % 2) * 0.12, 0.014, Math.sin(a) * 0.35, 0, Math.cos(a) * 0.35);
    }
  }

  // Pair of terracotta winter planters with mini lit cypresses flanking the garden gate inside
  for (const px of [-1.82, 0.62]) {
    add(root, cyl, planterMat, px, 0.08, -9.12, 0.22, 0.38, 0.22);
    add(root, cyl, planterMat, px, 0.27, -9.12, 0.25, 0.05, 0.25);
    for (let i = 0; i < 4; i++) {
      add(root, cone, i % 2 ? pineAlt : pineMat, px, 0.48 + i * 0.20, -9.12, 0.25 - i * 0.048, 0.32 - i * 0.03, 0.25 - i * 0.048);
      add(root, cone, snowMat, px, 0.54 + i * 0.20, -9.12, 0.20 - i * 0.04, 0.14, 0.20 - i * 0.04);
    }
    addTwinkle(px, 1.15, -9.12, 0xffd57c, 0.20, px * 2);
  }

  // Add bench popup CSS (reuses same cozy style as door popup)
  const benchStyle = document.createElement('style');
  benchStyle.textContent = `
      #bench-popup {
        position: fixed; z-index: 4; left: 0; top: 0;
        transform: translate(-50%, -50%);
        cursor: pointer; user-select: none; display: none;
        align-items: center; gap: 4px;
        background: rgba(255, 244, 218, 0.90);
        color: #3a1f12; border: 1.5px solid #c99445; border-radius: 999px;
        padding: 3px 9px; min-height: 0; font: 600 10.5px system-ui, -apple-system, sans-serif;
        white-space: nowrap;
        box-shadow: 0 3px 10px rgba(0,0,0,0.35);
      }
  `;
  document.head.appendChild(benchStyle);

  // Charming wooden snow-dusted garden bench facing the street & fireworks (x = 2.8, z = -8.65)
  const bX = 2.80, bZ = -8.65;
  const benchGroup = new T.Group();
  add(benchGroup, box, woodMat, bX, 0.28, bZ, 1.38, 0.06, 0.44);
  add(benchGroup, box, snowMat, bX, 0.32, bZ + 0.06, 1.32, 0.035, 0.26);
  add(benchGroup, box, woodMat, bX, 0.60, bZ + 0.20, 1.38, 0.38, 0.05, 0.12, 0, 0);
  add(benchGroup, box, snowMat, bX, 0.80, bZ + 0.23, 1.34, 0.04, 0.07);
  for (const lx of [-0.56, 0.56]) {
    add(benchGroup, box, ironMat, bX + lx, 0.09, bZ, 0.06, 0.44, 0.42);
    add(benchGroup, box, ironMat, bX + lx, 0.42, bZ + 0.18, 0.06, 0.38, 0.06);
  }
  root.add(benchGroup);
  const benchHitTargets = [];
  benchGroup.traverse((o) => { if (o.isMesh) benchHitTargets.push(o); });

  // --- 4. STREET CHRISTMAS MAGIC: LAMP WREATHS & FESTOONED WARM LIGHTS ACROSS ROAD ---
  for (const lx of [-18.5, -11, -3.6, 3.6, 11, 18.5]) {
    add(root, torus, pineMat, lx, 2.15, -17.95, 0.20, 0.22, 0.20);
    add(root, sph, redVelvet, lx, 2.34, -17.90, 0.06, 0.04, 0.03);
  }
  for (const [x0, x1] of [[-18.5, -11], [-11, -3.6], [-3.6, 3.6], [3.6, 11], [11, 18.5]]) {
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      const x = x0 + t * (x1 - x0);
      const y = 2.68 - 0.36 * Math.sin(t * Math.PI);
      addTwinkle(x, y, -18.12, i % 3 === 0 ? 0xff7b7b : i % 3 === 1 ? 0xffd57c : 0x76e89d, 0.20, x * 0.4);
    }
  }

  // --- 5. PERSONAL MASSIVE 3D FIREWORKS LAUNCHED RIGHT IN FRONT OF THE GATE ---
  // Cute festive wooden & brass firework launch crate sitting on the sidewalk right outside the closed gate
  const LAUNCH_ORIGIN = { x: -0.60, y: 0.42, z: -11.25 };
  add(root, box, woodDark, LAUNCH_ORIGIN.x, 0.14, LAUNCH_ORIGIN.z, 0.78, 0.34, 0.44);
  add(root, box, redVelvet, LAUNCH_ORIGIN.x, 0.14, LAUNCH_ORIGIN.z, 0.80, 0.10, 0.46);
  for (const ox of [-0.20, 0, 0.20]) {
    add(root, cyl, goldMat, LAUNCH_ORIGIN.x + ox, 0.32, LAUNCH_ORIGIN.z, 0.068, 0.24, 0.068);
    add(root, cyl, ironMat, LAUNCH_ORIGIN.x + ox, 0.44, LAUNCH_ORIGIN.z, 0.052, 0.04, 0.052);
  }
  addTwinkle(LAUNCH_ORIGIN.x, 0.47, LAUNCH_ORIGIN.z, 0xffd078, 0.28, 0.5);

  const MAX_ROCKETS = 12;
  const MAX_SPARKS = 6200;

  const sparkPositions = new Float32Array(MAX_SPARKS * 3);
  const sparkColors = new Float32Array(MAX_SPARKS * 3);
  const sparkSizes = new Float32Array(MAX_SPARKS);
  const sparkGeo = trackG(new T.BufferGeometry());
  sparkGeo.setAttribute('position', new T.BufferAttribute(sparkPositions, 3));
  sparkGeo.setAttribute('color', new T.BufferAttribute(sparkColors, 3));
  sparkGeo.setAttribute('aSize', new T.BufferAttribute(sparkSizes, 1));

  const sparkMat = trackM(new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexColors: true,
    vertexShader: `
      attribute float aSize;
      varying vec3 vColor;
      void main() {
        if (aSize <= 0.001) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          return;
        }
        vColor = color;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(aSize * 145.0 / max(1.0, -mv.z), 2.5, 16.0);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        // Balanced cinema spark: bright crisp core + rich saturated jewel corona
        float core = exp(-d * d * 24.0);
        float halo = exp(-d * 6.2) * 0.58;
        vec3 col = vColor * (1.0 + halo * 0.55) + vec3(core * 0.32);
        float alpha = clamp(core * 1.15 + halo * 0.90, 0.0, 1.0);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  }));
  const sparkPoints = new T.Points(sparkGeo, sparkMat);
  sparkPoints.frustumCulled = false;
  root.add(sparkPoints);

  // Dynamic sky flash light + mortar crate muzzle flash
  const skyFlashLight = new T.PointLight(0xffd080, 0, 85);
  skyFlashLight.position.set(0, 14, -26);
  root.add(skyFlashLight);
  const muzzleLight = new T.PointLight(0xffc86b, 0, 14);
  muzzleLight.position.set(LAUNCH_ORIGIN.x, LAUNCH_ORIGIN.y + 0.5, LAUNCH_ORIGIN.z);
  root.add(muzzleLight);
  const skyFlashHaloMat = trackM(new T.SpriteMaterial({
    map: glow, color: 0xffd080, transparent: true, opacity: 0,
    blending: T.AdditiveBlending, depthWrite: false,
  }));
  const skyFlashHalo = new T.Sprite(skyFlashHaloMat);
  skyFlashHalo.scale.setScalar(18);
  root.add(skyFlashHalo);

  // Particle pools
  const rockets = [];
  const sparks = Array.from({ length: MAX_SPARKS }, () => ({
    alive: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
    age: 0, life: 1, drag: 0.96, grav: 1.4, size: 1,
    r: 1, g: 1, b: 1, twinkle: false,
  }));
  let sparkCursor = 0;
  const fwAudio = createFireworkAudio();
  const tmpColor = new T.Color();

  const spawnSpark = (x, y, z, vx, vy, vz, life, drag, grav, size, colorHex, twinkle = false) => {
    const s = sparks[sparkCursor];
    sparkCursor = (sparkCursor + 1) % MAX_SPARKS;
    tmpColor.setHex(colorHex);
    s.alive = true;
    s.x = x; s.y = y; s.z = z;
    s.vx = vx; s.vy = vy; s.vz = vz;
    s.age = 0; s.life = life; s.drag = drag; s.grav = grav; s.size = size;
    s.r = tmpColor.r; s.g = tmpColor.g; s.b = tmpColor.b;
    s.twinkle = twinkle;
  };

  const explodeAt = (x, y, z, paletteIdx, isSecondary = false) => {
    const pal = FIREWORK_PALETTES[paletteIdx % FIREWORK_PALETTES.length];
    const count = isSecondary ? 42 : 340;
    if (isSecondary) fwAudio.playCracklePop();
    else fwAudio.playBurst(pal.crossette);

    if (!isSecondary) {
      // Big bright sky & street flash lighting up the gate, lawn & cottages!
      skyFlashLight.position.set(x, y, z);
      skyFlashLight.color.setHex(pal.outer);
      skyFlashLight.intensity = 22;
      skyFlashHalo.position.set(x, y, z);
      skyFlashHaloMat.color.setHex(pal.outer);
      skyFlashHaloMat.opacity = 0.28;
    }

    for (let i = 0; i < count; i++) {
      let dx, dy, dz;
      const inner = !isSecondary && pal.mode !== 'star' && i < count * 0.32;
      if (pal.mode === 'star' && !isSecondary) {
        // Crisp dazzling 5-point Christmas Star burst right above the snowy village!
        const pts = 5;
        const seg = (i / count) * (pts * 2);
        const k = Math.floor(seg);
        const f = seg - k;
        const a0 = (k / (pts * 2)) * Math.PI * 2 + Math.PI / 2;
        const a1 = ((k + 1) / (pts * 2)) * Math.PI * 2 + Math.PI / 2;
        const r0 = k % 2 === 0 ? 1.0 : 0.42;
        const r1 = (k + 1) % 2 === 0 ? 1.0 : 0.42;
        dx = T.MathUtils.lerp(Math.cos(a0) * r0, Math.cos(a1) * r1, f);
        dy = T.MathUtils.lerp(Math.sin(a0) * r0, Math.sin(a1) * r1, f);
        dz = (Math.random() - 0.5) * 0.12;
      } else if (pal.mode === 'ring' && !inner && !isSecondary) {
        const a = (i / (count * 0.68)) * Math.PI * 2;
        const tilt = i % 2 ? 0.42 : -0.42;
        dx = Math.cos(a);
        dy = Math.sin(a) * Math.sin(tilt);
        dz = Math.sin(a) * Math.cos(tilt);
      } else if (pal.mode === 'spiral' && !inner && !isSecondary) {
        const t = i / count;
        const a = t * Math.PI * 10;
        const r = Math.sin(t * Math.PI);
        dx = Math.cos(a) * r; dy = Math.cos(t * Math.PI); dz = Math.sin(a) * r;
      } else {
        const u = Math.random() * 2 - 1;
        const theta = Math.random() * Math.PI * 2;
        const rr = Math.sqrt(Math.max(0, 1 - u * u));
        dx = rr * Math.cos(theta);
        dy = u;
        dz = rr * Math.sin(theta);
      }
      const scaleSp = isSecondary ? 0.46 : 1.42;
      const sp = pal.speed * scaleSp * (inner ? 0.52 + Math.random() * 0.25 : 0.88 + Math.random() * 0.32);
      const life = pal.life * (isSecondary ? 0.55 : 1.18) * (0.76 + Math.random() * 0.42);
      const willTwinkle = pal.mode === 'strobe' || (!inner && Math.random() < 0.48);
      spawnSpark(
        x, y, z,
        dx * sp, dy * sp + (isSecondary ? 0.2 : 0.6), dz * sp,
        life,
        pal.drag, pal.gravity * (isSecondary ? 1.15 : 0.90),
        isSecondary ? 1.45 : (inner ? 1.65 : 2.25),
        inner ? pal.core : pal.outer,
        willTwinkle,
      );
    }

    // Trigger gorgeous crackling secondary sub-bursts for Crossette shells!
    if (!isSecondary && pal.crossette) {
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + Math.random() * 0.4;
        const dist = 3.2 + Math.random() * 1.4;
        setTimeout(() => {
          explodeAt(x + Math.cos(a) * dist, y + (Math.random() - 0.3) * 2.2, z + Math.sin(a) * dist * 0.4, (paletteIdx + k + 1) % FIREWORK_PALETTES.length, true);
        }, 420 + k * 90);
      }
    }
  };

  const launchFirework = (targetX, targetY, targetZ, paletteIdx) => {
    if (rockets.length >= MAX_ROCKETS) return;
    // Always shoots personally straight up from the launch crate right in front of the closed gate!
    const sx = LAUNCH_ORIGIN.x + (Math.random() - 0.5) * 0.40;
    const sy = LAUNCH_ORIGIN.y + 0.05;
    const sz = LAUNCH_ORIGIN.z;
    const tx = targetX ?? (-4.5 + Math.random() * 7.8);
    const ty = targetY ?? (8.6 + Math.random() * 4.4);
    const tz = targetZ ?? (-15.0 - Math.random() * 4.5);
    const flight = 0.68 + Math.random() * 0.22;
    muzzleLight.intensity = 14;
    // Crisp fountain burst of sparks at mortar tube mouth
    for (let k = 0; k < 12; k++) {
      spawnSpark(sx, sy, sz, (Math.random() - 0.5) * 2.0, 2.2 + Math.random() * 2.4, (Math.random() - 0.5) * 2.0, 0.34 + Math.random() * 0.18, 0.92, 4.5, 1.05, 0xffe49e, true);
    }
    rockets.push({
      x: sx, y: sy, z: sz,
      vx: (tx - sx) / flight,
      vy: (ty - sy + 0.5 * 2.2 * flight * flight) / flight,
      vz: (tz - sz) / flight,
      age: 0, flight,
      pal: paletteIdx ?? Math.floor(Math.random() * FIREWORK_PALETTES.length),
    });
    fwAudio.playLaunch();
  };

  // Pre-sample crisp sky-writing firework points for "Merry Christmas"
  const skyTextPoints = (() => {
    const c = document.createElement('canvas');
    c.width = 560;
    c.height = 100;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'italic bold 62px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Merry Christmas', c.width / 2, c.height / 2);
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    const pts = [];
    for (let y = 0; y < c.height; y += 3) {
      for (let x = 0; x < c.width; x += 3) {
        if (data[(y * c.width + x) * 4] > 145) {
          pts.push([
            ((x / c.width) - 0.5) * 20.5 - 0.5,
            (0.5 - (y / c.height)) * 3.8 + 13.8,
            -18.2 + (Math.random() - 0.5) * 0.18,
          ]);
        }
      }
    }
    return pts;
  })();

  let skyTextTimer = null;
  let skyTextActiveUntil = 0;

  const spawnSkyText = () => {
    skyTextTimer = null;
    const now = performance.now();
    // Prevent overlapping duplicate "Merry Christmas" skywriting when firing continuously!
    if (now < skyTextActiveUntil) return;
    skyTextActiveUntil = now + 5800;

    fwAudio.playCracklePop();
    const step = Math.max(1, Math.ceil(skyTextPoints.length / 820));
    for (let i = 0; i < skyTextPoints.length; i += step) {
      const [px, py, pz] = skyTextPoints[i];
      const gold = i % 3 === 0 ? 0xffffff : i % 3 === 1 ? 0xffe08a : 0xffbe54;
      spawnSpark(
        px, py, pz,
        (Math.random() - 0.5) * 0.18,
        (Math.random() - 0.5) * 0.12 - 0.08,
        (Math.random() - 0.5) * 0.10,
        4.6 + Math.random() * 1.1,
        0.96, 0.045,
        1.65,
        gold,
        true,
      );
    }
    skyFlashLight.position.set(-0.5, 13.8, -18.2);
    skyFlashLight.color.setHex(0xffd27a);
    skyFlashLight.intensity = 14;
    skyFlashHalo.position.set(-0.5, 13.8, -18.2);
    skyFlashHaloMat.color.setHex(0xffe09c);
    skyFlashHaloMat.opacity = 0.16;
  };

  let salvoCount = 0;
  const launchSalvo = () => {
    salvoCount++;
    const base = Math.floor(Math.random() * 7);
    // Dramatic 4-shell fan launched right from the gate crate + single clean "Merry Christmas" sky-writing!
    launchFirework(-0.6 + (Math.random() - 0.5) * 1.4, 9.2 + Math.random() * 1.4, -15.6, base);
    setTimeout(() => launchFirework(-4.4 + Math.random() * 1.2, 10.6 + Math.random() * 1.5, -16.6, (base + 1) % 7), 260);
    setTimeout(() => launchFirework(3.2 + Math.random() * 1.2, 10.8 + Math.random() * 1.5, -16.8, (base + 2) % 7), 520);
    setTimeout(() => launchFirework(-0.6 + (Math.random() - 0.5) * 1.0, 12.2 + Math.random() * 1.0, -17.6, 7), 860);
    if (performance.now() >= skyTextActiveUntil) {
      if (skyTextTimer !== null) clearTimeout(skyTextTimer);
      skyTextTimer = setTimeout(spawnSkyText, 1620);
    }
  };

  // --- 6. DOM UI: DOOR POPUP, TRANSITION FADE, FIREWORKS BAR ---
  const doorPopup = document.createElement('button');
  doorPopup.id = 'door-popup';
  doorPopup.type = 'button';
  doorPopup.setAttribute('aria-label', 'Go outside for fireworks');
  doorPopup.innerHTML = `<span class="dp-title">🚪 Go outside for fireworks 🎆</span><span class="dp-sub">${DOOR_QUIPS[0]}</span>`;
  document.body.appendChild(doorPopup);

  const fadeEl = document.createElement('div');
  fadeEl.id = 'yard-fade';
  document.body.appendChild(fadeEl);

  const benchPopup = document.createElement('button');
  benchPopup.id = 'bench-popup';
  benchPopup.type = 'button';
  benchPopup.textContent = '🪑 Sit on bench';
  document.body.appendChild(benchPopup);

  const yardBar = document.createElement('div');
  yardBar.id = 'yard-bar';
  yardBar.innerHTML = `
    <button type="button" class="yb-btn fire" data-fire>🎆 Launch Fireworks</button>
    <button type="button" class="yb-btn" data-sit>🪑 Sit on bench</button>
    <button type="button" class="yb-btn" data-inside>🏠 Go back inside</button>
  `;
  document.body.appendChild(yardBar);
  const sitBtn = yardBar.querySelector('[data-sit]');

  let isOutside = false;
  let isSeated = false;
  let seatingAnim = null;
  let transitioning = false;
  let quipIdx = 0;
  let quipTimer = 0;

  const SEAT_POS = new T.Vector3(bX + 0.36, 1.08, bZ + 0.08); // right side beside Meet (x = 2.46)
  const STAND_POS = new T.Vector3(bX + 0.36, 1.62, bZ + 0.82);

  const setSeated = (seat) => {
    if (!isOutside || isSeated === seat) return;
    isSeated = seat;
    sitBtn.textContent = isSeated ? '🚶 Stand up' : '🪑 Sit on bench';
    sitBtn.setAttribute('aria-pressed', String(isSeated));
    if (isSeated) {
      benchPopup.style.display = 'none';
      seatingAnim = { target: SEAT_POS.clone(), yaw: 0.24, pitch: 0.16, t: 0 };
    } else {
      seatingAnim = { target: STAND_POS.clone(), yaw: camera.rotation.y, pitch: camera.rotation.x, t: 0 };
    }
  };

  const setOutsideMode = (targetOutside) => {
    if (transitioning || isOutside === targetOutside) return;
    transitioning = true;
    fadeEl.classList.add('active');
    setTimeout(() => {
      isOutside = targetOutside;
      isSeated = false;
      seatingAnim = null;
      sitBtn.textContent = '🪑 Sit on bench';
      sitBtn.setAttribute('aria-pressed', 'false');
      window.__xmasOutside = isOutside;
      if (isOutside) {
        camera.position.copy(OUTSIDE_SPAWN.pos);
        camera.rotation.set(OUTSIDE_SPAWN.pitch, OUTSIDE_SPAWN.yaw, 0, 'YXZ');
        yardBar.classList.add('show');
        doorPopup.style.display = 'none';
      } else {
        camera.position.copy(INSIDE_SPAWN.pos);
        camera.rotation.set(INSIDE_SPAWN.pitch, INSIDE_SPAWN.yaw, 0, 'YXZ');
        yardBar.classList.remove('show');
        benchPopup.style.display = 'none';
      }
      setTimeout(() => {
        fadeEl.classList.remove('active');
        transitioning = false;
      }, 120);
    }, 360);
  };

  doorPopup.addEventListener('click', (e) => {
    e.stopPropagation();
    setOutsideMode(true);
  });
  benchPopup.addEventListener('click', (e) => {
    e.stopPropagation();
    setSeated(true);
  });
  sitBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setSeated(!isSeated);
  });
  yardBar.querySelector('[data-fire]').addEventListener('click', (e) => {
    e.stopPropagation();
    launchSalvo();
  });
  yardBar.querySelector('[data-inside]').addEventListener('click', (e) => {
    e.stopPropagation();
    setOutsideMode(false);
  });

  // Raycast click on the entry door (inside) OR sky (outside to aim fireworks!)
  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();
  const doorHitGeo = trackG(new T.BoxGeometry(1.18, 2.32, 0.22));
  const doorHitMesh = new T.Mesh(doorHitGeo, trackM(new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })));
  doorHitMesh.position.set(1.14, 1.18, 2.86);
  root.add(doorHitMesh);

  let downX = 0, downY = 0;
  const setNdc = (e) => {
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  };
  const onDown = (e) => { downX = e.clientX; downY = e.clientY; };
  const onUp = (e) => {
    if (transitioning || document.querySelector('#gift-modal.show')) return;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 8) return;
    setNdc(e);
    raycaster.setFromCamera(ndc, camera);
    if (!isOutside) {
      if (raycaster.intersectObject(doorHitMesh, false).length > 0) setOutsideMode(true);
    } else if (!isSeated) {
      if (raycaster.intersectObjects(benchHitTargets, false).length > 0) setSeated(true);
    }
  };
  const onKey = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('#gift-modal.show')) return;
    if (e.code === 'KeyF' && !e.repeat && isOutside) launchSalvo();
    if (isSeated && ['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) setSeated(false);
    if (e.code === 'KeyE' && !e.repeat) {
      if (isOutside) setOutsideMode(false);
      else if (camera.position.distanceTo(DOOR_CENTER) < 3.6) setOutsideMode(true);
    }
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  window.addEventListener('keydown', onKey);

  // Reusable projection vectors for the door popup
  const anchor = new T.Vector3();
  const camDir = new T.Vector3();
  const toAnchor = new T.Vector3();

  return {
    isOutside: () => isOutside,
    canWalk: (x, z) => {
      if (isSeated) return false;
      const r = 0.14;
      return x > LAWN_BOUNDS.minX + r && x < LAWN_BOUNDS.maxX - r && z > LAWN_BOUNDS.minZ + r && z < LAWN_BOUNDS.maxZ - r;
    },
    update(time, dt) {
      // Smoothly ease camera down to / up from the wooden garden bench
      if (seatingAnim) {
        camera.position.lerp(seatingAnim.target, Math.min(1, dt * 6.5));
        if (isSeated && seatingAnim.t < 0.45) {
          camera.rotation.y = T.MathUtils.damp(camera.rotation.y, seatingAnim.yaw, 5.5, dt);
          camera.rotation.x = T.MathUtils.damp(camera.rotation.x, seatingAnim.pitch, 5.5, dt);
        }
        seatingAnim.t += dt;
        if (camera.position.distanceTo(seatingAnim.target) < 0.025 && seatingAnim.t > 0.45) {
          camera.position.copy(seatingAnim.target);
          seatingAnim = null;
        }
      }

      // Animate hinged wrought-iron gate swing (inward onto lawn!) + cottage, Santa & Meet!
      gateAngle = T.MathUtils.damp(gateAngle, gateTargetAngle, 4.2, dt);
      leftGatePivot.rotation.y = -gateAngle;
      rightGatePivot.rotation.y = gateAngle;
      cottage.update(time);
      santa.update(time, dt, isSeated, isOutside);
      meet.update(time, dt, isOutside, isSeated);
      for (const tw of gardenTwinkles) {
        tw.mat.opacity = 0.56 + 0.34 * Math.sin(time * tw.speed + tw.phase);
      }

      // Rotate funny door popup text gently when inside
      if (!isOutside) {
        quipTimer += dt;
        if (quipTimer > 3.5) {
          quipTimer = 0;
          quipIdx = (quipIdx + 1) % DOOR_QUIPS.length;
          const sub = doorPopup.querySelector('.dp-sub');
          if (sub) sub.textContent = DOOR_QUIPS[quipIdx];
        }
        const modalOpen = !!document.querySelector('#gift-modal.show') || !!document.getElementById('xmas-welcome');
        if (modalOpen) {
          doorPopup.style.display = 'none';
        } else {
          anchor.set(1.14, 2.08, 2.74);
          camera.getWorldDirection(camDir);
          toAnchor.subVectors(anchor, camera.position);
          const dist = toAnchor.length();
          if (camDir.dot(toAnchor) > 0 && dist < 8.5) {
            anchor.project(camera);
            const x = (anchor.x * 0.5 + 0.5) * window.innerWidth;
            const y = (-anchor.y * 0.5 + 0.5) * window.innerHeight;
            if (anchor.z < 1 && x > 48 && x < window.innerWidth - 48 && y > 68 && y < window.innerHeight - 48) {
              doorPopup.style.display = 'flex';
              doorPopup.style.left = `${x.toFixed(1)}px`;
              doorPopup.style.top = `${y.toFixed(1)}px`;
              const sc = T.MathUtils.clamp(1.08 - dist * 0.055, 0.78, 1.02);
              doorPopup.style.transform = `translate(-50%, -100%) scale(${sc.toFixed(3)})`;
            } else {
              doorPopup.style.display = 'none';
            }
          } else {
            doorPopup.style.display = 'none';
          }
        }
      } else if (!isSeated) {
        // Anchor tiny subtle "Sit on bench" badge right on the open right seat beside Meet
        anchor.set(bX + 0.34, 0.44, bZ + 0.08);
        camera.getWorldDirection(camDir);
        toAnchor.subVectors(anchor, camera.position);
        const dist = toAnchor.length();
        const minTop = window.innerWidth <= 760 ? 112 : 72;
        if (camDir.dot(toAnchor) > 0 && dist < 5.5) {
          anchor.project(camera);
          const x = (anchor.x * 0.5 + 0.5) * window.innerWidth;
          const y = (-anchor.y * 0.5 + 0.5) * window.innerHeight;
          if (anchor.z < 1 && x > 40 && x < window.innerWidth - 40 && y > minTop && y < window.innerHeight - 68) {
            benchPopup.style.display = 'flex';
            benchPopup.style.left = `${x.toFixed(1)}px`;
            benchPopup.style.top = `${y.toFixed(1)}px`;
            const sc = T.MathUtils.clamp(0.96 - dist * 0.05, 0.72, 0.92);
            benchPopup.style.transform = `translate(-50%, -50%) scale(${sc.toFixed(3)})`;
          } else {
            benchPopup.style.display = 'none';
          }
        } else {
          benchPopup.style.display = 'none';
        }
      } else {
        benchPopup.style.display = 'none';
      }

      // Advance ascending firework rockets + leave thick blazing golden comet tails
      for (let i = rockets.length - 1; i >= 0; i--) {
        const rk = rockets[i];
        rk.age += dt;
        rk.x += rk.vx * dt;
        rk.y += rk.vy * dt;
        rk.z += rk.vz * dt;
        rk.vy -= 2.2 * dt;
        for (let k = 0; k < 3; k++) {
          spawnSpark(
            rk.x + (Math.random() - 0.5) * 0.14,
            rk.y + (Math.random() - 0.5) * 0.14,
            rk.z + (Math.random() - 0.5) * 0.14,
            (Math.random() - 0.5) * 0.6, -0.5, (Math.random() - 0.5) * 0.6,
            0.38, 0.92, 0.85, 0.98, 0xffe49e, false,
          );
        }
        if (rk.age >= rk.flight) {
          explodeAt(rk.x, rk.y, rk.z, rk.pal);
          rockets.splice(i, 1);
        }
      }

      // Advance burst sparks physics & write typed buffers (only upload GPU buffers when active!)
      const pArr = sparkGeo.attributes.position.array;
      const cArr = sparkGeo.attributes.color.array;
      const sArr = sparkGeo.attributes.aSize.array;
      let anySparkDirty = false;
      for (let i = 0; i < MAX_SPARKS; i++) {
        const sp = sparks[i];
        if (!sp.alive) continue;
        anySparkDirty = true;
        sp.age += dt;
        if (sp.age >= sp.life) {
          sp.alive = false;
          sArr[i] = 0;
          cArr[i * 3 + 0] = cArr[i * 3 + 1] = cArr[i * 3 + 2] = 0;
          pArr[i * 3 + 1] = -999;
          continue;
        }
        const damp = Math.pow(sp.drag, dt * 60);
        sp.vx *= damp;
        sp.vy = sp.vy * damp - sp.grav * dt;
        sp.vz *= damp;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.z += sp.vz * dt;
        const fade = Math.pow(1 - sp.age / sp.life, 1.35);
        const tw = sp.twinkle ? (0.45 + 0.55 * Math.sin(time * 26 + i * 3.1)) : 1.0;
        pArr[i * 3 + 0] = sp.x;
        pArr[i * 3 + 1] = sp.y;
        pArr[i * 3 + 2] = sp.z;
        cArr[i * 3 + 0] = sp.r * fade * tw;
        cArr[i * 3 + 1] = sp.g * fade * tw;
        cArr[i * 3 + 2] = sp.b * fade * tw;
        sArr[i] = sp.size * (0.45 + 0.55 * fade);
      }
      if (anySparkDirty) {
        sparkGeo.attributes.position.needsUpdate = true;
        sparkGeo.attributes.color.needsUpdate = true;
        sparkGeo.attributes.aSize.needsUpdate = true;
      }

      // Decay sky flash & mortar muzzle flash illumination smoothly
      skyFlashLight.intensity = T.MathUtils.damp(skyFlashLight.intensity, 0, 3.4, dt);
      muzzleLight.intensity = T.MathUtils.damp(muzzleLight.intensity, 0, 12.0, dt);
      skyFlashHaloMat.opacity = T.MathUtils.damp(skyFlashHaloMat.opacity, 0, 4.0, dt);
    },
    dispose() {
      if (skyTextTimer !== null) clearTimeout(skyTextTimer);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      window.removeEventListener('keydown', onKey);
      doorPopup.remove();
      benchPopup.remove();
      benchStyle.remove();
      fadeEl.remove();
      yardBar.remove();
      meet.dispose();
      santa.dispose();
      cottage.dispose();
      world.remove(root);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}
