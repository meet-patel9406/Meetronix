import * as T from './vendor/three.module.min.js';

// Full 3D snowy winter street & village spanning the entire window panorama.
// Coordinates use Three.js space (+Z is indoors, -Z is out the window).
// Room outer wall sits at z = -5.16; window spans x: [1.45, 3.25], y: [0.85, 2.60].

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvasTexture(w, h, draw, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function createTextures(disposables) {
  const track = (t) => { disposables.push(t); return t; };

  // Winter asphalt road with subtle tire tracks, slush edges, and snow dusting
  const roadTex = track(makeCanvasTexture(512, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.00, '#c6d3e6');
    g.addColorStop(0.11, '#7c8ba2');
    g.addColorStop(0.24, '#39465b');
    g.addColorStop(0.50, '#4a5870');
    g.addColorStop(0.76, '#364357');
    g.addColorStop(0.89, '#7c8ba2');
    g.addColorStop(1.00, '#cad7ea');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const rng = seeded(101);
    for (let i = 0; i < 4200; i++) {
      const x = rng() * w;
      const y = rng() * h;
      ctx.fillStyle = rng() > 0.55 ? 'rgba(215,228,248,0.09)' : 'rgba(12,18,28,0.16)';
      ctx.fillRect(x, y, 2 + rng() * 5, 1 + rng() * 2);
    }

    for (const ty of [0.27, 0.37, 0.63, 0.73]) {
      const tg = ctx.createLinearGradient(0, (ty - 0.04) * h, 0, (ty + 0.04) * h);
      tg.addColorStop(0, 'rgba(18,24,36,0)');
      tg.addColorStop(0.5, 'rgba(15,20,30,0.38)');
      tg.addColorStop(1, 'rgba(18,24,36,0)');
      ctx.fillStyle = tg;
      ctx.fillRect(0, (ty - 0.04) * h, w, 0.08 * h);
    }

    ctx.fillStyle = 'rgba(214,220,230,0.24)';
    for (let x = 16; x < w; x += 64) {
      ctx.fillRect(x, h * 0.49, 28, 4);
    }

    for (let i = 0; i < 95; i++) {
      const x = rng() * w;
      const edge = rng();
      const y = edge < 0.42 ? rng() * h * 0.16 : edge < 0.84 ? h - rng() * h * 0.16 : h * (0.43 + rng() * 0.14);
      const rx = 10 + rng() * 34;
      const ry = 4 + rng() * 10;
      const sg = ctx.createRadialGradient(x, y, 0, x, y, rx);
      sg.addColorStop(0, 'rgba(218,230,248,0.36)');
      sg.addColorStop(1, 'rgba(218,230,248,0)');
      ctx.fillStyle = sg;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, ry / rx);
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }, 12, 1));

  // Soft snow ground texture with subtle drifts & sparkle
  const snowTex = track(makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#b4c5de';
    ctx.fillRect(0, 0, w, h);
    const rng = seeded(202);
    for (let i = 0; i < 90; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const r = 24 + rng() * 72;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, rng() > 0.45 ? 'rgba(232,240,252,0.24)' : 'rgba(116,138,172,0.18)');
      g.addColorStop(1, 'rgba(180,197,222,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = rng() > 0.35 ? 'rgba(244,248,255,0.25)' : 'rgba(98,118,150,0.14)';
      ctx.fillRect(rng() * w, rng() * h, 2, 2);
    }
  }, 14, 6));

  // Flagstone path texture
  const flagstoneTex = track(makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b8c8e0';
    ctx.fillRect(0, 0, w, h);
    const rng = seeded(303);
    const rows = 6;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = -rng() * 20;
      while (x < w) {
        const sw = 38 + rng() * 34;
        const shade = 86 + Math.floor(rng() * 28);
        ctx.fillStyle = `rgb(${shade}, ${shade + 7}, ${shade + 20})`;
        ctx.fillRect(x + 3, r * rh + 3, sw - 6, rh - 6);
        ctx.fillStyle = 'rgba(220,232,248,0.26)';
        ctx.fillRect(x + 4, r * rh + 3, sw - 8, 5);
        x += sw;
      }
    }
  }, 1, 2));

  // Stone wall texture
  const stoneTex = track(makeCanvasTexture(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#40485a';
    ctx.fillRect(0, 0, w, h);
    const rng = seeded(404);
    const rows = 4;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = (r % 2) * -18;
      while (x < w) {
        const sw = 28 + rng() * 28;
        const base = 84 + Math.floor(rng() * 34);
        ctx.fillStyle = `rgb(${base + 6}, ${base + 4}, ${base + 10})`;
        ctx.fillRect(x + 2, r * rh + 2, sw - 4, rh - 4);
        ctx.fillStyle = 'rgba(210,222,240,0.14)';
        ctx.fillRect(x + 3, r * rh + 2, sw - 6, 4);
        x += sw;
      }
    }
  }, 30, 1));

  // Brick facade texture (grayscale base tinted per house)
  const brickTex = track(makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#9ea6b0';
    ctx.fillRect(0, 0, w, h);
    const rng = seeded(505);
    const rows = 16;
    const rh = h / rows;
    const cols = 8;
    const cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw / 2);
      for (let c = -1; c <= cols; c++) {
        const v = 192 + Math.floor((rng() - 0.5) * 44);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(c * cw + off + 1.5, r * rh + 1.5, cw - 3, rh - 3);
      }
    }
  }, 2, 2));

  // Clapboard siding texture
  const sidingTex = track(makeCanvasTexture(128, 256, (ctx, w, h) => {
    const planks = 18;
    const ph = h / planks;
    for (let i = 0; i < planks; i++) {
      const g = ctx.createLinearGradient(0, i * ph, 0, (i + 1) * ph);
      g.addColorStop(0.0, '#f4f4f4');
      g.addColorStop(0.75, '#dadada');
      g.addColorStop(0.92, '#8d8d8d');
      g.addColorStop(1.0, '#c0c0c0');
      ctx.fillStyle = g;
      ctx.fillRect(0, i * ph, w, ph);
    }
  }, 2, 1.5));

  // Cozy warm glowing window texture
  const windowWarmTex = track(makeCanvasTexture(128, 160, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.58, 6, w * 0.5, h * 0.52, h * 0.65);
    g.addColorStop(0.0, '#fff5d2');
    g.addColorStop(0.45, '#ffca72');
    g.addColorStop(0.85, '#c9762f');
    g.addColorStop(1.0, '#78401c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(72,30,18,0.42)';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(w * 0.28, 0); ctx.quadraticCurveTo(w * 0.14, h * 0.45, 0, h * 0.9); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w, 0); ctx.lineTo(w * 0.72, 0); ctx.quadraticCurveTo(w * 0.86, h * 0.45, w, h * 0.9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#33241c';
    ctx.fillRect(w * 0.5 - 3, 0, 6, h);
    ctx.fillRect(0, h * 0.5 - 3, w, 6);
    const cg = ctx.createRadialGradient(w * 0.5, h * 0.84, 2, w * 0.5, h * 0.84, 22);
    cg.addColorStop(0, 'rgba(255,250,220,0.95)');
    cg.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = cg;
    ctx.fillRect(w * 0.2, h * 0.65, w * 0.6, h * 0.35);
  }));

  // Dim moonlit unlit window texture
  const windowDimTex = track(makeCanvasTexture(128, 160, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#445c82');
    g.addColorStop(0.5, '#293852');
    g.addColorStop(1, '#1c2638');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(186,210,245,0.20)';
    ctx.fillRect(10, 12, 34, h - 24);
    ctx.fillStyle = '#252126';
    ctx.fillRect(w * 0.5 - 3, 0, 6, h);
    ctx.fillRect(0, h * 0.5 - 3, w, 6);
  }));

  return { roadTex, snowTex, flagstoneTex, stoneTex, brickTex, sidingTex, windowWarmTex, windowDimTex };
}

function makeGablePrism(width, peakHeight, depth) {
  const s = new T.Shape();
  s.moveTo(-width / 2, 0);
  s.lineTo(width / 2, 0);
  s.lineTo(0, peakHeight);
  s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  g.translate(0, 0, -depth / 2);
  g.userData.local = true;
  return g;
}

