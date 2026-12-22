import * as T from './vendor/three.module.min.js';
import { createMeetLetterUI } from './meetLetter.js';

// Adds "Meet" — a warm, cozy 3D character wearing glasses (specs) with a subtle floating "Meet" label.
// Choreography:
// - Waits calmly across the snowy street (~5.5 s) after the visitor steps outside so she can take in
//   the cottage, aurora sky, and snowy lane first.
// - Walks warmly across the road CARRYING a cute emerald & gold gift box in both hands, curves around
//   the mortar crate, opens the wrought-iron double gate, steps inside, closes it gently behind him,
//   walks up near the wooden bench, and holds out the gift box for her to open!
// - Clicking the gift box or the floating popup opens Meet's handwritten letter on lined ivory paper.
// - After handover/opening, Meet sets the glowing gift beside him on the bench and sits on the left side.
// - Gaze rule:
//     • While standing/moving (!isSeated): looks straight at YOU.
//     • When seated beside him on the bench (isSeated): peacefully looks UP at the aurora & fireworks!

const WAYPOINTS = [
  new T.Vector3(-1.80, -0.10, -18.40), // start across the street on far sidewalk
  new T.Vector3(-1.65, -0.10, -14.80), // crossing snowy street
  new T.Vector3(-1.45, -0.10, -11.55), // curving smoothly around mortar crate (-0.60, -11.25)
  new T.Vector3(-0.62, -0.10, -10.32), // arrives right outside the closed gate
  new T.Vector3(-0.62, -0.10, -8.85),  // steps inside through open gate onto flagstone path
  new T.Vector3( 0.85, -0.10, -8.10),  // walks warmly toward the garden bench
  new T.Vector3( 2.46, -0.10, -8.12),  // arrives right in front of left bench seat
];

const BENCH_SEAT = new T.Vector3(2.46, -0.02, -8.62); // left half of the bench (she sits at x = 3.12!)

function injectLabelStyle() {
  if (document.getElementById('meet-char-style')) return;
  const s = document.createElement('style');
  s.id = 'meet-char-style';
  s.textContent = `
    #meet-label {
      position: fixed;
      z-index: 4;
      left: 0;
      top: 0;
      transform: translate(-50%, -50%);
      display: none;
      align-items: center;
      gap: 4px;
      padding: 3px 10px;
      border-radius: 999px;
      background: rgba(24, 18, 14, 0.84);
      border: 1.5px solid #e0b462;
      color: #fff2d4;
      font: 600 12px Georgia, serif;
      letter-spacing: 0.3px;
      box-shadow: 0 4px 14px rgba(0,0,0,0.45), 0 0 12px rgba(255,204,112,0.28);
      pointer-events: none;
      user-select: none;
      white-space: nowrap;
    }
    #meet-label::before {
      content: '●';
      color: #ffd37a;
      font-size: 8px;
    }
  `;
  document.head.appendChild(s);
}

