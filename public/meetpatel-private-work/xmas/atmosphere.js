import * as T from './vendor/three.module.min.js';
import { installOutdoor } from './outdoor.js';
import { installInterior } from './interior.js';
import { installArchitecture } from './architecture.js';

// Coordinates follow livingroom.py: positive z points toward the window.
export function furnish(parts) {
  const wood = [.33, .17, .085], oak = [.49, .29, .15], brass = [.64, .42, .16], linen = [.82, .69, .49];
  const forest = [.14, .24, .17], rose = [.48, .16, .12];
  const box = (lo, hi, color, tag = '') => parts.push(['box', lo, hi, color, tag, 'extension']);
  const ell = (pos, r, color, tag = '') => parts.push(['ell', pos, r, color, tag, 'extension']);
  const cyl = (pos, r, half, color) => parts.push(['cyl', [1, pos], [r, half], color, '', 'extension']);
  // A settee faces the fireplace, with separate seat cushions, piping and feet.
  box([5.03, .21, -1.86], [5.89, .45, .22], forest, 'velvet');
  box([5.69, .38, -1.85], [5.89, 1.02, .22], forest, 'velvet');
  for (const z of [-1.32, -.35]) {
    ell([5.41, .48, z], [.41, .10, .49], forest, 'velvet');
    ell([5.68, .75, z], [.13, .29, .47], forest, 'velvet');
  }
  for (const z of [-1.86, .22]) {
    ell([5.44, .60, z], [.45, .15, .115], forest, 'velvet');
    for (const x of [5.10, 5.78]) cyl([x, .12, z], .053, .12, wood);
  }
  for (const [z, color] of [[-1.52, rose], [-.12, linen]]) ell([5.50, .70, z], [.12, .225, .215], color, 'knit');
  box([3.43, .003, -2.16], [5.0, .017, .57], rose, 'runner');
  // Low oak tea table with turned feet, stacked hardbacks and a ceramic bowl.
  box([3.86, .48, -1.43], [4.64, .54, -.30], oak, 'lowtable');
  for (const x of [3.94, 4.56]) for (const z of [-1.34, -.4]) cyl([x, .245, z], .038, .245, wood);
  for (let i = 0; i < 3; i++)box([4.03, .54 + i * .038, -1.22], [4.31, .577 + i * .038, -.86], [forest, linen, rose][i]);
  ell([4.32, .59, -.61], [.13, .06, .13], brass);
  // A floor lamp and fabric shade anchor the reading corner.
  cyl([5.48, .05, .88], .22, .05, wood); cyl([5.48, .81, .88], .027, .72, brass);
  parts.push(['cone', [5.48, 2.04, .88], [.32, .50], linen, 'shade', 'extension']);
  // Entry door with recessed panels and a brass knob.
  box([.59, 0, -2.98], [1.69, 2.34, -2.90], wood);
  box([.66, .02, -2.90], [1.62, 2.27, -2.87], forest);
  for (const x of [.72, 1.18]) for (const y of [.20, 1.08]) box([x, y, -2.87], [x + .36, y + .75, -2.85], [.105, .18, .13]);
  ell([1.50, 1.04, -2.81], [.045, .045, .045], brass);
  // Console and a framed winter landscape along the entry wall.
  box([2.16, .82, -2.88], [3.90, .90, -2.43], oak, 'console');
  for (const x of [2.22, 3.82]) for (const z of [-2.79, -2.50]) cyl([x, .42, z], .04, .42, wood);
  box([2.43, 1.22, -2.97], [3.61, 2.08, -2.90], brass);
  box([2.46, 1.25, -2.90], [3.58, 2.05, -2.88], linen);
  box([2.50, 1.29, -2.88], [3.54, 2.01, -2.86], [.26, .34, .40], 'landscape');
  for (let i = 0; i < 5; i++)box([2.27 + i * .059, .90, -2.80], [2.32 + i * .059, 1.12 + .035 * Math.sin(i), -2.59], [forest, rose, linen][i % 3]);
  ell([3.48, 1.01, -2.65], [.115, .13, .10], [.20, .32, .30]);
  for (let i = 0; i < 6; i++)parts.push(['cone', [3.48 + .055 * Math.sin(i * 4), 1.30 + .09 * Math.sin(i), -2.65 + .04 * Math.cos(i)], [.055, .18], forest, 'fir', 'extension']);
  return holidayTrim(parts);
}