export function installOutdoor(group, data, glow) {
  const root = new T.Group();
  root.name = 'outdoor-village';
  group.add(root);

  const materials = [];
  const textures = [];
  const geometries = [];
  const moonlitMats = [];

  const trackMat = (m, moonBounce = 0) => {
    materials.push(m);
    if (moonBounce > 0 && 'emissive' in m) {
      moonlitMats.push({ mat: m, base: moonBounce });
    }
    return m;
  };
  const trackGeo = (g) => { g.userData.local = true; geometries.push(g); return g; };

  const tex = createTextures(textures);
  const unitBox = trackGeo(new T.BoxGeometry(1, 1, 1));
  const unitCyl = trackGeo(new T.CylinderGeometry(1, 1, 1, 12));
  const unitCone = trackGeo(new T.ConeGeometry(1, 1, 12));
  const unitSphere = trackGeo(new T.SphereGeometry(1, 10, 8));

  // Subtle cool moonlit bounce keeps exterior crisp and readable even when indoor lights are OFF,
  // without leaking any extra light inside the room!
  const snowMat = trackMat(new T.MeshLambertMaterial({ map: tex.snowTex, color: 0xeaf1fc, emissive: 0x3b4d6e, emissiveIntensity: 0.48 }), 0.48);
  const snowBrightMat = trackMat(new T.MeshLambertMaterial({ color: 0xdbe7fa, emissive: 0x455a7e, emissiveIntensity: 0.50 }), 0.50);
  const roadMat = trackMat(new T.MeshLambertMaterial({ map: tex.roadTex, color: 0xdce6f4, emissive: 0x26344d, emissiveIntensity: 0.46 }), 0.46);
  const sidewalkMat = trackMat(new T.MeshLambertMaterial({ color: 0x9eb2cc, emissive: 0x334460, emissiveIntensity: 0.45 }), 0.45);
  const curbMat = trackMat(new T.MeshLambertMaterial({ color: 0x627086, emissive: 0x222e42, emissiveIntensity: 0.42 }), 0.42);
  const flagstoneMat = trackMat(new T.MeshLambertMaterial({ map: tex.flagstoneTex, color: 0xd2ddf0, emissive: 0x2c3b56, emissiveIntensity: 0.48 }), 0.48);
  const stoneWallMat = trackMat(new T.MeshLambertMaterial({ map: tex.stoneTex, color: 0xd6dbe4, emissive: 0x273248, emissiveIntensity: 0.42 }), 0.42);
  const stoneDarkMat = trackMat(new T.MeshLambertMaterial({ color: 0x525a6a, emissive: 0x20293a, emissiveIntensity: 0.36 }), 0.36);
  const roofSlateMat = trackMat(new T.MeshLambertMaterial({ color: 0x2c3648, emissive: 0x182336, emissiveIntensity: 0.45 }), 0.45);
  const roofTrimMat = trackMat(new T.MeshLambertMaterial({ color: 0xded7ca, emissive: 0x363d4a, emissiveIntensity: 0.40 }), 0.40);
  const doorMat = trackMat(new T.MeshLambertMaterial({ color: 0x6b281f, emissive: 0x221010, emissiveIntensity: 0.35 }), 0.35);
  const doorGreenMat = trackMat(new T.MeshLambertMaterial({ color: 0x224a33, emissive: 0x0f2018, emissiveIntensity: 0.35 }), 0.35);
  const barkMat = trackMat(new T.MeshLambertMaterial({ color: 0x453429, emissive: 0x181312, emissiveIntensity: 0.38 }), 0.38);
  const ironMat = trackMat(new T.MeshStandardMaterial({ color: 0x1e242e, metalness: 0.55, roughness: 0.48, emissive: 0x0e131c, emissiveIntensity: 0.4 }), 0.40);
  const wreathMat = trackMat(new T.MeshLambertMaterial({ color: 0x1f5230, emissive: 0x0d2418, emissiveIntensity: 0.35 }), 0.35);
  const berryMat = trackMat(new T.MeshBasicMaterial({ color: 0xc82d2d }));
  const warmWindowMat = trackMat(new T.MeshBasicMaterial({ map: tex.windowWarmTex, color: 0xffe4b8 }));
  const dimWindowMat = trackMat(new T.MeshBasicMaterial({ map: tex.windowDimTex, color: 0xb0c4de }));
  const lanternGlassMat = trackMat(new T.MeshBasicMaterial({ color: 0xffd58a }));
  const porchGlowMat = trackMat(new T.MeshBasicMaterial({ color: 0xffcb78 }));

  const addMesh = (parent, geo, mat, px, py, pz, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(px, py, pz);
    m.scale.set(sx, sy, sz);
    if (rx || ry || rz) m.rotation.set(rx, ry, rz);
    parent.add(m);
    return m;
  };

  // --- 1. SEAMLESS SPHERICAL GLSL CHRISTMAS EVE SKY DOME (AURORA, MOON, MILKY WAY, SHOOTING STARS) ---
  const skyUniforms = {
    uTime: { value: 0 },
    uOutside: { value: 1 },
  };
  const skyMat = trackMat(new T.ShaderMaterial({
    uniforms: skyUniforms,
    side: T.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec3 vDir;
      uniform float uTime;
      uniform float uOutside;

      float hash31(vec3 p) {
        p = fract(p * 0.1031);
        p += dot(p, p.yzx + 33.33);
        return fract((p.x + p.y) * p.z);
      }
      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float noise2(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
        for (int i = 0; i < 4; i++) {
          v += a * noise2(p);
          p = m * p * 2.03 + 1.7;
          a *= 0.5;
        }
        return v;
      }

      // Crisp spherical star grid (zero UV seam, zero pole stretching)
      float starsLayer(vec3 d, float scale, float density, float tOffset) {
        vec3 p = d * scale;
        vec3 id = floor(p);
        vec3 f = fract(p) - 0.5;
        float h = hash31(id);
        if (h < density) return 0.0;
        vec3 jitter = (vec3(hash31(id + 1.7), hash31(id + 5.3), hash31(id + 9.1)) - 0.5) * 0.55;
        float dist = length(f - jitter);
        float twinkle = 0.68 + 0.32 * sin(uTime * (1.2 + fract(h * 17.3) * 2.2) + h * 62.8 + tOffset);
        return (1.0 - smoothstep(0.015, 0.16, dist)) * twinkle * smoothstep(density, 1.0, h);
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        float t = uTime;

        // Deep velvet Christmas Eve sky gradient
        vec3 zenith  = vec3(0.016, 0.029, 0.072);
        vec3 midSky  = vec3(0.048, 0.095, 0.210);
        vec3 horizon = vec3(0.160, 0.245, 0.400);
        vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.30, h));
        col = mix(col, zenith, smoothstep(0.24, 0.78, h));

        // Soft warm golden-rose village glow right above the distant horizon
        float villageBand = exp(-pow((h - 0.06) / 0.11, 2.0)) * (1.0 - smoothstep(-0.5, -0.1, d.z));
        col += vec3(0.22, 0.13, 0.075) * villageBand * 0.55;

        // Subtle arched Milky Way stardust veil
        vec3 mwNormal = normalize(vec3(0.55, 0.68, 0.48));
        float mwBand = exp(-pow(dot(d, mwNormal) / 0.19, 2.0));
        float mwCloud = fbm(vec2(d.x * 4.5 + d.z * 2.1, d.y * 5.0 - d.z * 1.3));
        col += vec3(0.09, 0.13, 0.23) * mwBand * mwCloud * smoothstep(0.05, 0.25, h) * 0.62;

        // Twinkling multi-layer stars
        float sMask = smoothstep(0.06, 0.22, h);
        float s1 = starsLayer(d, 58.0, 0.905, 0.0);
        float s2 = starsLayer(d, 96.0, 0.925, 2.1);
        float tint = hash31(floor(d * 58.0) + 12.4);
        vec3 starCol = mix(vec3(0.80, 0.89, 1.0), vec3(1.0, 0.91, 0.76), tint);
        col += (starCol * s1 * 1.05 + vec3(0.88, 0.93, 1.0) * s2 * 0.72) * sMask;

        // Flowing Northern Lights (Aurora Borealis) across the upper window sky
        float az = atan(d.x, -d.z);
        float auroraFade = smoothstep(0.11, 0.24, h) * (1.0 - smoothstep(0.46, 0.74, h));
        auroraFade *= 1.0 - smoothstep(0.25, 1.65, abs(az));
        if (auroraFade > 0.002) {
          float wave1 = sin(az * 2.3 + t * 0.16) * 0.065 + sin(az * 5.1 - t * 0.11) * 0.025;
          float band1 = exp(-pow((h - (0.31 + wave1)) / 0.095, 2.0));
          float ray1 = fbm(vec2(az * 7.5 + sin(t * 0.08) * 0.4, h * 3.8 - t * 0.12));
          float rays1 = pow(smoothstep(0.28, 0.86, ray1), 1.35);

          float wave2 = sin(az * 1.8 - t * 0.13 + 1.4) * 0.075 + cos(az * 4.3 + t * 0.09) * 0.028;
          float band2 = exp(-pow((h - (0.40 + wave2)) / 0.11, 2.0));
          float ray2 = fbm(vec2(az * 6.2 - t * 0.07 + 4.3, h * 4.5 - t * 0.10));
          float rays2 = pow(smoothstep(0.32, 0.88, ray2), 1.45);

          // Delicate emerald-teal curtain base shifting to glacial cyan and soft lavender-violet crown
          vec3 aLow  = vec3(0.13, 0.78, 0.56);
          vec3 aMid  = vec3(0.16, 0.62, 0.82);
          vec3 aHigh = vec3(0.48, 0.30, 0.78);
          float hGrad = smoothstep(0.19, 0.50, h);
          vec3 aCol1 = mix(aLow, aMid, hGrad);
          vec3 aCol2 = mix(aMid, aHigh, smoothstep(0.28, 0.58, h));

          float shimmer = 0.86 + 0.14 * sin(t * 0.45 + az * 3.0);
          col += (aCol1 * band1 * rays1 * 0.52 + aCol2 * band2 * rays2 * 0.42) * auroraFade * shimmer;
        }

        // Crisp glowing Full Moon framed in the upper-left-center window sky
        vec3 moonDir = normalize(vec3(-0.22, 0.28, -0.935));
        float mDot = dot(d, moonDir);
        float mAng = acos(clamp(mDot, -1.0, 1.0));
        // Soft silvery atmospheric glow & faint winter ice halo ring
        col += vec3(0.34, 0.46, 0.68) * exp(-mAng * 5.8) * 0.42;
        float iceRing = exp(-pow((mAng - 0.145) / 0.018, 2.0)) * 0.10;
        col += vec3(0.75, 0.84, 1.0) * iceRing;
        // Moon disc with gentle organic crater shading
        float disc = 1.0 - smoothstep(0.032, 0.036, mAng);
        if (disc > 0.0) {
          vec3 mRight = normalize(cross(vec3(0.0, 1.0, 0.0), moonDir));
          vec3 mUp = cross(moonDir, mRight);
          vec2 mUV = vec2(dot(d - moonDir, mRight), dot(d - moonDir, mUp)) / 0.034;
          float craters = fbm(mUV * 3.6 + 2.3);
          float shade = 0.80 + 0.20 * smoothstep(0.32, 0.78, craters);
          float limb = 1.0 - smoothstep(0.55, 1.0, length(mUV));
          vec3 moonCol = mix(vec3(0.86, 0.90, 0.97), vec3(1.0, 0.96, 0.86), limb) * shade * 1.15;
          col = mix(col, moonCol, disc);
        }

        // North Star / Christmas Star with delicate 4-point diamond rays
        vec3 starDir = normalize(vec3(0.14, 0.30, -0.944));
        float stDot = dot(d, starDir);
        if (stDot > 0.985) {
          vec3 sR = normalize(cross(vec3(0.0, 1.0, 0.0), starDir));
          vec3 sU = cross(starDir, sR);
          vec2 su = vec2(dot(d - starDir, sR), dot(d - starDir, sU));
          float pulse = 0.88 + 0.12 * sin(t * 2.1);
          float core = exp(-length(su) * 140.0);
          float rays = exp(-abs(su.x) * 320.0) * exp(-abs(su.y) * 28.0)
                     + exp(-abs(su.y) * 320.0) * exp(-abs(su.x) * 28.0);
          col += vec3(1.0, 0.94, 0.80) * (core * 1.1 + rays * 0.48) * pulse;
        }

        // Soft drifting wispy winter clouds near lower-mid sky (backlit silver-blue)
        float cloudBand = smoothstep(0.06, 0.15, h) * (1.0 - smoothstep(0.24, 0.39, h));
        if (cloudBand > 0.005) {
          vec2 cuv = vec2(az * 2.6 + t * 0.012, h * 9.5);
          float cl = smoothstep(0.46, 0.80, fbm(cuv));
          float lit = exp(-mAng * 2.8);
          vec3 cloudCol = mix(vec3(0.13, 0.18, 0.30), vec3(0.48, 0.56, 0.72), lit * 0.85);
          col = mix(col, cloudCol, cl * cloudBand * 0.42);
        }

        // Occasional delicate shooting star streaking gracefully every 8 seconds
        float cycle = mod(t, 8.0);
        if (cycle < 1.15 && h > 0.18) {
          float p = cycle / 1.15;
          vec3 startS = normalize(vec3(-0.36 + p * 0.42, 0.42 - p * 0.14, -0.84));
          vec3 tailDir = normalize(vec3(-0.42, 0.14, 0.0));
          vec3 rel = d - startS;
          float along = dot(rel, tailDir);
          float perp = length(rel - tailDir * along);
          if (along > 0.0 && along < 0.13) {
            float fade = sin(p * 3.14159) * (1.0 - along / 0.13);
            float streak = (1.0 - smoothstep(0.0006, 0.0042, perp)) * fade;
            col += vec3(0.95, 0.96, 1.0) * streak * 1.3;
          }
        }

        // Subtle brightness lift when indoor lights are on, still magical when lights are off
        col *= 0.88 + 0.16 * uOutside;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  }));
  const skyDome = addMesh(root, trackGeo(new T.SphereGeometry(92, 48, 32)), skyMat, 2.35, 1.65, -2.5);
  skyDome.renderOrder = -10;

  // --- 2. CONTINUOUS ROLLING SNOWY HILLS WRAPPING ENTIRE HORIZON & FLANKS ---
  const hillMats = [
    trackMat(new T.MeshLambertMaterial({ color: 0x3b4f73, emissive: 0x1a2842, emissiveIntensity: 0.55 }), 0.55),
    trackMat(new T.MeshLambertMaterial({ color: 0x4b6389, emissive: 0x223352, emissiveIntensity: 0.55 }), 0.55),
    trackMat(new T.MeshLambertMaterial({ color: 0x627ca4, emissive: 0x2b3e62, emissiveIntensity: 0.55 }), 0.55),
  ];
  const hillSpecs = [
    // Far ridge across entire panorama (-75 to +75)
    [-68, -0.5, -52, 24, 7.2, 11, 0],
    [-46, -0.5, -54, 24, 6.8, 10, 0],
    [-22, -0.5, -52, 24, 7.4, 10, 0],
    [2,   -0.5, -54, 26, 8.2, 11, 0],
    [26,  -0.5, -51, 25, 7.0, 10, 0],
    [50,  -0.5, -53, 25, 7.5, 11, 0],
    [72,  -0.5, -50, 22, 6.6, 10, 0],
    // Mid snowy hills
    [-62, -0.4, -43, 20, 4.8, 9, 1],
    [-40, -0.4, -44, 20, 5.1, 8, 1],
    [-16, -0.4, -44, 22, 5.2, 8, 1],
    [10,  -0.4, -43, 21, 5.5, 8, 1],
    [34,  -0.4, -43, 22, 5.0, 9, 1],
    [58,  -0.4, -42, 20, 4.9, 9, 1],
    // Gentle low snowbanks behind the second row of cottages
    [-50, -0.3, -36, 18, 2.7, 7, 2],
    [-24, -0.3, -36, 18, 2.6, 7, 2],
    [4,   -0.3, -37, 20, 2.9, 7, 2],
    [28,  -0.3, -36, 18, 2.5, 7, 2],
    [52,  -0.3, -36, 18, 2.8, 7, 2],
  ];
  for (const [x, y, z, rx, ry, rz, mi] of hillSpecs) {
    addMesh(root, unitSphere, hillMats[mi], x, y, z, rx, ry, rz);
  }

  // --- 3. EXTENDED SNOW FIELD, PATH, GARDEN WALL, FENCE, SIDEWALKS & ROAD ---
  // Vast snow field spanning x: [-90, 90], z: [-5.16, -86]
  addMesh(root, unitBox, snowMat, 0, -0.25, -45.6, 180, 0.2, 81);

  // Shoveled flagstone garden path leading straight from window area to gate
  addMesh(root, unitBox, flagstoneMat, -0.6, -0.142, -7.8, 1.5, 0.03, 5.4);
  // Subtle natural low snow drifts flanking the walkway (not oversized sausages)
  const rngDrift = seeded(414);
  for (const side of [-1, 1]) {
    for (let z = -5.8; z >= -9.0; z -= 0.95) {
      const dx = -0.6 + side * (1.05 + rngDrift() * 0.25);
      addMesh(root, unitSphere, snowBrightMat, dx, -0.15, z, 0.45 + rngDrift() * 0.22, 0.08 + rngDrift() * 0.05, 0.65 + rngDrift() * 0.25);
    }
  }

  // Stone garden wall spanning x: [-86, 86] with gate opening at x: [-1.45, +0.25]
  const wallLen = 84.5;
  addMesh(root, unitBox, stoneWallMat, -1.45 - wallLen / 2, 0.14, -9.7, wallLen, 0.58, 0.38);
  addMesh(root, unitBox, snowBrightMat, -1.45 - wallLen / 2, 0.48, -9.7, wallLen + 0.04, 0.12, 0.46);
  addMesh(root, unitBox, stoneWallMat, 0.25 + wallLen / 2, 0.14, -9.7, wallLen, 0.58, 0.38);
  addMesh(root, unitBox, snowBrightMat, 0.25 + wallLen / 2, 0.48, -9.7, wallLen + 0.04, 0.12, 0.46);

  // Stone gate pillars with snow caps & warm lantern caps
  const lanternHalos = [];
  for (const px of [-1.48, 0.28]) {
    addMesh(root, unitBox, stoneWallMat, px, 0.34, -9.7, 0.52, 0.98, 0.52);
    addMesh(root, unitBox, stoneDarkMat, px, 0.85, -9.7, 0.60, 0.08, 0.60);
    addMesh(root, unitBox, snowBrightMat, px, 0.92, -9.7, 0.56, 0.08, 0.56);
    addMesh(root, unitBox, ironMat, px, 1.00, -9.7, 0.22, 0.04, 0.22);
    addMesh(root, unitBox, lanternGlassMat, px, 1.12, -9.7, 0.16, 0.20, 0.16);
    addMesh(root, unitBox, ironMat, px, 1.24, -9.7, 0.24, 0.05, 0.24);
    addMesh(root, unitCone, snowBrightMat, px, 1.31, -9.7, 0.14, 0.10, 0.14);
    const hMat = trackMat(new T.SpriteMaterial({
      map: glow, color: 0xffc978, transparent: true, opacity: 0.78,
      blending: T.AdditiveBlending, depthWrite: false,
    }));
    const sp = new T.Sprite(hMat);
    sp.position.set(px, 1.13, -9.7);
    sp.scale.setScalar(1.2);
    root.add(sp);
    lanternHalos.push({ mat: hMat, base: 0.78 });
  }

  // Wrought-iron garden fence spanning all along the stone wall (-46 to +46)
  for (const [fx0, fx1] of [[-46, -1.78], [0.58, 46]]) {
    const cx = (fx0 + fx1) / 2;
    const len = fx1 - fx0;
    addMesh(root, unitBox, ironMat, cx, 0.78, -9.7, len, 0.035, 0.035);
    addMesh(root, unitBox, ironMat, cx, 0.62, -9.7, len, 0.025, 0.025);
    for (let x = fx0; x <= fx1; x += 0.36) {
      addMesh(root, unitBox, ironMat, x, 0.66, -9.7, 0.026, 0.36, 0.026);
    }
  }
  // Festive warm mini garland lights draped gently along the near fence (-12 to +12)
  const twinkleLights = [];
  for (const [fx0, fx1] of [[-12, -1.8], [0.6, 12]]) {
    for (let x = fx0; x <= fx1; x += 0.55) {
      const lm = trackMat(new T.SpriteMaterial({
        map: glow, color: 0xffd17c, transparent: true, opacity: 0.70,
        blending: T.AdditiveBlending, depthWrite: false,
      }));
      const sp = new T.Sprite(lm);
      sp.position.set(x, 0.74 - 0.04 * Math.abs(Math.sin(x * 1.4)), -9.63);
      sp.scale.setScalar(0.18);
      root.add(sp);
      twinkleLights.push({ mat: lm, phase: x * 0.9, speed: 1.7 });
    }
  }

  // Classic charming wooden mailbox near the right gate pillar
  addMesh(root, unitBox, barkMat, 0.92, 0.34, -9.25, 0.08, 0.98, 0.08);
  addMesh(root, unitBox, doorMat, 0.92, 0.88, -9.25, 0.22, 0.20, 0.44);
  addMesh(root, unitBox, snowBrightMat, 0.92, 1.00, -9.25, 0.24, 0.05, 0.46);

  // Cute cozy snowman tucked in the left-side front yard (visible walking to window)
  const smX = -2.85, smZ = -7.65;
  addMesh(root, unitSphere, snowBrightMat, smX, 0.16, smZ, 0.34, 0.30, 0.34);
  addMesh(root, unitSphere, snowBrightMat, smX, 0.56, smZ, 0.24, 0.22, 0.24);
  addMesh(root, unitSphere, snowBrightMat, smX, 0.88, smZ, 0.16, 0.16, 0.16);
  // Scarf, carrot nose & top hat
  addMesh(root, unitCyl, berryMat, smX, 0.74, smZ, 0.19, 0.07, 0.19);
  addMesh(root, unitCone, trackMat(new T.MeshBasicMaterial({ color: 0xe67e22 })), smX, 0.88, smZ - 0.20, 0.035, 0.16, 0.035, -Math.PI / 2, 0, 0);
  addMesh(root, unitCyl, ironMat, smX, 1.01, smZ, 0.19, 0.03, 0.19);
  addMesh(root, unitCyl, ironMat, smX, 1.13, smZ, 0.12, 0.22, 0.12);

  // Extended sidewalks, granite curbs & snowy village street (-86 to +86)
  addMesh(root, unitBox, sidewalkMat, 0, -0.09, -10.9, 174, 0.14, 2.0);
  addMesh(root, unitBox, curbMat, 0, -0.075, -11.88, 174, 0.16, 0.14);
  addMesh(root, unitBox, roadMat, 0, -0.135, -14.75, 174, 0.06, 5.65);
  addMesh(root, unitBox, curbMat, 0, -0.075, -17.58, 174, 0.16, 0.14);
  addMesh(root, unitBox, sidewalkMat, 0, -0.09, -18.65, 174, 0.14, 2.15);

  // Soft snow drifts piled along both street curbs (-66 to +66)
  const rngSnow = seeded(888);
  for (let x = -66; x <= 66; x += 2.6) {
    addMesh(root, unitSphere, snowBrightMat, x + rngSnow() * 0.6, -0.12, -12.02, 1.4 + rngSnow() * 0.7, 0.14 + rngSnow() * 0.08, 0.44);
    addMesh(root, unitSphere, snowBrightMat, x + rngSnow() * 0.6, -0.12, -17.46, 1.4 + rngSnow() * 0.7, 0.14 + rngSnow() * 0.08, 0.46);
  }

  // --- 4. VINTAGE CAST-IRON STREET LAMPS ACROSS THE FULL STREET ---
  const lampXs = [-56, -48.5, -41, -33.5, -26, -18.5, -11, -3.6, 3.6, 11, 18.5, 26, 33.5, 41, 48.5, 56];
  const lampGroundPoolMat = trackMat(new T.MeshBasicMaterial({
    map: glow, color: 0xffcb78, transparent: true, opacity: 0.36,
    blending: T.AdditiveBlending, depthWrite: false,
  }));
  const lampPoolGeo = trackGeo(new T.PlaneGeometry(6.2, 6.2));
  for (const lx of lampXs) {
    const lz = -18.15;
    addMesh(root, unitCyl, ironMat, lx, 0.08, lz, 0.18, 0.24, 0.18);
    addMesh(root, unitCyl, ironMat, lx, 0.38, lz, 0.11, 0.42, 0.11);
    addMesh(root, unitCyl, ironMat, lx, 1.65, lz, 0.062, 2.35, 0.062);
    addMesh(root, unitCyl, ironMat, lx, 2.52, lz, 0.13, 0.07, 0.13);
    addMesh(root, unitBox, ironMat, lx, 2.40, lz, 0.46, 0.04, 0.04);
    addMesh(root, unitCyl, lanternGlassMat, lx, 2.84, lz, 0.19, 0.36, 0.19);
    for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
      addMesh(root, unitBox, ironMat, lx + Math.cos(a) * 0.20, 2.84, lz + Math.sin(a) * 0.20, 0.03, 0.40, 0.03);
    }
    addMesh(root, unitCone, ironMat, lx, 3.16, lz, 0.31, 0.24, 0.31);
    addMesh(root, unitCone, snowBrightMat, lx, 3.20, lz, 0.27, 0.14, 0.27);
    addMesh(root, unitSphere, ironMat, lx, 3.31, lz, 0.04, 0.06, 0.04);

    const hMat = trackMat(new T.SpriteMaterial({
      map: glow, color: 0xffcf80, transparent: true, opacity: 0.88,
      blending: T.AdditiveBlending, depthWrite: false,
    }));
    const sp = new T.Sprite(hMat);
    sp.position.set(lx, 2.86, lz);
    sp.scale.setScalar(2.75);
    root.add(sp);
    lanternHalos.push({ mat: hMat, base: 0.88 });

    const pool = new T.Mesh(lampPoolGeo, lampGroundPoolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(lx, -0.015, lz + 1.0);
    root.add(pool);
  }

  // --- 5. DETAILED 3D SNOWY EVERGREENS ---
  const pinePalette = [
    trackMat(new T.MeshLambertMaterial({ color: 0x1b3f29, emissive: 0x0d2118, emissiveIntensity: 0.48 }), 0.48),
    trackMat(new T.MeshLambertMaterial({ color: 0x224b33, emissive: 0x102820, emissiveIntensity: 0.48 }), 0.48),
    trackMat(new T.MeshLambertMaterial({ color: 0x264e44, emissive: 0x132b2a, emissiveIntensity: 0.48 }), 0.48),
    trackMat(new T.MeshLambertMaterial({ color: 0x2a482d, emissive: 0x142419, emissiveIntensity: 0.48 }), 0.48),
  ];

  function addPineTree(x, z, height, radius, seedVal, withLights = false) {
    const rng = seeded(seedVal);
    const tree = new T.Group();
    tree.position.set(x, -0.14, z);
    tree.rotation.y = rng() * Math.PI * 2;
    tree.rotation.z = (rng() - 0.5) * 0.045;

    const trunkH = height * 0.24;
    addMesh(tree, unitCyl, barkMat, 0, trunkH * 0.5, 0, radius * 0.12, trunkH, radius * 0.12);

    const tiers = 5 + Math.floor(height * 0.32);
    const mat = pinePalette[Math.floor(rng() * pinePalette.length)];
    for (let i = 0; i < tiers; i++) {
      const t = i / (tiers - 1);
      const y = trunkH * 0.85 + t * (height * 0.72);
      const r = radius * (1 - t * 0.72) * (0.94 + rng() * 0.12);
      const th = (height * 0.34) * (1 - t * 0.38);
      addMesh(tree, unitCone, mat, 0, y + th * 0.35, 0, r, th, r, 0, rng() * 0.8, 0);
      addMesh(tree, unitCone, snowBrightMat, 0, y + th * 0.44, 0, r * 0.90, th * 0.56, r * 0.90, 0, rng() * 0.8, 0);
      if (withLights && i < tiers - 1) {
        const bulbs = 4 + Math.floor((1 - t) * 3);
        for (let b = 0; b < bulbs; b++) {
          const ang = (b / bulbs) * Math.PI * 2 + i * 0.9;
          const lm = trackMat(new T.SpriteMaterial({
            map: glow, color: 0xffd27a, transparent: true, opacity: 0.76,
            blending: T.AdditiveBlending, depthWrite: false,
          }));
          const sp = new T.Sprite(lm);
          sp.position.set(Math.cos(ang) * r * 0.82, y + th * 0.04, Math.sin(ang) * r * 0.82);
          sp.scale.setScalar(0.26);
          tree.add(sp);
          twinkleLights.push({ mat: lm, phase: rng() * Math.PI * 2, speed: 1.5 + rng() * 1.4 });
        }
      }
    }
    root.add(tree);
  }

  // --- 6. BARE WINTER DECIDUOUS TREES ---
  function addBareTree(x, z, height, seedVal) {
    const rng = seeded(seedVal);
    const tree = new T.Group();
    tree.position.set(x, -0.14, z);
    const trunkH = height * 0.42;
    addMesh(tree, unitCyl, barkMat, 0, trunkH * 0.5, 0, 0.14, trunkH, 0.14, 0, 0, 0.02);
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2 + rng() * 0.5;
      const tilt = 0.42 + rng() * 0.35;
      const len = height * (0.36 + rng() * 0.18);
      const b = new T.Group();
      b.position.set(0, trunkH * (0.68 + rng() * 0.28), 0);
      b.rotation.set(Math.sin(ang) * tilt, 0, Math.cos(ang) * tilt);
      addMesh(b, unitCyl, barkMat, 0, len * 0.5, 0, 0.055, len, 0.055);
      addMesh(b, unitCyl, snowBrightMat, 0, len * 0.5, 0.028, 0.028, len * 0.82, 0.022);
      for (const s of [-1, 1]) {
        const tw = new T.Group();
        tw.position.set(0, len * (0.55 + rng() * 0.25), 0);
        tw.rotation.z = s * (0.45 + rng() * 0.35);
        addMesh(tw, unitCyl, barkMat, 0, len * 0.28, 0, 0.026, len * 0.55, 0.026);
        b.add(tw);
      }
      tree.add(b);
    }
    root.add(tree);
  }

  // --- 7. STORYBOOK HOUSES + VILLAGE CHURCH STEEPLE ---
  const chimneySmoke = [];
  const rooflineBulbs = [];

  function addHouse(cfg) {
    const {
      x, z, w, h, d, roofH, rotY = 0,
      wallColor, brick = false, gableFront = false,
      doorGreen = false, porch = true, dormer = false,
      chimneySide = 1, stringLights = false, litPattern = [],
    } = cfg;

    const house = new T.Group();
    house.position.set(x, -0.14, z);
    house.rotation.y = rotY;

    const c = new T.Color(wallColor);
    const wallMat = trackMat(new T.MeshLambertMaterial({
      map: brick ? tex.brickTex : tex.sidingTex,
      color: wallColor,
      emissive: c.clone().multiplyScalar(0.32),
      emissiveIntensity: 0.52,
    }), 0.52);

    addMesh(house, unitBox, stoneDarkMat, 0, 0.24, 0, w + 0.14, 0.48, d + 0.14);
    addMesh(house, unitBox, wallMat, 0, 0.48 + h / 2, 0, w, h, d);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        addMesh(house, unitBox, roofTrimMat, sx * (w / 2 - 0.02), 0.48 + h / 2, sz * (d / 2 - 0.02), 0.14, h, 0.14);
      }
    }

    const eaveY = 0.48 + h;
    const overhang = 0.42;

    if (gableFront) {
      addMesh(house, trackGeo(makeGablePrism(w, roofH, d)), wallMat, 0, eaveY, 0);
      const slopeLen = Math.hypot(w / 2 + overhang, roofH + 0.12);
      const slopeAng = Math.atan2(roofH, w / 2);
      for (const s of [-1, 1]) {
        const rx = s * (w / 4 + overhang * 0.34);
        const ry = eaveY + roofH / 2 + 0.04;
        addMesh(house, unitBox, roofSlateMat, rx, ry, 0, slopeLen, 0.14, d + overhang * 2, 0, 0, -s * slopeAng);
        addMesh(house, unitBox, snowBrightMat, rx, ry + 0.12, 0, slopeLen + 0.06, 0.16, d + overhang * 2 + 0.08, 0, 0, -s * slopeAng);
      }
      addMesh(house, unitBox, roofTrimMat, 0, eaveY + roofH * 0.40, d / 2 + 0.04, 0.86, 0.96, 0.08);
      addMesh(house, unitBox, warmWindowMat, 0, eaveY + roofH * 0.40, d / 2 + 0.08, 0.70, 0.80, 0.04);
      addMesh(house, unitBox, snowBrightMat, 0, eaveY + roofH * 0.40 - 0.50, d / 2 + 0.11, 0.96, 0.08, 0.14);
    } else {
      const gMesh = addMesh(house, trackGeo(makeGablePrism(d, roofH, w)), wallMat, 0, eaveY, 0);
      gMesh.rotation.y = Math.PI / 2;
      const slopeLen = Math.hypot(d / 2 + overhang, roofH + 0.12);
      const slopeAng = Math.atan2(roofH, d / 2);
      for (const s of [-1, 1]) {
        const rz = s * (d / 4 + overhang * 0.34);
        const ry = eaveY + roofH / 2 + 0.04;
        addMesh(house, unitBox, roofSlateMat, 0, ry, rz, w + overhang * 2, 0.14, slopeLen, s * slopeAng, 0, 0);
        addMesh(house, unitBox, snowBrightMat, 0, ry + 0.12, rz, w + overhang * 2 + 0.08, 0.16, slopeLen + 0.06, s * slopeAng, 0, 0);
      }
      if (dormer) {
        const dy = eaveY + roofH * 0.34;
        const dz = d * 0.25;
        addMesh(house, unitBox, wallMat, 0, dy, dz, 1.45, 1.15, 1.3);
        addMesh(house, trackGeo(makeGablePrism(1.62, 0.65, 1.55)), snowBrightMat, 0, dy + 0.57, dz + 0.05);
        addMesh(house, unitBox, roofTrimMat, 0, dy, dz + 0.67, 0.86, 0.88, 0.08);
        addMesh(house, unitBox, warmWindowMat, 0, dy, dz + 0.71, 0.70, 0.72, 0.04);
      }
      if (stringLights) {
        const count = Math.max(8, Math.floor(w * 2.2));
        for (let i = 0; i <= count; i++) {
          const t = i / count;
          const bx = -w / 2 - 0.15 + t * (w + 0.30);
          const sag = -0.06 * Math.abs(Math.sin(t * Math.PI * 3));
          const lm = trackMat(new T.SpriteMaterial({
            map: glow, color: 0xffcf78, transparent: true, opacity: 0.78,
            blending: T.AdditiveBlending, depthWrite: false,
          }));
          const sp = new T.Sprite(lm);
          sp.position.set(bx, eaveY - 0.04 + sag, d / 2 + overhang - 0.02);
          sp.scale.setScalar(0.24);
          house.add(sp);
          rooflineBulbs.push({ mat: lm, phase: i * 0.6 + x });
        }
      }
    }

    const chX = chimneySide * (w * 0.28);
    const chY = eaveY + roofH * 0.78;
    const brickChMat = trackMat(new T.MeshLambertMaterial({ map: tex.brickTex, color: 0x86423a, emissive: 0x2c1412, emissiveIntensity: 0.42 }), 0.42);
    addMesh(house, unitBox, brickChMat, chX, chY, -d * 0.12, 0.72, 1.55, 0.72);
    addMesh(house, unitBox, stoneDarkMat, chX, chY + 0.81, -d * 0.12, 0.88, 0.12, 0.88);
    addMesh(house, unitBox, snowBrightMat, chX, chY + 0.90, -d * 0.12, 0.80, 0.08, 0.80);

    // Chimney smoke puffs (kept lean for 100+ FPS)
    const worldCh = new T.Vector3(chX, chY + 0.98, -d * 0.12);
    worldCh.applyAxisAngle(new T.Vector3(0, 1, 0), rotY);
    worldCh.add(house.position);
    if (Math.abs(x) < 34) {
      for (let i = 0; i < 3; i++) {
        const sm = trackMat(new T.SpriteMaterial({
          map: glow, color: 0xc8d4e8, transparent: true, opacity: 0.16, depthWrite: false,
        }));
        const sp = new T.Sprite(sm);
        root.add(sp);
        chimneySmoke.push({ sp, mat: sm, origin: worldCh.clone(), offset: i / 3, phase: x * 0.7 + i });
      }
    }

    const doorZ = d / 2 + 0.04;
    const doorX = w > 5.8 ? -0.9 : 0;
    addMesh(house, unitBox, roofTrimMat, doorX, 1.52, doorZ, 1.18, 2.08, 0.10);
    addMesh(house, unitBox, doorGreen ? doorGreenMat : doorMat, doorX, 1.49, doorZ + 0.04, 0.98, 1.98, 0.06);
    addMesh(house, trackGeo(new T.TorusGeometry(0.20, 0.065, 8, 14)), wreathMat, doorX, 1.72, doorZ + 0.10);
    addMesh(house, unitSphere, berryMat, doorX, 1.53, doorZ + 0.15, 0.05, 0.05, 0.05);

    if (porch) {
      addMesh(house, unitBox, stoneDarkMat, doorX, 0.24, doorZ + 0.55, 1.85, 0.48, 1.15);
      addMesh(house, unitBox, snowBrightMat, doorX, 0.50, doorZ + 0.85, 1.75, 0.06, 0.50);
      addMesh(house, unitBox, roofTrimMat, doorX - 0.78, 1.48, doorZ + 0.95, 0.12, 2.04, 0.12);
      addMesh(house, unitBox, roofTrimMat, doorX + 0.78, 1.48, doorZ + 0.95, 0.12, 2.04, 0.12);
      addMesh(house, trackGeo(makeGablePrism(2.15, 0.55, 1.35)), snowBrightMat, doorX, 2.52, doorZ + 0.52);
      addMesh(house, unitSphere, porchGlowMat, doorX + 0.62, 1.95, doorZ + 0.18, 0.09, 0.11, 0.09);
      const plm = trackMat(new T.SpriteMaterial({
        map: glow, color: 0xffc66e, transparent: true, opacity: 0.68,
        blending: T.AdditiveBlending, depthWrite: false,
      }));
      const psp = new T.Sprite(plm);
      psp.position.set(doorX + 0.62, 1.95, doorZ + 0.22);
      psp.scale.setScalar(1.0);
      house.add(psp);
      lanternHalos.push({ mat: plm, base: 0.68 });
    }

    const walkLen = Math.max(0.8, (-z) - 19.6 - d / 2);
    if (walkLen > 0.4) {
      addMesh(house, unitBox, flagstoneMat, doorX, 0.015, d / 2 + walkLen / 2, 1.12, 0.03, walkLen);
    }

    const winCols = w > 6.2 ? [-w * 0.34, 0.35, w * 0.34] : [-w * 0.30, w * 0.30];
    const floors = h > 4.2 ? [1.62, 3.68] : [1.62];
    let wi = 0;
    for (const fy of floors) {
      for (const wx of winCols) {
        if (fy < 2.5 && Math.abs(wx - doorX) < 1.1) continue;
        const lit = litPattern.length ? litPattern[wi % litPattern.length] : true;
        wi++;
        addMesh(house, unitBox, roofTrimMat, wx, fy, doorZ, 1.06, 1.32, 0.09);
        addMesh(house, unitBox, lit ? warmWindowMat : dimWindowMat, wx, fy, doorZ + 0.04, 0.88, 1.12, 0.04);
        for (const s of [-1, 1]) {
          addMesh(house, unitBox, doorGreen ? doorMat : doorGreenMat, wx + s * 0.66, fy, doorZ + 0.02, 0.24, 1.24, 0.05);
        }
        addMesh(house, unitBox, snowBrightMat, wx, fy - 0.69, doorZ + 0.08, 1.16, 0.09, 0.18);
        // Festive mini green wreath & red bow hung in ground-floor lit windows!
        if (fy < 2.5 && lit) {
          addMesh(house, trackGeo(new T.TorusGeometry(0.16, 0.048, 7, 12)), wreathMat, wx, fy + 0.06, doorZ + 0.085);
          addMesh(house, unitSphere, berryMat, wx, fy - 0.09, doorZ + 0.115, 0.036, 0.036, 0.036);
        }
      }
    }
    // Side windows & porch garlands so houses look richly detailed when looking sideways down the street!
    for (const sx of [-1, 1]) {
      addMesh(house, unitBox, roofTrimMat, sx * (w / 2 + 0.03), 1.65, 0, 0.08, 1.24, 1.00);
      addMesh(house, unitBox, warmWindowMat, sx * (w / 2 + 0.055), 1.65, 0, 0.04, 1.06, 0.84);
      addMesh(house, unitBox, snowBrightMat, sx * (w / 2 + 0.08), 0.99, 0, 0.16, 0.08, 1.08);
    }
    // Porch evergreen garland draped across the front portico posts
    if (porch) {
      for (const side of [-1, 1]) {
        const px = doorX + side * 0.78;
        for (let gy = 1.05; gy <= 2.30; gy += 0.28) {
          addMesh(house, unitSphere, wreathMat, px, gy, doorZ + 0.98, 0.08, 0.08, 0.08);
        }
      }
      // Subtle translucent roof icicles along front cottage eave!
      const icMat = trackMat(new T.MeshBasicMaterial({ color: 0xd8ebff, transparent: true, opacity: 0.62 }));
      for (let ix = -w / 2; ix <= w / 2; ix += 0.58) {
        const ih = 0.18 + Math.abs(Math.sin(ix * 2.9 + x)) * 0.18;
        addMesh(house, unitCone, icMat, ix, eaveY - 0.12 - ih / 2, d / 2 + overhang - 0.04, 0.028, ih, 0.028, Math.PI, 0, 0);
      }
    }

    root.add(house);
  }

  // Charming village church steeple in the second row off to the left-center horizon
  function addChurch(x, z) {
    const ch = new T.Group();
    ch.position.set(x, -0.14, z);
    const bodyMat = trackMat(new T.MeshLambertMaterial({ color: 0xdad0be, emissive: 0x3b3d4a, emissiveIntensity: 0.50 }), 0.50);
    addMesh(ch, unitBox, bodyMat, 0, 2.7, 0, 5.2, 5.4, 7.6);
    addMesh(ch, trackGeo(makeGablePrism(5.6, 2.4, 7.9)), snowBrightMat, 0, 5.4, 0);
    // Tall bell tower & snow-trimmed spire
    addMesh(ch, unitBox, bodyMat, 0, 6.2, 2.4, 2.4, 5.0, 2.4);
    addMesh(ch, unitCone, roofSlateMat, 0, 11.4, 2.4, 1.48, 5.6, 1.48);
    addMesh(ch, unitCone, snowBrightMat, 0, 10.6, 2.4, 1.38, 2.8, 1.38);
    // Warm arched stained glass windows
    for (const wx of [-1.45, 0, 1.45]) {
      addMesh(ch, unitBox, warmWindowMat, wx, 2.8, 3.83, 0.72, 1.9, 0.05);
    }
    addMesh(ch, unitBox, warmWindowMat, 0, 6.8, 3.63, 0.66, 1.3, 0.05);
    root.add(ch);
  }
  addChurch(-21.2, -33.2);

  // Full front row of varied storybook houses spanning x = -60 to +60 (zero empty ends!)
  const houses = [
    // Far left extension
    { x: -58.5, z: -24.4, w: 6.4, h: 4.7, d: 5.2, roofH: 2.3, wallColor: 0x8d574c, brick: true,  gableFront: false, doorGreen: true,  dormer: false, chimneySide: -1, stringLights: false, litPattern: [1, 1, 0, 1] },
    { x: -50.6, z: -23.9, w: 5.8, h: 3.4, d: 5.0, roofH: 2.2, wallColor: 0xcab89d, brick: false, gableFront: true,  doorGreen: false, porch: true,   chimneySide: 1,  stringLights: false, litPattern: [1, 1] },
    { x: -42.6, z: -24.6, w: 6.4, h: 4.9, d: 5.2, roofH: 2.4, wallColor: 0x627c8f, brick: false, gableFront: false, doorGreen: true,  dormer: true,  chimneySide: -1, stringLights: false, litPattern: [1, 0, 1, 1] },
    { x: -34.2, z: -23.8, w: 5.8, h: 3.5, d: 5.0, roofH: 2.2, wallColor: 0x6a806b, brick: false, gableFront: true,  doorGreen: false, porch: true,   chimneySide: 1,  stringLights: true,  litPattern: [1, 1] },
    // Left-of-center & focal trio
    { x: -25.4, z: -24.5, w: 6.4, h: 4.9, d: 5.4, roofH: 2.3, wallColor: 0x9b5548, brick: true,  gableFront: false, doorGreen: true,  dormer: true,  chimneySide: -1, stringLights: true,  litPattern: [1, 1, 0, 1] },
    { x: -17.0, z: -23.8, w: 5.6, h: 3.4, d: 5.0, roofH: 2.2, wallColor: 0xdfcfb9, brick: false, gableFront: true,  doorGreen: false, porch: true,   chimneySide: 1,  stringLights: true,  litPattern: [1, 1, 1] },
    { x: -9.8,  z: -24.4, w: 6.2, h: 4.7, d: 5.2, roofH: 2.4, wallColor: 0x7088a1, brick: false, gableFront: false, doorGreen: false, dormer: true,  chimneySide: -1, stringLights: true,  litPattern: [1, 1, 1, 0, 1] },
    { x: -2.6,  z: -23.6, w: 5.4, h: 3.3, d: 5.0, roofH: 2.3, wallColor: 0xa65345, brick: true,  gableFront: true,  doorGreen: true,  porch: true,   chimneySide: 1,  stringLights: true,  litPattern: [1, 1] },
    { x: 4.6,   z: -24.8, w: 6.5, h: 4.8, d: 5.3, roofH: 2.4, wallColor: 0xd0ba98, brick: false, gableFront: false, doorGreen: true,  dormer: true,  chimneySide: 1,  stringLights: true,  litPattern: [1, 0, 1, 1, 1] },
    // Right extension
    { x: 12.6,  z: -23.9, w: 5.8, h: 3.4, d: 5.0, roofH: 2.2, wallColor: 0x5d7a69, brick: false, gableFront: true,  doorGreen: false, porch: true,   chimneySide: -1, stringLights: true,  litPattern: [1, 1] },
    { x: 20.6,  z: -24.5, w: 6.6, h: 4.9, d: 5.4, roofH: 2.5, wallColor: 0x977057, brick: true,  gableFront: false, doorGreen: true,  dormer: true,  chimneySide: 1,  stringLights: true,  litPattern: [1, 1, 1, 1] },
    { x: 28.8,  z: -23.8, w: 5.8, h: 3.5, d: 5.0, roofH: 2.2, wallColor: 0xd6c6ad, brick: false, gableFront: true,  doorGreen: false, porch: true,   chimneySide: -1, stringLights: false, litPattern: [1, 1] },
    { x: 37.0,  z: -24.6, w: 6.4, h: 4.8, d: 5.2, roofH: 2.4, wallColor: 0x677e96, brick: false, gableFront: false, doorGreen: true,  dormer: true,  chimneySide: 1,  stringLights: false, litPattern: [1, 0, 1, 1] },
    { x: 45.4,  z: -23.9, w: 5.8, h: 3.4, d: 5.0, roofH: 2.2, wallColor: 0x955246, brick: true,  gableFront: true,  doorGreen: false, porch: true,   chimneySide: -1, stringLights: false, litPattern: [1, 1] },
    { x: 53.6,  z: -24.5, w: 6.4, h: 4.7, d: 5.2, roofH: 2.3, wallColor: 0x6b8473, brick: false, gableFront: false, doorGreen: true,  dormer: false, chimneySide: 1,  stringLights: false, litPattern: [1, 1, 0, 1] },
    // Second depth row peeking behind gaps for deep village skyline
    { x: -46.5, z: -32.2, w: 5.4, h: 4.4, d: 4.8, roofH: 2.1, wallColor: 0x7c7069, brick: false, gableFront: false, porch: false, chimneySide: 1,  litPattern: [1, 1] },
    { x: -38.4, z: -31.8, w: 5.2, h: 4.2, d: 4.8, roofH: 2.2, wallColor: 0x9a6d5d, brick: true,  gableFront: true,  porch: false, chimneySide: -1, litPattern: [0, 1] },
    { x: -29.8, z: -32.4, w: 5.5, h: 4.5, d: 4.8, roofH: 2.2, wallColor: 0x6a7c90, brick: false, gableFront: false, porch: false, chimneySide: 1,  litPattern: [1, 1] },
    { x: -13.4, z: -31.8, w: 5.2, h: 4.2, d: 4.8, roofH: 2.1, wallColor: 0x84766e, brick: false, gableFront: false, porch: false, chimneySide: 1,  litPattern: [1, 0, 1] },
    { x: 0.9,   z: -32.2, w: 5.0, h: 4.0, d: 4.8, roofH: 2.2, wallColor: 0x687b90, brick: false, gableFront: true,  porch: false, chimneySide: -1, litPattern: [1, 1] },
    { x: 8.8,   z: -32.6, w: 5.4, h: 4.3, d: 4.8, roofH: 2.1, wallColor: 0x8b6e5e, brick: false, gableFront: false, porch: false, chimneySide: 1,  litPattern: [1, 1] },
    { x: 16.5,  z: -32.0, w: 5.4, h: 4.3, d: 4.8, roofH: 2.1, wallColor: 0xa28168, brick: true,  gableFront: false, porch: false, chimneySide: 1,  litPattern: [0, 1, 1] },
    { x: 32.8,  z: -32.2, w: 5.2, h: 4.2, d: 4.8, roofH: 2.2, wallColor: 0x687d8f, brick: false, gableFront: true,  porch: false, chimneySide: -1, litPattern: [1, 1] },
    { x: 41.2,  z: -32.0, w: 5.4, h: 4.4, d: 4.8, roofH: 2.1, wallColor: 0x8e6b58, brick: true,  gableFront: false, porch: false, chimneySide: 1,  litPattern: [1, 0, 1] },
  ];
  for (const h of houses) addHouse(h);

  // --- 8. FULL TREES ACROSS FOREGROUND, YARDS, SIDE FLANKS & BACKGROUND ---
  // (Garden pine at 1.25, -10.8 removed to open panoramic street & fireworks view)
  // Extra evergreens along near sidewalk flanking both far left & far right edges
  for (const [tx, tz, h, r, sv, lit] of [
    [-9.2,  -10.6, 4.9, 1.4, 101, true],
    [-16.4, -10.8, 5.4, 1.5, 102, false],
    [-23.8, -10.5, 4.8, 1.4, 103, true],
    [-31.2, -10.7, 5.2, 1.5, 104, false],
    [-39.5, -10.6, 5.6, 1.6, 105, false],
    [-47.0, -10.8, 5.0, 1.4, 106, false],
    [8.2,   -10.6, 4.8, 1.4, 111, true],
    [15.4,  -10.8, 5.3, 1.5, 112, false],
    [22.8,  -10.5, 4.9, 1.4, 113, true],
    [30.5,  -10.7, 5.4, 1.5, 114, false],
    [38.8,  -10.6, 5.1, 1.4, 115, false],
    [46.5,  -10.8, 5.5, 1.6, 116, false],
  ]) addPineTree(tx, tz, h, r, sv, lit);

  // Snowy evergreen shrubs along stone garden wall (left & right panorama)
  for (let bx = -22; bx <= 22; bx += 2.6) {
    if (bx > -2.1 && bx < 1.3) continue; // keep gate clear
    const s = 0.42 + (Math.abs(Math.sin(bx * 1.7)) * 0.16);
    addMesh(root, unitSphere, pinePalette[0], bx, 0.14, -9.15, s * 1.2, s * 0.82, s);
    addMesh(root, unitSphere, snowBrightMat, bx, 0.29, -9.15, s * 0.96, s * 0.36, s * 0.86);
  }

  // Side yard pines in front gaps between houses across the entire street
  for (const [tx, tz, h, r, sv, lit] of [
    [-54.4, -21.2, 5.2, 1.45, 201, false],
    [-46.6, -21.0, 5.4, 1.48, 202, false],
    [-38.4, -21.2, 5.0, 1.40, 203, false],
    [-29.8, -21.1, 5.5, 1.50, 204, true],
    [-21.2, -21.2, 5.4, 1.48, 205, false],
    [-13.4, -21.2, 5.2, 1.45, 206, true],
    [-6.2,  -21.0, 5.4, 1.48, 207, true],
    [0.95,  -21.2, 4.8, 1.32, 208, false],
    [8.6,   -21.1, 5.8, 1.62, 209, true],
    [16.8,  -21.3, 5.0, 1.40, 210, false],
    [24.8,  -21.1, 5.3, 1.46, 211, true],
    [33.0,  -21.2, 5.1, 1.42, 212, false],
    [41.2,  -21.1, 5.5, 1.52, 213, false],
    [49.5,  -21.2, 5.2, 1.45, 214, false],
  ]) addPineTree(tx, tz, h, r, sv, lit);

  // Bare deciduous winter trees for authentic silhouette variety
  for (const [tx, tz, h, sv] of [
    [-5.8,  -10.7, 5.3, 31],
    [-13.2, -10.8, 5.6, 32],
    [-27.5, -10.6, 5.8, 33],
    [-12.6, -26.5, 6.2, 34],
    // [4.8, -10.7] removed to keep bench view clear across the snowy village & sky
    [11.8,  -10.8, 5.5, 36],
    [7.8,   -27.2, 5.8, 37],
    [26.8,  -10.7, 5.6, 38],
  ]) addBareTree(tx, tz, h, sv);

  // Dense layered forest treeline across the ENTIRE horizon (-74 to +74)
  const rngForest = seeded(606);
  for (let x = -74; x <= 74; x += 2.8) {
    const z = -29.2 - rngForest() * 10.5;
    const h = 4.6 + rngForest() * 4.2;
    const r = 1.25 + rngForest() * 0.72;
    addPineTree(x + (rngForest() - 0.5) * 1.1, z, h, r, Math.floor(rngForest() * 9999), false);
  }
  // Additional side-flank pines closer to x = ±40..66 near the house line (z = -6..-10)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      addPineTree(side * (6.5 + i * 7.8), -7.2 - (i % 2) * 1.1, 4.4 + (i % 3) * 0.7, 1.3, 500 + i + (side > 0 ? 50 : 0), false);
    }
  }

  // --- 8B. RICH EUROPEAN CHRISTMAS STREET & NEIGHBORING HOUSE DETAILS ---

  // 2. Classic red village postbox & snowy cast-iron street bench on the far sidewalk
  const pbMat = trackMat(new T.MeshLambertMaterial({ color: 0x9b1f20, emissive: 0x35090a, emissiveIntensity: 0.40 }), 0.40);
  addMesh(root, unitCyl, pbMat, -6.2, 0.55, -18.55, 0.24, 1.10, 0.24);
  addMesh(root, unitSphere, pbMat, -6.2, 1.10, -18.55, 0.25, 0.16, 0.25);
  addMesh(root, unitSphere, snowBrightMat, -6.2, 1.24, -18.55, 0.23, 0.08, 0.23);

  // Cast-iron street bench facing the road
  addMesh(root, unitBox, barkMat, 6.2, 0.42, -18.65, 1.55, 0.06, 0.44);
  addMesh(root, unitBox, snowBrightMat, 6.2, 0.47, -18.65, 1.48, 0.04, 0.30);
  addMesh(root, unitBox, barkMat, 6.2, 0.74, -18.84, 1.55, 0.36, 0.05);
  for (const bx of [5.55, 6.85]) addMesh(root, unitBox, ironMat, bx, 0.24, -18.65, 0.06, 0.48, 0.40);

  // 3. Low snow-capped yard fences & glowing holiday yard decor across the street
  const fenceWhite = trackMat(new T.MeshLambertMaterial({ color: 0xd9d2c4, emissive: 0x3b3a36, emissiveIntensity: 0.42 }), 0.42);
  for (const fx of [-13.4, -6.2, 0.9, 8.6]) {
    addMesh(root, unitBox, fenceWhite, fx, 0.32, -20.2, 2.2, 0.08, 0.06);
    addMesh(root, unitBox, fenceWhite, fx, 0.12, -20.2, 2.2, 0.08, 0.06);
    for (let px = -1.0; px <= 1.0; px += 0.34) {
      addMesh(root, unitBox, fenceWhite, fx + px, 0.26, -20.2, 0.08, 0.62, 0.05);
      addMesh(root, unitSphere, snowBrightMat, fx + px, 0.59, -20.2, 0.055, 0.035, 0.04);
    }
  }

  // Candy-cane glowing walkway stakes flanking the focal red brick cottage (-2.6)
  for (let i = 0; i < 3; i++) {
    const cz = -20.1 - i * 0.52;
    for (const cx of [-3.32, -1.88]) {
      addMesh(root, unitCyl, i % 2 ? berryMat : roofTrimMat, cx, 0.24, cz, 0.035, 0.52, 0.035);
      const cm = trackMat(new T.SpriteMaterial({ map: glow, color: 0xffd284, transparent: true, opacity: 0.72, blending: T.AdditiveBlending, depthWrite: false }));
      const csp = new T.Sprite(cm); csp.position.set(cx, 0.52, cz); csp.scale.setScalar(0.32); root.add(csp);
      twinkleLights.push({ mat: cm, phase: i + cx, speed: 2.0 });
    }
  }

  // Cute glowing yard snowman outside the cream cottage (-16.8) and golden glowing reindeer yard figure (2.8, -20.8)
  const nsmX = -14.2, nsmZ = -20.5;
  addMesh(root, unitSphere, snowBrightMat, nsmX, 0.22, nsmZ, 0.36, 0.32, 0.36);
  addMesh(root, unitSphere, snowBrightMat, nsmX, 0.64, nsmZ, 0.26, 0.24, 0.26);
  addMesh(root, unitSphere, snowBrightMat, nsmX, 0.96, nsmZ, 0.18, 0.18, 0.18);
  addMesh(root, unitCyl, berryMat, nsmX, 0.82, nsmZ, 0.21, 0.07, 0.21);

  const goldWire = trackMat(new T.MeshBasicMaterial({ color: 0xffdf91 }));
  const rX = 2.6, rZ = -20.6;
  addMesh(root, unitBox, goldWire, rX, 0.52, rZ, 0.52, 0.22, 0.22); // body
  addMesh(root, unitBox, goldWire, rX + 0.24, 0.78, rZ, 0.14, 0.34, 0.14); // neck
  addMesh(root, unitBox, goldWire, rX + 0.30, 0.98, rZ, 0.22, 0.14, 0.14); // head
  for (const [lx, lz] of [[-0.2, -0.08], [-0.2, 0.08], [0.2, -0.08], [0.2, 0.08]]) {
    addMesh(root, unitCyl, goldWire, rX + lx, 0.22, rZ + lz, 0.025, 0.44, 0.025);
  }
  const rHalo = trackMat(new T.SpriteMaterial({ map: glow, color: 0xffd27c, transparent: true, opacity: 0.48, blending: T.AdditiveBlending, depthWrite: false }));
  const rSp = new T.Sprite(rHalo); rSp.position.set(rX + 0.05, 0.62, rZ); rSp.scale.setScalar(1.8); root.add(rSp);
  lanternHalos.push({ mat: rHalo, base: 0.48 });

  // Warm window light spill pools across the snowy front yards of focal cottages!
  const spillMat = trackMat(new T.MeshBasicMaterial({ map: glow, color: 0xffc66e, transparent: true, opacity: 0.22, blending: T.AdditiveBlending, depthWrite: false }));
  for (const sx of [-17.0, -9.8, -2.6, 4.6, 12.6]) {
    const sp = new T.Mesh(trackGeo(new T.PlaneGeometry(5.8, 3.6)), spillMat);
    sp.rotation.x = -Math.PI / 2; sp.position.set(sx, -0.08, -20.5); root.add(sp);
  }

  // --- 9. REALISTIC CRYSTALLINE SNOWFALL SPANNING LAWN, STREET & HOUSES (-48 to +48) ---
  const flakeTex = makeCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    // Soft frosty center glow
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 56);
    g.addColorStop(0.0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.28, 'rgba(225,238,255,0.55)');
    g.addColorStop(0.75, 'rgba(200,220,255,0.12)');
    g.addColorStop(1.0, 'rgba(200,220,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill();
    // 6-pointed crystalline dendritic snowflake arms with feathery V-barbs
    ctx.strokeStyle = 'rgba(248,252,255,0.96)';
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -48); ctx.stroke();
      for (const [y, len, lw] of [[-18, 12, 3.0], [-30, 15, 2.8], [-40, 9, 2.2]]) {
        ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(-len, y - len * 0.65); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(len, y - len * 0.65); ctx.stroke();
      }
      ctx.restore();
    }
  });
  textures.push(flakeTex);

  const deepFlakeCount = 950;
  const deepPos = new Float32Array(deepFlakeCount * 3);
  const deepMeta = new Float32Array(deepFlakeCount * 3); // [size, speed, phase]
  const rngFlake = seeded(909);
  for (let i = 0; i < deepFlakeCount; i++) {
    deepPos[i * 3 + 0] = (rngFlake() - 0.5) * 92;
    deepPos[i * 3 + 1] = rngFlake() * 14;
    deepPos[i * 3 + 2] = -5.6 - rngFlake() * 28;
    deepMeta[i * 3 + 0] = 0.72 + rngFlake() * 1.15;
    deepMeta[i * 3 + 1] = 0.42 + rngFlake() * 0.58;
    deepMeta[i * 3 + 2] = rngFlake() * 6.283;
  }
  const deepSnowGeo = trackGeo(new T.BufferGeometry());
  deepSnowGeo.setAttribute('position', new T.BufferAttribute(deepPos, 3));
  deepSnowGeo.setAttribute('aMeta', new T.BufferAttribute(deepMeta, 3));
  const deepSnowMat = trackMat(new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, outside: { value: 1 }, uTex: { value: flakeTex } },
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute vec3 aMeta; uniform float time; varying float vRot; varying float vAlpha; void main(){
      vec3 p = position;
      float spd = aMeta.y, ph = aMeta.z;
      p.y = mod(p.y - time * spd, 14.0);
      p.x += sin(time * 0.48 + ph + p.y * 0.45) * 0.45 + time * 0.06;
      p.x = mod(p.x + 46.0, 92.0) - 46.0;
      p.z += cos(time * 0.36 + ph) * 0.22;
      vRot = time * (0.45 + spd * 0.7) + ph;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float dist = max(1.0, -mv.z);
      vAlpha = smoothstep(0.8, 2.2, dist) * (1.0 - smoothstep(24.0, 34.0, dist));
      gl_PointSize = clamp(aMeta.x * 74.0 / dist, 2.2, 13.5);
    }`,
    fragmentShader: `uniform sampler2D uTex; uniform float outside; varying float vRot; varying float vAlpha; void main(){
      vec2 uv = gl_PointCoord - 0.5;
      float c = cos(vRot), s = sin(vRot);
      uv = mat2(c, -s, s, c) * uv + 0.5;
      vec4 tex = texture2D(uTex, uv);
      if (tex.a < 0.04) discard;
      float a = tex.a * vAlpha * (0.58 + 0.40 * outside);
      gl_FragColor = vec4(tex.rgb * vec3(0.92, 0.96, 1.0), a);
    }`,
  }));
  root.add(new T.Points(deepSnowGeo, deepSnowMat));

  return {
    update(time, outside) {
      // Keep the moonlit village clearly readable even when indoor lights are switched OFF
      const outdoorScale = 0.68 + 0.32 * Math.min(1, outside);
      skyUniforms.uTime.value = time;
      skyUniforms.uOutside.value = outdoorScale;
      deepSnowMat.uniforms.time.value = time;
      deepSnowMat.uniforms.outside.value = outdoorScale;
      lampGroundPoolMat.opacity = 0.38 * outdoorScale;
      for (const m of moonlitMats) {
        m.mat.emissiveIntensity = m.base * (0.85 + 0.35 * outside);
      }
      for (const h of lanternHalos) {
        h.mat.opacity = h.base * outdoorScale * (0.96 + 0.04 * Math.sin(time * 2.7 + h.base * 10));
      }
      for (const b of twinkleLights) {
        b.mat.opacity = outdoorScale * (0.58 + 0.32 * Math.sin(time * b.speed + b.phase));
      }
      for (const b of rooflineBulbs) {
        b.mat.opacity = outdoorScale * (0.72 + 0.16 * Math.sin(time * 1.9 + b.phase));
      }
      for (const c of chimneySmoke) {
        const t = (time * 0.14 + c.offset) % 1;
        c.sp.position.set(
          c.origin.x + t * 0.95 + 0.16 * Math.sin(time * 0.8 + c.phase),
          c.origin.y + t * 2.7,
          c.origin.z - t * 0.25 + 0.10 * Math.cos(time * 0.6 + c.phase),
        );
        c.sp.scale.setScalar(0.55 + t * 1.95);
        c.mat.opacity = Math.sin(t * Math.PI) * 0.18 * outdoorScale;
      }
    },
    dispose() {
      group.remove(root);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
