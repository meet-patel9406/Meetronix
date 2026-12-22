import * as T from './vendor/three.module.min.js';

// Elegant sculpted storybook Santa sleigh pulled by a graceful team of 8 galloping reindeer
// + Rudolph leading with a warm glowing red nose! Overflowing with wrapped Christmas gifts.
// Uses smooth ExtrudeGeometry S-curve sleigh sides, TubeGeometry curled golden runners,
// curved golden reins, branching curved antlers, and articulated 2-segment deer legs.

function playSleighBells() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    // Soft sparkling holiday sleigh-bell phrase
    [1568, 1976, 2349, 2637, 2093, 2637, 3136].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.13 + (i > 3 ? 0.15 : 0);
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.022, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.58);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.62);
    });
  } catch {
    // Ignore audio errors if blocked
  }
}

export function installSanta(parent, glow) {
  const root = new T.Group();
  root.name = 'flying-santa-sleigh';
  root.visible = false;
  parent.add(root);

  const geos = [];
  const mats = [];
  const trackG = (g) => { g.userData.local = true; geos.push(g); return g; };
  const trackM = (m) => { mats.push(m); return m; };

  const add = (p, g, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => {
    const mesh = new T.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    if (rx || ry || rz) mesh.rotation.set(rx, ry, rz);
    p.add(mesh);
    return mesh;
  };

  // Rich softly lit storybook materials (crisp silhouette + warm cozy colors against aurora sky!)
  const sleighRed = trackM(new T.MeshBasicMaterial({ color: 0xa81c22 }));
  const sleighDark = trackM(new T.MeshBasicMaterial({ color: 0x6f1114 }));
  const goldMat = trackM(new T.MeshBasicMaterial({ color: 0xf7cf74 }));
  const whiteFur = trackM(new T.MeshBasicMaterial({ color: 0xfff6e8 }));
  const santaRed = trackM(new T.MeshBasicMaterial({ color: 0xcf2529 }));
  const skinMat = trackM(new T.MeshBasicMaterial({ color: 0xf5cbb0 }));
  const darkMat = trackM(new T.MeshBasicMaterial({ color: 0x221712 }));
  const deerBody = trackM(new T.MeshBasicMaterial({ color: 0x7a4e2e }));
  const deerChest = trackM(new T.MeshBasicMaterial({ color: 0xb68d66 }));
  const deerRudolph = trackM(new T.MeshBasicMaterial({ color: 0x99643d }));
  const antlerMat = trackM(new T.MeshBasicMaterial({ color: 0xe6cca0 }));
  const noseRed = trackM(new T.MeshBasicMaterial({ color: 0xff3b3b }));
  const sackMat = trackM(new T.MeshBasicMaterial({ color: 0x875636 }));
  const giftGreen = trackM(new T.MeshBasicMaterial({ color: 0x247846 }));
  const giftBlue = trackM(new T.MeshBasicMaterial({ color: 0x2c68a4 }));
  const giftGold = trackM(new T.MeshBasicMaterial({ color: 0xe8b954 }));

  const box = trackG(new T.BoxGeometry(1, 1, 1));
  const sph = trackG(new T.SphereGeometry(1, 14, 12));
  const cyl = trackG(new T.CylinderGeometry(0.85, 1, 1, 12));
  const cone = trackG(new T.ConeGeometry(1, 1, 12));
  const torus = trackG(new T.TorusGeometry(1, 0.25, 8, 16));

  const craft = new T.Group();
  craft.scale.setScalar(1.08);
  root.add(craft);

  // Subtle warm golden glow around the sleigh so it gleams over the snowy rooftops
  const sleighHalo = new T.Sprite(trackM(new T.SpriteMaterial({
    map: glow, color: 0xffd584, transparent: true, opacity: 0.36,
    blending: T.AdditiveBlending, depthWrite: false,
  })));
  sleighHalo.position.set(1.2, 0.9, 0);
  sleighHalo.scale.set(10.5, 4.8, 1);
  craft.add(sleighHalo);

  // --- 1. ELEGANT SCULPTED SWAN-NECK SLEIGH (ExtrudeGeometry S-curve + TubeGeometry runners!) ---
  const sleigh = new T.Group();
  craft.add(sleigh);

  const sideShape = new T.Shape();
  sideShape.moveTo(-1.35, 0.28);
  sideShape.lineTo(0.95, 0.28);
  sideShape.bezierCurveTo(1.55, 0.30, 1.88, 0.72, 1.62, 1.15);
  sideShape.bezierCurveTo(1.48, 1.38, 1.24, 1.30, 1.30, 1.10);
  sideShape.bezierCurveTo(1.36, 0.90, 1.05, 0.86, 0.55, 0.92);
  sideShape.bezierCurveTo(-0.20, 1.00, -0.78, 1.05, -1.18, 1.56);
  sideShape.bezierCurveTo(-1.42, 1.86, -1.78, 1.66, -1.60, 1.28);
  sideShape.bezierCurveTo(-1.50, 1.06, -1.52, 0.42, -1.35, 0.28);
  const sideGeo = trackG(new T.ExtrudeGeometry(sideShape, {
    depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 2,
  }));
  add(sleigh, sideGeo, sleighRed, 0, 0, 0.62);
  add(sleigh, sideGeo, sleighRed, 0, 0, -0.76);
  // Floor, velvet bench seat & curved inner back panel
  add(sleigh, box, sleighDark, -0.22, 0.34, 0, 2.38, 0.16, 1.38);
  add(sleigh, box, sleighDark, 0.15, 0.72, 0, 0.78, 0.24, 1.32);
  add(sleigh, box, sleighDark, -1.28, 1.02, 0, 0.20, 1.05, 1.34, 0, 0, -0.28);

  // Graceful curled golden runners using CatmullRomCurve3 + TubeGeometry!
  const runnerCurve = new T.CatmullRomCurve3([
    new T.Vector3(-1.82, 0.18, 0),
    new T.Vector3(-1.55, 0.03, 0),
    new T.Vector3(0.0,   0.02, 0),
    new T.Vector3(1.52,  0.03, 0),
    new T.Vector3(2.08,  0.34, 0),
    new T.Vector3(2.12,  0.72, 0),
    new T.Vector3(1.86,  0.80, 0),
  ]);
  const runnerGeo = trackG(new T.TubeGeometry(runnerCurve, 32, 0.048, 8, false));
  for (const rz of [-0.66, 0.66]) {
    add(sleigh, runnerGeo, goldMat, 0, 0, rz);
    add(sleigh, box, goldMat, -0.92, 0.18, rz, 0.07, 0.30, 0.07, 0, 0, 0.18);
    add(sleigh, box, goldMat,  0.12, 0.18, rz, 0.07, 0.30, 0.07);
    add(sleigh, box, goldMat,  0.96, 0.18, rz, 0.07, 0.30, 0.07, 0, 0, -0.18);
  }
  // Glowing golden headlamp lantern on front prow of sleigh!
  add(sleigh, sph, goldMat, 1.72, 0.92, 0, 0.11, 0.13, 0.11);
  const prowGlow = new T.Sprite(trackM(new T.SpriteMaterial({
    map: glow, color: 0xffe49e, transparent: true, opacity: 0.78,
    blending: T.AdditiveBlending, depthWrite: false,
  })));
  prowGlow.position.set(1.78, 0.92, 0);
  prowGlow.scale.setScalar(1.3);
  sleigh.add(prowGlow);

  // --- 2. OVERFLOWING BURLAP GIFT SACK & COLORFUL WRAPPED PRESENTS ---
  add(sleigh, sph, sackMat, -0.82, 1.18, -0.12, 0.56, 0.58, 0.48);
  add(sleigh, torus, goldMat, -0.88, 1.62, -0.12, 0.18, 0.18, 0.18, Math.PI / 2, 0, 0);
  const gifts = [
    [-0.64, 1.18,  0.34, 0.46, 0.44, 0.46, giftGreen, goldMat],
    [-1.02, 1.48,  0.14, 0.38, 0.36, 0.38, giftBlue,  whiteFur],
    [-0.44, 1.54, -0.26, 0.36, 0.34, 0.36, santaRed,  goldMat],
    [-0.86, 1.76, -0.04, 0.30, 0.28, 0.30, giftGold,  sleighRed],
    [-0.36, 1.14,  0.32, 0.32, 0.30, 0.32, whiteFur,  sleighRed],
  ];
  for (const [gx, gy, gz, w, h, d, gm, rm] of gifts) {
    add(sleigh, box, gm, gx, gy, gz, w, h, d, 0.08, 0.22, -0.06);
    add(sleigh, box, rm, gx, gy, gz, w + 0.03, 0.055, d + 0.03, 0.08, 0.22, -0.06);
    add(sleigh, box, rm, gx, gy, gz, 0.055, h + 0.03, d + 0.03, 0.08, 0.22, -0.06);
    add(sleigh, torus, rm, gx, gy + h / 2 + 0.04, gz, 0.07, 0.07, 0.07);
  }

  // --- 3. CHARMING SCULPTED SANTA CLAUS (WAVING!) ---
  const santa = new T.Group();
  santa.position.set(0.28, 0.96, 0);
  sleigh.add(santa);
  // Cozy round coat body + fur trim + black belt + gold buckle
  add(santa, sph, santaRed, 0, 0.42, 0, 0.36, 0.42, 0.32);
  add(santa, cyl, darkMat, 0, 0.34, 0, 0.35, 0.11, 0.31);
  add(santa, box, goldMat, 0.33, 0.34, 0, 0.05, 0.14, 0.16);
  add(santa, sph, whiteFur, 0, 0.72, 0, 0.30, 0.10, 0.28);
  // Rosy head, eyes, nose, fluffy sculpted beard & curved mustache
  add(santa, sph, skinMat, 0.02, 0.96, 0, 0.22, 0.22, 0.21);
  add(santa, sph, santaRed, 0.22, 0.94, 0, 0.055, 0.045, 0.045); // rosy nose
  add(santa, sph, darkMat, 0.18, 1.01, 0.08, 0.026, 0.026, 0.026);
  add(santa, sph, darkMat, 0.18, 1.01, -0.08, 0.026, 0.026, 0.026);
  add(santa, sph, whiteFur, 0.14, 0.78, 0, 0.18, 0.24, 0.20);
  add(santa, sph, whiteFur, 0.20, 0.89, 0.07, 0.08, 0.05, 0.07);
  add(santa, sph, whiteFur, 0.20, 0.89, -0.07, 0.08, 0.05, 0.07);
  // Curled velvet Santa cap with white fur brim & pom-pom
  add(santa, torus, whiteFur, 0.01, 1.12, 0, 0.20, 0.22, 0.20, Math.PI / 2, 0, 0);
  const hatCurve = new T.CatmullRomCurve3([
    new T.Vector3(0.0, 1.14, 0),
    new T.Vector3(-0.14, 1.38, 0),
    new T.Vector3(-0.34, 1.48, 0),
    new T.Vector3(-0.46, 1.32, 0),
  ]);
  add(santa, trackG(new T.TubeGeometry(hatCurve, 14, 0.14, 10, false)), santaRed);
  add(santa, sph, whiteFur, -0.46, 1.30, 0, 0.085, 0.085, 0.085);
  // Left arm holding reins, right arm waving!
  add(santa, cyl, santaRed, 0.30, 0.56, -0.26, 0.09, 0.44, 0.09, 0, 0, 1.15);
  add(santa, sph, whiteFur, 0.50, 0.65, -0.26, 0.09, 0.09, 0.09);
  const waveArm = new T.Group();
  waveArm.position.set(0.06, 0.64, 0.28);
  add(waveArm, cyl, santaRed, 0, 0.22, 0.08, 0.09, 0.44, 0.09, 0.35, 0, 0);
  add(waveArm, sph, whiteFur, 0, 0.44, 0.16, 0.095, 0.095, 0.095);
  santa.add(waveArm);

  // --- 4. GRACEFUL SCULPTED FLYING REINDEER (2-segment articulated legs & curved antlers!) ---
  const antlerCurves = [-1, 1].map((side) => {
    const main = new T.CatmullRomCurve3([
      new T.Vector3(0, 0, 0),
      new T.Vector3(-0.04, 0.22, side * 0.14),
      new T.Vector3(0.04, 0.44, side * 0.26),
      new T.Vector3(0.14, 0.58, side * 0.30),
    ]);
    const tine = new T.CatmullRomCurve3([
      new T.Vector3(-0.01, 0.20, side * 0.13),
      new T.Vector3(0.16, 0.34, side * 0.20),
    ]);
    return {
      main: trackG(new T.TubeGeometry(main, 12, 0.022, 6, false)),
      tine: trackG(new T.TubeGeometry(tine, 8, 0.016, 6, false)),
    };
  });

  const reindeerList = [];
  function createReindeer(isRudolph = false) {
    const r = new T.Group();
    const fur = isRudolph ? deerRudolph : deerBody;
    // Sleek sculpted body (tapered chest, waist & rump)
    add(r, sph, fur, 0.18, 0.52, 0, 0.38, 0.28, 0.25);     // chest
    add(r, sph, fur, -0.05, 0.50, 0, 0.32, 0.23, 0.21);    // waist
    add(r, sph, fur, -0.34, 0.52, 0, 0.30, 0.25, 0.23);    // hindquarters
    add(r, sph, deerChest, 0.34, 0.49, 0, 0.20, 0.22, 0.20); // cream chest fluff
    add(r, sph, whiteFur, -0.58, 0.58, 0, 0.11, 0.11, 0.09); // lifted white tail
    // Arched neck & sculpted deer head with tapered snout + perked ears
    add(r, cyl, fur, 0.46, 0.80, 0, 0.12, 0.54, 0.13, 0, 0, -0.50);
    add(r, sph, fur, 0.72, 1.06, 0, 0.20, 0.14, 0.13);     // cranium
    add(r, sph, fur, 0.92, 1.00, 0, 0.15, 0.095, 0.09);    // tapered snout
    for (const s of [-1, 1]) {
      add(r, sph, fur, 0.60, 1.16, s * 0.12, 0.06, 0.12, 0.04, s * 0.5, 0, 0.45); // ears
      add(r, antlerCurves[s < 0 ? 0 : 1].main, antlerMat, 0.66, 1.14, s * 0.06);
      add(r, antlerCurves[s < 0 ? 0 : 1].tine, antlerMat, 0.66, 1.14, s * 0.06);
    }
    // Golden harness collar + leather saddle strap
    add(r, torus, goldMat, 0.36, 0.68, 0, 0.18, 0.20, 0.18, 0, Math.PI / 2, 0.45);
    add(r, box, sleighDark, 0.02, 0.66, 0, 0.20, 0.08, 0.48);

    // Rudolph's warm pulsing red nose!
    let noseHalo = null;
    if (isRudolph) {
      add(r, sph, noseRed, 1.06, 1.00, 0, 0.08, 0.08, 0.08);
      noseHalo = new T.Sprite(trackM(new T.SpriteMaterial({
        map: glow, color: 0xff3b3b, transparent: true, opacity: 0.92,
        blending: T.AdditiveBlending, depthWrite: false,
      })));
      noseHalo.position.set(1.08, 1.00, 0);
      noseHalo.scale.setScalar(1.35);
      r.add(noseHalo);
    }

    // 4 articulated 2-segment legs (upper leg + bent lower leg + dark hoof!)
    const legs = [];
    for (const [lx, lz, isFront, ph] of [
      [0.32,  0.14, true,  0.0],
      [0.32, -0.14, true,  0.35],
      [-0.36, 0.14, false, Math.PI],
      [-0.36,-0.14, false, Math.PI + 0.35],
    ]) {
      const hip = new T.Group();
      hip.position.set(lx, 0.42, lz);
      add(hip, cyl, fur, 0, -0.18, 0, 0.058, 0.36, 0.058);
      const knee = new T.Group();
      knee.position.set(0, -0.34, 0);
      add(knee, cyl, fur, 0, -0.17, 0, 0.038, 0.34, 0.038);
      add(knee, box, darkMat, 0.02, -0.34, 0, 0.09, 0.07, 0.06);
      hip.add(knee);
      r.add(hip);
      legs.push({ hip, knee, isFront, phase: ph });
    }
    return { group: r, legs, noseHalo };
  }

  // Paired formation of 8 deer + Rudolph leading centered ahead!
  const slots = [
    [3.3,  0.56, false], [3.3, -0.56, false],
    [5.2,  0.56, false], [5.2, -0.56, false],
    [7.1,  0.56, false], [7.1, -0.56, false],
    [9.0,  0.56, false], [9.0, -0.56, false],
    [11.0, 0.00, true],  // Rudolph!
  ];
  slots.forEach(([sx, sz, isR], idx) => {
    const rd = createReindeer(isR);
    rd.group.position.set(sx, 0.34, sz);
    craft.add(rd.group);
    reindeerList.push({ ...rd, baseY: 0.34, phase: idx * 0.52 });
  });

  // Graceful catenary golden reins curving smoothly from Santa's hands to every deer collar!
  for (const rz of [-0.56, 0.56]) {
    const reinCurve = new T.CatmullRomCurve3([
      new T.Vector3(0.82, 1.56, rz * 0.45),
      new T.Vector3(2.2,  1.24, rz * 0.90),
      new T.Vector3(3.6,  1.04, rz),
      new T.Vector3(7.4,  1.02, rz),
      new T.Vector3(9.4,  1.02, rz),
      new T.Vector3(11.3, 1.04, 0),
    ]);
    add(craft, trackG(new T.TubeGeometry(reinCurve, 30, 0.022, 6, false)), goldMat);
  }

  // --- 5. SHIMMERING GOLDEN MAGIC STARDUST TRAIL ---
  const TRAIL_COUNT = 260;
  const trailPos = new Float32Array(TRAIL_COUNT * 3);
  const trailAge = new Float32Array(TRAIL_COUNT);
  const trailVel = Array.from({ length: TRAIL_COUNT }, () => [0, 0, 0]);
  trailAge.fill(99);
  let trailCursor = 0;

  const trailGeo = trackG(new T.BufferGeometry());
  trailGeo.setAttribute('position', new T.BufferAttribute(trailPos, 3));
  const trailMat = trackM(new T.PointsMaterial({
    map: glow, color: 0xffe296, size: 1.05, transparent: true, opacity: 0.88,
    blending: T.AdditiveBlending, depthWrite: false,
  }));
  const trailPoints = new T.Points(trailGeo, trailMat);
  trailPoints.frustumCulled = false;
  parent.add(trailPoints);

  // --- 6. FLIGHT STATE (flies gracefully across the sky while seated on the bench!) ---
  let flying = false;
  let flightProgress = 0;
  let direction = 1;
  let cooldown = 0.7;
  const FLIGHT_DURATION = 17.5;

  const startFlight = () => {
    flying = true;
    flightProgress = 0;
    root.visible = true;
    craft.rotation.y = direction > 0 ? 0 : Math.PI;
    playSleighBells();
  };

  return {
    update(time, dt, isSeated, isOutside) {
      if (isOutside && isSeated && !flying) {
        cooldown -= dt;
        if (cooldown <= 0) startFlight();
      } else if (!isSeated && !flying) {
        cooldown = 0.7;
      }

      if (flying) {
        flightProgress += dt / FLIGHT_DURATION;
        if (flightProgress >= 1) {
          flying = false;
          root.visible = false;
          direction *= -1;
          cooldown = 5.0;
        } else {
          const p = flightProgress;
          const x = direction > 0 ? (-38 + p * 76) : (38 - p * 76);
          const y = 11.4 + Math.sin(p * Math.PI) * 3.6 + Math.sin(time * 2.0) * 0.30;
          const z = -29.5 - Math.sin(p * Math.PI) * 3.2;
          root.position.set(x, y, z);
          craft.rotation.z = Math.cos(p * Math.PI) * 0.08 * direction;

          waveArm.rotation.z = Math.sin(time * 7.2) * 0.34;

          // Graceful realistic bounding gallop with bent knees!
          for (const rd of reindeerList) {
            const g = time * 8.4 + rd.phase;
            rd.group.position.y = rd.baseY + Math.sin(g) * 0.16;
            rd.group.rotation.z = Math.cos(g) * 0.07;
            for (const lg of rd.legs) {
              const s = Math.sin(g + lg.phase);
              lg.hip.rotation.z = s * (lg.isFront ? 0.62 : 0.56);
              lg.knee.rotation.z = lg.isFront ? Math.min(0, s) * -0.85 : Math.max(0, s) * -0.65;
            }
            if (rd.noseHalo) {
              rd.noseHalo.material.opacity = 0.75 + 0.25 * Math.sin(time * 7.5);
            }
          }

          // Shimmering stardust ribbon behind sleigh runners
          for (let k = 0; k < 2; k++) {
            const idx = trailCursor;
            trailCursor = (trailCursor + 1) % TRAIL_COUNT;
            trailPos[idx * 3 + 0] = x - direction * 1.8 + (Math.random() - 0.5) * 1.2;
            trailPos[idx * 3 + 1] = y + 0.25 + (Math.random() - 0.5) * 0.8;
            trailPos[idx * 3 + 2] = z + (Math.random() - 0.5) * 1.0;
            trailVel[idx] = [(Math.random() - 0.5) * 0.35, -0.32 - Math.random() * 0.35, (Math.random() - 0.5) * 0.35];
            trailAge[idx] = 0;
          }
        }
      }

      for (let i = 0; i < TRAIL_COUNT; i++) {
        if (trailAge[i] > 3.4) {
          trailPos[i * 3 + 1] = -999;
          continue;
        }
        trailAge[i] += dt;
        trailPos[i * 3 + 0] += trailVel[i][0] * dt;
        trailPos[i * 3 + 1] += trailVel[i][1] * dt;
        trailPos[i * 3 + 2] += trailVel[i][2] * dt;
      }
      trailGeo.attributes.position.needsUpdate = true;
    },
    dispose() {
      parent.remove(root);
      parent.remove(trailPoints);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}