export function makeGlow() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const ctx = c.getContext('2d'), g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [at, a] of [[0, 1], [.10, .85], [.25, .36], [.55, .09], [1, 0]]) g.addColorStop(at, 'rgba(255,255,255,' + a + ')');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c);
}

// Gilded wall lettering and its evergreen border share the light switch.
function letteredGreeting(group) {
  const canvas = document.createElement('canvas');
  canvas.width = 1536; canvas.height = 640;
  const c = canvas.getContext('2d');
  const texture = new T.CanvasTexture(canvas);

  function draw(name = 'Krushali') {
    c.clearRect(0, 0, canvas.width, canvas.height);
    const gold = c.createLinearGradient(0, 140, 0, 490);
    [[0, '#deb06c'], [.36, '#ffedbd'], [.6, '#dba556'], [.84, '#fff1c4'], [1, '#bf8544']].forEach(([at, color]) => gold.addColorStop(at, color));
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    function lettering(line, size, y) {
      c.font = size + 'px "Edwardian Script ITC", "Great Vibes", "Gabriola", Georgia, serif';
      c.lineWidth = 3.8; c.strokeStyle = '#d3a264'; c.strokeText(line, 768, y, 1260);
      c.fillStyle = gold; c.fillText(line, 768, y, 1260);
    }
    lettering('Merry Christmas', 197, 280);
    lettering(name, 266, 471);
    // Engraved scrolls, paired holly sprigs and a North Star.
    c.strokeStyle = '#d2a961'; c.lineWidth = 2.8;
    for (const side of [-1, 1]) {
      c.save(); c.translate(768, 512); c.scale(side, 1);
      c.beginPath(); c.moveTo(18, 0); c.bezierCurveTo(100, -30, 234, 29, 333, -8);
      c.bezierCurveTo(378, -29, 347, -44, 329, -29); c.stroke();
      c.restore();
      c.save(); c.translate(768 + side * 575, 285); c.scale(side, 1);
      c.strokeStyle = '#a88447'; c.beginPath(); c.moveTo(-18, 80); c.quadraticCurveTo(37, 15, 39, -85); c.stroke();
      for (let i = 0; i < 7; i++) {
        const y = 49 - i * 18, x = 12 + i * 3, d = i % 2 ? 1 : -1;
        c.fillStyle = i % 2 ? '#63825b' : '#446947'; c.beginPath(); c.moveTo(x, y);
        c.quadraticCurveTo(x + d * 28, y - 4, x + d * 37, y - 28); c.quadraticCurveTo(x + d * 11, y - 27, x, y); c.fill();
      }
      for (const [x, y] of [[12, 34], [25, 31], [19, 21], [30, -41], [39, -46]]) {
        c.fillStyle = '#b9443f'; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }
    function star(x, y, r) {
      c.fillStyle = gold; c.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rad = i % 2 ? r * .20 : r; c.lineTo(x + Math.sin(a) * rad, y + Math.cos(a) * rad); }
      c.closePath(); c.fill();
    }
    star(768, 95, 30); star(768, 513, 12); star(702, 98, 7); star(834, 98, 7);
    texture.needsUpdate = true;
  }

  draw(window.__xmasVisitorName || 'Krushali');
  window.__xmasUpdateWallName = draw;
  if (document.fonts) {
    document.fonts.load('200px "Great Vibes"').then(() => draw(window.__xmasVisitorName || 'Krushali')).catch(() => {});
    document.fonts.ready.then(() => draw(window.__xmasVisitorName || 'Krushali')).catch(() => {});
  }
  const material = new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ink: { value: texture }, reveal: { value: 1 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D ink;uniform float reveal;varying vec2 v;
    void main(){vec4 p=texture2D(ink,v);if(p.a<.015)discard;
      float edge=reveal*1.38-.19;float warm=1.-smoothstep(edge-.12,edge+.08,v.x);
      float glint=exp(-abs(v.x-edge)*32.)*sin(reveal*3.14159);
      gl_FragColor=vec4(p.rgb*(.19+.73*warm)+vec3(.40,.23,.065)*glint,p.a);}`});
  const geo = new T.PlaneGeometry(3.96, 1.65); geo.userData.local = true;
  const panel = new T.Mesh(geo, material); panel.rotation.y = Math.PI / 2; panel.position.set(.032, 1.86, .52);
  group.add(panel); return { material, texture };
}

// Pine swags on the greeting wall, over the entrance and above the settee.
function holidayTrim(parts) {
  const sprig = (p, r, color, tag) => parts.push(['ell', p, r, color, tag, 'holiday']);
  const swags = [
    { point: (t, h) => [.083, h, -2.68 + 4.26 * t], height: 2.79, dips: 2 },
    { point: (t, h) => [.49 + 1.30 * t, h, -2.79], height: 2.46, dips: 1 },
    { point: (t, h) => [5.91, h, -2.30 + 3.42 * t], height: 2.57, dips: 2 },
  ];
  const bulbs = [];
  for (const [index, swag] of swags.entries()) {
    const count = index === 1 ? 36 : 88;
    for (let i = 0; i <= count; i++) {
      const t = i / count, base = swag.height - .15 * Math.abs(Math.sin(t * Math.PI * swag.dips));
      const pos = swag.point(t, base + .023 * Math.sin(i * 2.1));
      sprig(pos, [.053, .047 + .012 * Math.cos(i), .051], i % 3 ? [.046, .145, .076] : [.073, .20, .113], '');
      if (i % 3 === 0) {
        const twig = swag.point(Math.min(1, t + .008), base + .043 * Math.cos(i * 2.3));
        sprig(twig, index === 1 ? [.058, .016, .031] : [.032, .018, .060], [.081, .19, .095], '');
      }
      if (i === Math.round(count / 2)) {
        for (const side of [-1, 1]) {
          sprig(swag.point(t + side * .014, base - .015), index === 1 ? [.046, .035, .025] : [.025, .038, .055], [.51, .041, .04], '');
          sprig(swag.point(t + side * .008, base - .079), [.021, .055, .022], [.37, .035, .03], '');
        }
      }
      if (i % 9 === 4) {
        const bauble = swag.point(t, base - .085);
        sprig(bauble, [.037, .046, .037], i % 2 ? [.51, .067, .047] : [.69, .42, .13], '');
      }
      if (i % 5 === 0) {
        const b = swag.point(t, base - .043);
        if (index === 0) b[0] += .053; else if (index === 1) b[2] += .054; else b[0] -= .054;
        bulbs.push(b);
      }
    }
  }
  return bulbs;
}

export function installAtmosphere(group, data, glow) {
  const transient = [];
  const outdoor = installOutdoor(group, data, glow);
  const architecture = installArchitecture(group, data, glow);
  const interior = installInterior(group, data, glow);
  const greeting = letteredGreeting(group);
  const garlandGeo = new T.BufferGeometry();
  garlandGeo.userData.local = true;
  garlandGeo.setAttribute('position', new T.Float32BufferAttribute(data.trimBulbs.flatMap(([x, y, z]) => [x, y, -z]), 3));
  const trimColors = new T.Float32BufferAttribute(new Float32Array(data.trimBulbs.length * 3), 3);
  garlandGeo.setAttribute('color', trimColors);
  const trimMaterial = new T.PointsMaterial({ map: glow, size: .095, transparent: true, depthWrite: false, vertexColors: true, blending: T.AdditiveBlending });
  group.add(new T.Points(garlandGeo, trimMaterial)); transient.push(trimMaterial);
  const wallWash = new T.PointLight(0xffba73, 0, 4.4);
  wallWash.position.set(.88, 2.18, .54); group.add(wallWash);
  const sparkLight = new T.PointLight(0xffc87b, 0, 2.0); group.add(sparkLight);
  let reveal = 0, previousTime;
  function mesh(geo, mat, x, y, z) {
    const o = new T.Mesh(geo, mat); o.position.set(x, y, -z); group.add(o);
    geo.userData.local = true; transient.push(mat); return o;
  }
  const [x0, x1, y0, y1] = data.reference.window;
  const pane = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;void main(){vec2 cell=fract(v*vec2(3.,2.));float corner=pow(abs(cell.x-.5)*2.,3.);
    float frost=1.-smoothstep(.012,.038,cell.y-.055*corner-.006*sin(v.x*86.));
    gl_FragColor=vec4(mix(vec3(.35,.46,.65),vec3(.78,.85,.96),frost),.02+.38*frost);}`});
  mesh(new T.PlaneGeometry(x1 - x0, y1 - y0), pane, (x0 + x1) / 2, (y0 + y1) / 2, data.bounds[2] + .05);
  const fire = new T.ShaderMaterial({
    side: T.DoubleSide, transparent: true, depthWrite: false, uniforms: { time: { value: 0 }, strength: { value: 1 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform float time,strength;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){float u=2.*v.x-1.,y=v.y,t=time;
    float grain=.6*n(vec2(u*3.+5.,y*3.2-t*2.8))+.4*n(vec2(u*7.+9.,y*6.5-t*4.6));
    float tongue=.5+.5*sin(u*8.5+4.*n(vec2(u*2.,t*1.4))+t*5.);
    float top=.12+strength*(.46+.30*tongue)*(1.-.7*u*u);
    float heat=clamp(2.*(top-y)+1.1*(grain-.5),0.,1.)*sqrt(min(strength,1.));
    vec3 c=mix(vec3(.8,.115,.008),vec3(1.,.62,.09),smoothstep(.08,.64,heat));
    c=mix(c,vec3(1.,.97,.77),smoothstep(.55,1.,heat));
    gl_FragColor=vec4(c,smoothstep(.015,.17,heat));}`});
  mesh(new T.PlaneGeometry(1.19, .93), fire, .265, .49, data.fire[2] + .18).rotation.y = Math.PI / 2;
  const halo = (color, size) => {
    const mat = new T.SpriteMaterial({ map: glow, color, transparent: true, blending: T.AdditiveBlending, depthWrite: false });
    transient.push(mat); const sprite = new T.Sprite(mat); sprite.scale.setScalar(size); group.add(sprite); return sprite;
  };
  const spark = halo(0xffeabd, .27), star = halo(0xffd25f, .58);
  star.position.set(data.star[0], data.star[1], -data.star[2]);
  const smoke = [];
  for (let i = 0; i < 7; i++)smoke.push(halo(0xc6b6aa, .05));
  return {
    update(time, cue, bulbs, levels, turningOn) {
      const dt = previousTime === undefined ? 0 : Math.min(.2, time - previousTime);
      previousTime = time;
      // Count illuminated lamps independently of their twinkle, so the gold settles into a steady glow.
      let total = 0; for (const v of levels) total += Math.min(1, v / .33);
      const amount = total / levels.length;
      reveal = T.MathUtils.damp(reveal, amount, 4.0, dt);
      greeting.material.uniforms.reveal.value = 1;
      wallWash.intensity = .52 + .18 * reveal;
      for (let i = 0; i < trimColors.count; i++) {
        const at = (i + .5) / trimColors.count;
        const swept = turningOn ? T.MathUtils.smoothstep(reveal, at - .065, at + .065) : 1 - T.MathUtils.smoothstep(1 - reveal, at - .065, at + .065);
        const v = amount === 0 ? 0 : swept * (.77 + .14 * Math.sin(time * 1.9 + i * 1.31));
        trimColors.setXYZ(i, v, v * .62, v * .25);
      }
      trimColors.needsUpdate = true;
      fire.uniforms.time.value = time; fire.uniforms.strength.value = cue[2];
      outdoor.update(time, cue[4]); architecture.update(time, cue); interior.update(time, cue); star.material.opacity = .67 * cue[1];
      const at = Math.min(cue[0], bulbs.length - .0001), index = Math.floor(at);
      const a = bulbs[index], b = bulbs[index + 1] || data.star;
      const k = at - index; spark.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, -a[2] - (b[2] - a[2]) * k);
      spark.material.opacity = cue[5];
      sparkLight.position.copy(spark.position); sparkLight.position.x += .06;
      sparkLight.intensity = cue[5] * .85;
      smoke.forEach((p, i) => { const t = (time * .36 + i / 7) % 1; p.position.set(3.73 + .022 * Math.sin(t * 7 + i), .735 + .23 * t, -2.66 + .014 * Math.cos(t * 6)); p.scale.setScalar(.025 + t * .045); p.material.opacity = .083 * Math.sin(t * Math.PI) * cue[3]; });
    },
    dispose() { interior.dispose(); architecture.dispose(); outdoor.dispose(); greeting.texture.dispose(); greeting.material.dispose(); transient.forEach(m => m.dispose()); }
  };
}