export function installMeet(parent, camera, glow, { setGateOpen }) {
  injectLabelStyle();

  const root = new T.Group();
  root.name = 'character-meet';
  root.position.copy(WAYPOINTS[0]);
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

  // Warm softly lit materials so Meet reads clearly at night across the street & on the bench!
  const skinMat = trackM(new T.MeshLambertMaterial({ color: 0xf5d4ba, emissive: 0xa67656, emissiveIntensity: 0.64 }));
  const hairMat = trackM(new T.MeshLambertMaterial({ color: 0x261a14, emissive: 0x100b08, emissiveIntensity: 0.42 }));
  const coatMat = trackM(new T.MeshLambertMaterial({ color: 0x253858, emissive: 0x121d30, emissiveIntensity: 0.50 }));
  const scarfMat = trackM(new T.MeshLambertMaterial({ color: 0x8f2224, emissive: 0x320a0b, emissiveIntensity: 0.42 }));
  const scarfStripe = trackM(new T.MeshLambertMaterial({ color: 0xf1e1c0, emissive: 0x453b28, emissiveIntensity: 0.40 }));
  const pantsMat = trackM(new T.MeshLambertMaterial({ color: 0x262930, emissive: 0x0e1015, emissiveIntensity: 0.42 }));
  const bootMat = trackM(new T.MeshLambertMaterial({ color: 0x4a2f1e, emissive: 0x1a0f09, emissiveIntensity: 0.38 }));
  const specFrameMat = trackM(new T.MeshBasicMaterial({ color: 0x16181f }));
  const specLensMat = trackM(new T.MeshBasicMaterial({ color: 0xcae0ff, transparent: true, opacity: 0.34 }));
  const eyeMat = trackM(new T.MeshBasicMaterial({ color: 0x181312 }));
  const smileMat = trackM(new T.MeshBasicMaterial({ color: 0x7c362c }));
  const goldMat = trackM(new T.MeshBasicMaterial({ color: 0xe3b85e }));

  const box = trackG(new T.BoxGeometry(1, 1, 1));
  const sph = trackG(new T.SphereGeometry(1, 14, 12));
  const cyl = trackG(new T.CylinderGeometry(0.9, 1, 1, 12));
  const torus = trackG(new T.TorusGeometry(1, 0.14, 8, 18));

  // Character body facing +Z in local space
  const body = new T.Group();
  root.add(body);

  // Subtle warm ground shadow/presence glow halo around Meet so he's easy to spot across the street
  const aura = new T.Sprite(trackM(new T.SpriteMaterial({
    map: glow, color: 0xffd58a, transparent: true, opacity: 0.18,
    blending: T.AdditiveBlending, depthWrite: false,
  })));
  aura.position.set(0, 1.0, 0);
  aura.scale.setScalar(2.4);
  body.add(aura);

  // --- LEGS (2-segment hip + knee for realistic walking AND natural bench sitting!) ---
  const makeLeg = (sx) => {
    const hip = new T.Group();
    hip.position.set(sx, 0.78, 0);
    add(hip, cyl, pantsMat, 0, -0.20, 0, 0.082, 0.40, 0.086);
    const knee = new T.Group();
    knee.position.set(0, -0.39, 0);
    add(knee, cyl, pantsMat, 0, -0.18, 0, 0.072, 0.36, 0.074);
    add(knee, box, bootMat, 0, -0.36, 0.045, 0.13, 0.11, 0.24); // cozy winter boot
    hip.add(knee);
    body.add(hip);
    return { hip, knee };
  };
  const leftLeg = makeLeg(0.115);
  const rightLeg = makeLeg(-0.115);

  // --- TORSO (cozy navy peacoat + buttons + scarf!) ---
  const torso = new T.Group();
  torso.position.set(0, 0.78, 0);
  body.add(torso);
  add(torso, cyl, coatMat, 0, 0.34, 0, 0.21, 0.66, 0.16);
  // Lower peacoat flare hem
  add(torso, cyl, coatMat, 0, 0.06, 0, 0.23, 0.22, 0.18);
  // Double-breasted brass buttons
  for (const by of [0.22, 0.36, 0.49]) {
    add(torso, sph, goldMat, -0.055, by, 0.155, 0.016, 0.016, 0.016);
    add(torso, sph, goldMat,  0.055, by, 0.155, 0.016, 0.016, 0.016);
  }
  // Cozy wrapped crimson knit scarf + cream stripes + trailing end!
  add(torso, torus, scarfMat, 0, 0.64, 0, 0.15, 0.16, 0.15, Math.PI / 2, 0, 0);
  add(torso, box, scarfMat, 0.09, 0.44, 0.145, 0.095, 0.36, 0.04, -0.08, 0, 0.12);
  add(torso, box, scarfStripe, 0.11, 0.29, 0.155, 0.096, 0.045, 0.042, -0.08, 0, 0.12);

  // --- ARMS ---
  const makeArm = (sx) => {
    const pivot = new T.Group();
    pivot.position.set(sx, 0.56, 0);
    add(pivot, cyl, coatMat, 0, -0.22, 0, 0.068, 0.46, 0.068);
    add(pivot, sph, skinMat, 0, -0.46, 0, 0.062, 0.068, 0.058); // hand
    torso.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(0.25);
  const rightArm = makeArm(-0.25);

  // --- HEAD WITH SIGNATURE GLASSES (SPECS)! ---
  const headPivot = new T.Group();
  headPivot.position.set(0, 0.72, 0);
  torso.add(headPivot);

  add(headPivot, cyl, skinMat, 0, 0.03, 0, 0.065, 0.12, 0.065); // neck
  add(headPivot, sph, skinMat, 0, 0.18, 0, 0.145, 0.165, 0.145); // face/head
  // Modern slightly tousled dark espresso hair
  add(headPivot, sph, hairMat, 0, 0.25, -0.025, 0.154, 0.125, 0.156);
  add(headPivot, box, hairMat, 0, 0.30, 0.04, 0.22, 0.06, 0.14, 0.22, 0, 0);
  add(headPivot, sph, hairMat, -0.135, 0.19, -0.01, 0.04, 0.08, 0.07);
  add(headPivot, sph, hairMat,  0.135, 0.19, -0.01, 0.04, 0.08, 0.07);
  // Friendly ears
  add(headPivot, sph, skinMat, -0.145, 0.17, 0, 0.028, 0.042, 0.026);
  add(headPivot, sph, skinMat,  0.145, 0.17, 0, 0.028, 0.042, 0.026);
  // Warm dark eyes + soft smile
  add(headPivot, sph, eyeMat, -0.052, 0.19, 0.135, 0.018, 0.020, 0.014);
  add(headPivot, sph, eyeMat,  0.052, 0.19, 0.135, 0.018, 0.020, 0.014);
  add(headPivot, box, smileMat, 0, 0.115, 0.135, 0.062, 0.014, 0.012);

  // Crisp signature GLASSES (SPECS) — frames, lenses, nose bridge, and side temples!
  for (const sx of [-0.055, 0.055]) {
    add(headPivot, torus, specFrameMat, sx, 0.19, 0.150, 0.044, 0.038, 0.03);
    add(headPivot, cyl, specLensMat, sx, 0.19, 0.148, 0.041, 0.008, 0.035, Math.PI / 2, 0, 0);
    // Side temple bars running cleanly back over ears
    add(headPivot, box, specFrameMat, sx > 0 ? 0.125 : -0.125, 0.195, 0.075, 0.012, 0.012, 0.16, 0, sx > 0 ? -0.22 : 0.22, 0);
  }
  add(headPivot, box, specFrameMat, 0, 0.196, 0.153, 0.032, 0.010, 0.010); // bridge

  // Floating subtle "Meet" name pill beside his head
  const label = document.createElement('div');
  label.id = 'meet-label';
  label.textContent = 'Meet';
  document.body.appendChild(label);

  // --- CUTE EMERALD & GOLD GIFT BOX CARRIED BY MEET ---
  const giftMat = trackM(new T.MeshLambertMaterial({ color: 0x1e6b3f, emissive: 0x0c2e1b, emissiveIntensity: 0.45 }));
  const giftRibbon = trackM(new T.MeshLambertMaterial({ color: 0xf0c96b, emissive: 0x5c4010, emissiveIntensity: 0.42 }));
  const giftGroup = new T.Group();
  giftGroup.position.set(0, 0.24, 0.34);
  add(giftGroup, box, giftMat, 0, 0, 0, 0.30, 0.22, 0.26);
  add(giftGroup, box, giftRibbon, 0, 0, 0, 0.31, 0.23, 0.045);
  add(giftGroup, box, giftRibbon, 0, 0, 0, 0.045, 0.23, 0.27);
  add(giftGroup, torus, giftRibbon, 0, 0.14, 0, 0.06, 0.06, 0.06);
  const giftHalo = new T.Sprite(trackM(new T.SpriteMaterial({
    map: glow, color: 0xffe08e, transparent: true, opacity: 0.42,
    blending: T.AdditiveBlending, depthWrite: false,
  })));
  giftHalo.scale.setScalar(0.85);
  giftGroup.add(giftHalo);
  torso.add(giftGroup);

  // Raycast clicking on the 3D gift box Meet is holding/giving!
  const giftHitTargets = [];
  giftGroup.traverse((o) => { if (o.isMesh) giftHitTargets.push(o); });
  const canvas = document.querySelector('canvas');
  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();

  let giftOpened = false;
  let phase = 'waiting';
  let waitTimer = 0;
  const WAIT_DELAY = 5.5; // waits calmly across the street before walking over!

  const letterUI = createMeetLetterUI(() => {
    // Once she reads & closes the letter, Meet warmly settles onto the bench beside her!
    if (phase === 'offering_gift') {
      phase = 'seated';
      phaseTimer = 0;
    }
  });

  const openGift = () => {
    if (letterUI.isOpen()) return;
    giftOpened = true;
    letterUI.popup.querySelector('.mgp-title').textContent = '💌 Read Meet’s note';
    letterUI.popup.querySelector('.mgp-sub').textContent = 'handwritten just for you ✨';
    letterUI.open();
  };

  letterUI.popup.addEventListener('click', (e) => {
    e.stopPropagation();
    openGift();
  });

  let downX = 0, downY = 0;
  const onDown = (e) => { downX = e.clientX; downY = e.clientY; };
  const onUp = (e) => {
    if (!canvas || phase === 'waiting' || letterUI.isOpen()) return;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 8) return;
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    if (raycaster.intersectObjects(giftHitTargets, false).length > 0) openGift();
  };
  canvas?.addEventListener('pointerdown', onDown);
  canvas?.addEventListener('pointerup', onUp);

  // --- CHOREOGRAPHY STATE MACHINE ---
  // Phases: 'waiting' (5.5s across street) -> 'walk_to_gate' -> 'opening_gate' -> 'walk_inside' ->
  //         'closing_gate' -> 'walk_to_bench' -> 'offering_gift' -> 'seated'
  let wpIdx = 0;
  let phaseTimer = 0;
  let walkCycle = 0;
  let headYaw = 0;
  let headPitch = 0;
  const giftWorld = new T.Vector3();

  const targetDir = new T.Vector3();
  const anchor = new T.Vector3();
  const camDir = new T.Vector3();
  const toAnchor = new T.Vector3();
  const headWorld = new T.Vector3();

  const walkToward = (target, speed, dt) => {
    targetDir.subVectors(target, root.position);
    targetDir.y = 0;
    const dist = targetDir.length();
    if (dist < 0.06) {
      root.position.x = target.x;
      root.position.z = target.z;
      return true;
    }
    targetDir.normalize();
    const step = Math.min(dist, speed * dt);
    root.position.x += targetDir.x * step;
    root.position.z += targetDir.z * step;
    // Smooth body turn along walking direction
    const desiredYaw = Math.atan2(targetDir.x, targetDir.z);
    let diff = desiredYaw - body.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    body.rotation.y += diff * Math.min(1, dt * 8);

    // Cozy natural walking cycle
    walkCycle += dt * speed * 4.4;
    const swing = Math.sin(walkCycle) * 0.52;
    leftLeg.hip.rotation.x = swing;
    rightLeg.hip.rotation.x = -swing;
    leftLeg.knee.rotation.x = Math.max(0, -swing) * 0.55;
    rightLeg.knee.rotation.x = Math.max(0, swing) * 0.55;
    leftArm.rotation.x = -swing * 0.65;
    rightArm.rotation.x = swing * 0.65;
    body.position.y = Math.abs(Math.sin(walkCycle)) * 0.045;
    return false;
  };

  const relaxStand = (dt) => {
    leftLeg.hip.rotation.x = T.MathUtils.damp(leftLeg.hip.rotation.x, 0, 8, dt);
    rightLeg.hip.rotation.x = T.MathUtils.damp(rightLeg.hip.rotation.x, 0, 8, dt);
    leftLeg.knee.rotation.x = T.MathUtils.damp(leftLeg.knee.rotation.x, 0, 8, dt);
    rightLeg.knee.rotation.x = T.MathUtils.damp(rightLeg.knee.rotation.x, 0, 8, dt);
    leftArm.rotation.x = T.MathUtils.damp(leftArm.rotation.x, 0, 8, dt);
    body.position.y = T.MathUtils.damp(body.position.y, 0, 8, dt);
  };

  return {
    reset() {
      // Called only if needed
    },
    update(time, dt, isOutside, isSeated) {
      // Hide floating UI while inside the house or while reading his letter
      if (!isOutside || letterUI.isOpen()) {
        label.style.display = 'none';
        letterUI.popup.style.display = 'none';
        return;
      }

      if (phase === 'waiting') {
        relaxStand(dt);
        // Gently hold gift box in both hands while waiting calmly across the street
        leftArm.rotation.x = T.MathUtils.damp(leftArm.rotation.x, -0.78, 6, dt);
        rightArm.rotation.x = T.MathUtils.damp(rightArm.rotation.x, -0.78, 6, dt);
        waitTimer += dt;
        if (waitTimer >= WAIT_DELAY) {
          phase = 'walk_to_gate';
          wpIdx = 1;
        }
      }

      if (phase === 'walk_to_gate') {
        if (walkToward(WAYPOINTS[wpIdx], 1.70, dt)) {
          wpIdx++;
          if (wpIdx > 3) {
            phase = 'opening_gate';
            phaseTimer = 0;
            setGateOpen(true);
          }
        }
        // Carry the gift box securely in both hands while walking!
        leftArm.rotation.x = T.MathUtils.damp(leftArm.rotation.x, -0.82, 7, dt);
        rightArm.rotation.x = T.MathUtils.damp(rightArm.rotation.x, -0.82, 7, dt);
      } else if (phase === 'opening_gate') {
        phaseTimer += dt;
        relaxStand(dt);
        leftArm.rotation.x = T.MathUtils.damp(leftArm.rotation.x, -0.82, 6, dt);
        rightArm.rotation.x = T.MathUtils.damp(rightArm.rotation.x, -1.08, 6, dt);
        if (phaseTimer > 1.25) {
          phase = 'walk_inside';
        }
      } else if (phase === 'walk_inside') {
        if (walkToward(WAYPOINTS[4], 1.42, dt)) {
          phase = 'closing_gate';
          phaseTimer = 0;
          setGateOpen(false);
        }
        leftArm.rotation.x = T.MathUtils.damp(leftArm.rotation.x, -0.82, 7, dt);
        rightArm.rotation.x = T.MathUtils.damp(rightArm.rotation.x, -0.82, 7, dt);
      } else if (phase === 'closing_gate') {
        phaseTimer += dt;
        relaxStand(dt);
        leftArm.rotation.x = T.MathUtils.damp(leftArm.rotation.x, -0.82, 6, dt);
        rightArm.rotation.x = T.MathUtils.damp(rightArm.rotation.x, -0.82, 6, dt);
        if (phaseTimer > 0.95) {
          phase = 'walk_to_bench';
          wpIdx = 5;
        }
      } else if (phase === 'walk_to_bench') {
        if (walkToward(WAYPOINTS[wpIdx], 1.52, dt)) {
          wpIdx++;
          if (wpIdx >= WAYPOINTS.length) {
            phase = 'offering_gift';
            phaseTimer = 0;
          }
        }
        leftArm.rotation.x = T.MathUtils.damp(leftArm.rotation.x, -0.82, 7, dt);
        rightArm.rotation.x = T.MathUtils.damp(rightArm.rotation.x, -0.82, 7, dt);
      } else if (phase === 'offering_gift') {
        // Warmly stands beside her holding the gift box gently forward!
        relaxStand(dt);
        const angleToCam = Math.atan2(camera.position.x - root.position.x, camera.position.z - root.position.z);
        let diff = angleToCam - body.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        body.rotation.y += diff * Math.min(1, dt * 5);
        leftArm.rotation.x = T.MathUtils.damp(leftArm.rotation.x, -1.08, 6, dt);
        rightArm.rotation.x = T.MathUtils.damp(rightArm.rotation.x, -1.08, 6, dt);
        giftGroup.position.lerp(new T.Vector3(0, 0.34, 0.44), Math.min(1, dt * 5));
        giftHalo.material.opacity = 0.56 + 0.24 * Math.sin(time * 3.8);
      } else if (phase === 'seated') {
        // Smoothly settle onto the left half of the snowy wooden bench facing the street & sky
        root.position.lerp(BENCH_SEAT, Math.min(1, dt * 5.0));
        let diff = Math.PI - body.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        body.rotation.y += diff * Math.min(1, dt * 6.5);
        body.position.y = T.MathUtils.damp(body.position.y, -0.32, 6, dt);
        leftLeg.hip.rotation.x = T.MathUtils.damp(leftLeg.hip.rotation.x, -1.48, 6, dt);
        rightLeg.hip.rotation.x = T.MathUtils.damp(rightLeg.hip.rotation.x, -1.48, 6, dt);
        leftLeg.knee.rotation.x = T.MathUtils.damp(leftLeg.knee.rotation.x, 1.48, 6, dt);
        rightLeg.knee.rotation.x = T.MathUtils.damp(rightLeg.knee.rotation.x, 1.48, 6, dt);
        leftArm.rotation.x = T.MathUtils.damp(leftArm.rotation.x, -0.58, 6, dt);
        rightArm.rotation.x = T.MathUtils.damp(rightArm.rotation.x, -0.58, 6, dt);
        // Gift rests cozily on his lap so she can click to re-read anytime!
        giftGroup.position.lerp(new T.Vector3(0, 0.14, 0.26), Math.min(1, dt * 5));
        giftHalo.material.opacity = 0.34 + 0.16 * Math.sin(time * 2.6);
      }

      // --- SUBTLE BREATHING ---
      torso.scale.y = 1 + Math.sin(time * 2.1) * 0.012;

      // --- HEAD GAZE RULE (EXACTLY AS REQUESTED!) ---
      // • Whenever the visitor is standing/moving (!isSeated): look straight at YOU!
      // • When the visitor sits beside him on the bench (isSeated): look UP into the sky!
      if (!isSeated) {
        headPivot.getWorldPosition(headWorld);
        const dx = camera.position.x - headWorld.x;
        const dy = (camera.position.y - 0.10) - headWorld.y;
        const dz = camera.position.z - headWorld.z;
        const worldAngle = Math.atan2(dx, dz);
        let relYaw = worldAngle - body.rotation.y;
        while (relYaw > Math.PI) relYaw -= Math.PI * 2;
        while (relYaw < -Math.PI) relYaw += Math.PI * 2;
        relYaw = T.MathUtils.clamp(relYaw, -1.25, 1.25);
        const horiz = Math.max(0.4, Math.hypot(dx, dz));
        const relPitch = T.MathUtils.clamp(-Math.atan2(dy, horiz), -0.45, 0.35);
        headYaw = T.MathUtils.damp(headYaw, relYaw, 5.5, dt);
        headPitch = T.MathUtils.damp(headPitch, relPitch, 5.5, dt);
      } else {
        // Sitting side-by-side: softly look UP into the aurora sky & fireworks!
        const gentleScan = Math.sin(time * 0.55) * 0.22;
        headYaw = T.MathUtils.damp(headYaw, gentleScan, 3.0, dt);
        headPitch = T.MathUtils.damp(headPitch, -0.54, 3.2, dt);
      }
      headPivot.rotation.order = 'YXZ';
      headPivot.rotation.y = headYaw;
      headPivot.rotation.x = headPitch;

      // --- FLOATING "Meet" INDICATION LABEL BESIDE HIS HEAD ---
      headPivot.getWorldPosition(anchor);
      anchor.x += 0.34;
      anchor.y += 0.26;
      camera.getWorldDirection(camDir);
      toAnchor.subVectors(anchor, camera.position);
      const dist = toAnchor.length();
      if (camDir.dot(toAnchor) > 0 && dist < 24) {
        anchor.project(camera);
        const sx = (anchor.x * 0.5 + 0.5) * window.innerWidth;
        const sy = (-anchor.y * 0.5 + 0.5) * window.innerHeight;
        if (anchor.z < 1 && sx > 32 && sx < window.innerWidth - 32 && sy > 52 && sy < window.innerHeight - 52) {
          label.style.display = 'flex';
          label.style.left = `${sx.toFixed(1)}px`;
          label.style.top = `${sy.toFixed(1)}px`;
          const sc = T.MathUtils.clamp(1.06 - dist * 0.015, 0.78, 1.0);
          label.style.transform = `translate(-50%, -50%) scale(${sc.toFixed(3)})`;
        } else {
          label.style.display = 'none';
        }
      } else {
        label.style.display = 'none';
      }

      // --- FLOATING "🎁 A gift from Meet" POPUP ONCE HE ARRIVES WITH THE GIFT ---
      if (phase === 'offering_gift' || (phase === 'seated' && giftOpened)) {
        giftGroup.getWorldPosition(giftWorld);
        giftWorld.y += 0.34;
        camera.getWorldDirection(camDir);
        toAnchor.subVectors(giftWorld, camera.position);
        const gDist = toAnchor.length();
        if (camDir.dot(toAnchor) > 0 && gDist < 8.5) {
          giftWorld.project(camera);
          const gx = (giftWorld.x * 0.5 + 0.5) * window.innerWidth;
          const gy = (-giftWorld.y * 0.5 + 0.5) * window.innerHeight;
          if (giftWorld.z < 1 && gx > 48 && gx < window.innerWidth - 48 && gy > 68 && gy < window.innerHeight - 68) {
            letterUI.popup.style.display = 'flex';
            letterUI.popup.style.left = `${gx.toFixed(1)}px`;
            letterUI.popup.style.top = `${gy.toFixed(1)}px`;
            const gSc = T.MathUtils.clamp(1.06 - gDist * 0.05, 0.78, 1.0);
            letterUI.popup.style.transform = `translate(-50%, -100%) scale(${gSc.toFixed(3)})`;
          } else {
            letterUI.popup.style.display = 'none';
          }
        } else {
          letterUI.popup.style.display = 'none';
        }
      } else {
        letterUI.popup.style.display = 'none';
      }
    },
    dispose() {
      canvas?.removeEventListener('pointerdown', onDown);
      canvas?.removeEventListener('pointerup', onUp);
      letterUI.dispose();
      label.remove();
      parent.remove(root);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}
