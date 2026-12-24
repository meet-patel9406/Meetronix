import * as T from './vendor/three.module.min.js';
import { trackEvent } from './tracker.js';

// Big cute interactive gift box positioned right beneath "Merry Christmas Krushali"
// on the greeting wall (Three.js space: x = 0.40, y = 0.002, z = +0.52).
// Clicking either the 3D gift box OR the funny floating popup pops the lid, bursts sparkles,
// opens an animated parchment envelope, and reveals Meet's exact heartfelt letter to Krushali.

const GIFT_POS = new T.Vector3(0.40, 0.002, 0.52);

const FUNNY_QUIPS = [
  'no snakes inside, promise 👀',
  'totally not a rock… probably 😌',
  'shake it mentally first 🎄',
  'warning: may cause smiling ✨',
];

function makeCanvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

function injectStyles() {
  if (!document.getElementById('meet-hw-fonts')) {
    const link = document.createElement('link');
    link.id = 'meet-hw-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@400;500;600;700&family=Dancing+Script:wght@600;700&family=Great+Vibes&display=swap';
    document.head.appendChild(link);
  }
  if (document.getElementById('meet-gift-styles')) return;
  const style = document.createElement('style');
  style.id = 'meet-gift-styles';
  style.textContent = `
    #gift-popup {
      position: fixed;
      z-index: 4;
      left: 0;
      top: 0;
      transform: translate(-50%, -100%);
      pointer-events: auto;
      cursor: pointer;
      user-select: none;
      display: none;
      flex-direction: column;
      align-items: center;
      background: linear-gradient(180deg, #fff6e3 0%, #f5dfb2 100%);
      color: #3a1f12;
      border: 2px solid #c99445;
      border-radius: 16px;
      padding: 8px 14px 7px;
      box-shadow: 0 10px 28px rgba(0,0,0,0.42), 0 0 22px rgba(255,204,112,0.42);
      font-family: Georgia, serif;
      text-align: center;
      white-space: nowrap;
      animation: giftBob 2.2s ease-in-out infinite;
      transition: transform 0.12s ease, box-shadow 0.15s ease;
    }
    #gift-popup:hover {
      box-shadow: 0 12px 32px rgba(0,0,0,0.52), 0 0 30px rgba(255,214,122,0.72);
    }
    #gift-popup .gp-title {
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.2px;
      color: #6f1a1a;
    }
    #gift-popup .gp-sub {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11px;
      color: #6d4c2c;
      margin-top: 2px;
    }
    #gift-popup::after {
      content: '';
      position: absolute;
      bottom: -9px;
      left: 50%;
      width: 14px;
      height: 14px;
      margin-left: -7px;
      background: #f5dfb2;
      border-right: 2px solid #c99445;
      border-bottom: 2px solid #c99445;
      transform: rotate(45deg);
    }
    @keyframes giftBob {
      0%, 100% { margin-top: 0px; }
      50% { margin-top: -8px; }
    }

    #gift-modal {
      position: fixed;
      inset: 0;
      z-index: 20;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 18px;
      background: radial-gradient(circle at center, rgba(44,20,10,0.68) 0%, rgba(10,7,5,0.90) 100%);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      opacity: 0;
      transition: opacity 0.42s ease;
    }
    #gift-modal.show { display: flex; }
    #gift-modal.visible { opacity: 1; }

    .gm-stage {
      position: relative;
      width: min(560px, 94vw);
      height: min(640px, 90dvh);
      display: grid;
      place-items: center;
      perspective: 1400px;
    }

    /* Warm candlelight halo glowing behind the envelope/letter */
    .gm-glow {
      position: absolute;
      width: 440px;
      height: 440px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(255,204,114,0.28) 0%, rgba(255,172,78,0.08) 44%, transparent 72%);
      pointer-events: none;
      transform: scale(0.8);
      opacity: 0;
      transition: transform 1.1s cubic-bezier(.22,.85,.32,1), opacity 0.8s ease;
    }
    #gift-modal.visible .gm-glow { opacity: 1; transform: scale(1); }
    #gift-modal.card-pull .gm-glow { transform: scale(1.22); }

    /* Centered physical cotton parchment envelope — NEVER jumps in layout! */
    .gm-envelope-wrap {
      position: absolute;
      width: min(390px, 86vw);
      height: 248px;
      transform-style: preserve-3d;
      transform: translateY(36px) scale(0.86) rotateX(10deg);
      opacity: 0;
      transition:
        transform 0.92s cubic-bezier(.20,.88,.24,1.02),
        opacity 0.55s ease;
      filter: drop-shadow(0 28px 46px rgba(0,0,0,0.58));
      z-index: 2;
    }
    #gift-modal.visible .gm-envelope-wrap {
      transform: translateY(0px) scale(1) rotateX(0deg);
      opacity: 1;
    }
    #gift-modal.flap-open .gm-envelope-wrap {
      transform: translateY(42px) scale(1);
    }
    #gift-modal.card-read .gm-envelope-wrap {
      transform: translateY(188px) scale(0.80) rotateX(18deg);
      opacity: 0.24;
      pointer-events: none;
    }

    .gm-envelope-back {
      position: absolute;
      inset: 0;
      border-radius: 10px;
      background: linear-gradient(165deg, #c9a46d 0%, #ad854f 100%);
      border: 1.5px solid #96703c;
      z-index: 1;
      overflow: hidden;
    }
    /* Crimson & gold inner envelope liner visible behind the lifted flap */
    .gm-envelope-liner {
      position: absolute;
      inset: 6px 6px auto 6px;
      height: 54%;
      background:
        repeating-linear-gradient(45deg, rgba(235,196,112,0.12) 0px, rgba(235,196,112,0.12) 2px, transparent 2px, transparent 14px),
        linear-gradient(180deg, #7f1c1e 0%, #561113 100%);
      clip-path: polygon(0 0, 100% 0, 50% 100%);
      z-index: 1;
      opacity: 0.96;
    }

    /* Folded cream letter sheet physically tucked INSIDE the pocket (slides straight UP!) */
    .gm-card-sheet {
      position: absolute;
      left: 16px;
      right: 16px;
      top: 14px;
      height: 214px;
      border-radius: 8px;
      background: linear-gradient(180deg, #fffaf0 0%, #f5e6c8 100%);
      border: 1.5px solid #cda25c;
      box-shadow: 0 -4px 18px rgba(0,0,0,0.16);
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      padding: 20px 18px;
      text-align: center;
      transform: translateY(10px);
      transition: transform 0.88s cubic-bezier(.22,.88,.26,1.04), opacity 0.4s ease;
    }
    .gm-sheet-tag {
      font-size: 9.5px;
      letter-spacing: 2.2px;
      text-transform: uppercase;
      color: #9b6c36;
      border-top: 1px solid rgba(182,136,68,0.4);
      border-bottom: 1px solid rgba(182,136,68,0.4);
      padding: 3px 10px;
      margin-bottom: 10px;
    }
    .gm-sheet-head {
      font-family: "Gabriola", "Edwardian Script ITC", "Great Vibes", "Dancing Script", Georgia, serif;
      font-size: 32px;
      line-height: 1;
      color: #82201d;
    }
    .gm-sheet-lines {
      width: 78%;
      margin-top: 10px;
      display: flex;
      flex-direction: column;
      gap: 7px;
      opacity: 0.42;
    }
    .gm-sheet-lines i {
      display: block;
      height: 2px;
      border-radius: 2px;
      background: #9f7948;
    }
    #gift-modal.card-pull .gm-card-sheet {
      transform: translateY(-148px) scale(1.03);
    }
    #gift-modal.card-read .gm-card-sheet {
      transform: translateY(-175px) scale(1.06);
      opacity: 0;
    }

    /* Folded side & bottom front envelope pockets with crisp diagonal creases */
    .gm-env-left, .gm-env-right, .gm-env-bottom {
      position: absolute;
      inset: 0;
      border-radius: 10px;
      z-index: 3;
      pointer-events: none;
    }
    .gm-env-left {
      background: linear-gradient(125deg, #efdcb5 0%, #d8ba85 100%);
      clip-path: polygon(0 0, 52% 52%, 0 100%);
    }
    .gm-env-right {
      background: linear-gradient(-125deg, #edd7ac 0%, #d4b47b 100%);
      clip-path: polygon(100% 0, 48% 52%, 100% 100%);
    }
    .gm-env-bottom {
      background: linear-gradient(180deg, #e7cfa0 0%, #cca76d 100%);
      clip-path: polygon(0 100%, 50% 44%, 100% 100%);
      filter: drop-shadow(0 -2px 3px rgba(64,38,14,0.18));
    }

    /* Subtle recipient inscription on envelope face */
    .gm-env-to {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 24px;
      text-align: center;
      z-index: 4;
      pointer-events: none;
      font-family: "Gabriola", "Edwardian Script ITC", "Great Vibes", "Dancing Script", Georgia, serif;
      font-size: 27px;
      line-height: 1;
      color: #6a3e1c;
      opacity: 0.85;
      transition: opacity 0.4s ease;
    }
    #gift-modal.card-pull .gm-env-to { opacity: 0.28; }

    /* True 3D hinged triangular envelope flap */
    .gm-flap-pivot {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 58%;
      transform-origin: top center;
      transform: rotateX(0deg);
      transform-style: preserve-3d;
      transition: transform 0.78s cubic-bezier(.30,.82,.26,1.02), z-index 0s linear 0.34s;
      z-index: 5;
      pointer-events: none;
    }
    #gift-modal.flap-open .gm-flap-pivot {
      transform: rotateX(178deg);
      z-index: 1;
    }
    .gm-flap-front, .gm-flap-inside {
      position: absolute;
      inset: 0;
      clip-path: polygon(0 0, 100% 0, 50% 100%);
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
      border-top-left-radius: 10px;
      border-top-right-radius: 10px;
    }
    .gm-flap-front {
      background: linear-gradient(180deg, #f6e7c6 0%, #dfc28e 100%);
      box-shadow: inset 0 -1px 0 rgba(162,118,56,0.35);
    }
    .gm-flap-inside {
      background:
        repeating-linear-gradient(45deg, rgba(235,196,112,0.13) 0px, rgba(235,196,112,0.13) 2px, transparent 2px, transparent 14px),
        linear-gradient(180deg, #8b1e20 0%, #631416 100%);
      transform: rotateX(180deg);
    }

    /* Embossed crimson wax seal + golden break ring pulse */
    .gm-wax-seal {
      position: absolute;
      left: 50%;
      top: 56%;
      width: 54px;
      height: 54px;
      margin-left: -27px;
      margin-top: -27px;
      border-radius: 50%;
      background: radial-gradient(circle at 34% 30%, #dc433e 0%, #991c1b 66%, #5f0e0e 100%);
      border: 2px solid #e7b497;
      color: #ffecc4;
      display: grid;
      place-items: center;
      font: italic 700 24px Georgia, serif;
      box-shadow: 0 7px 18px rgba(0,0,0,0.48), inset 0 2px 5px rgba(255,224,186,0.38);
      z-index: 6;
      transition: transform 0.38s cubic-bezier(.34,1.4,.5,1), opacity 0.32s ease;
      cursor: pointer;
    }
    .gm-seal-ring {
      position: absolute;
      left: 50%;
      top: 56%;
      width: 54px;
      height: 54px;
      margin-left: -27px;
      margin-top: -27px;
      border-radius: 50%;
      border: 2px solid #ffdd8c;
      z-index: 5;
      opacity: 0;
      transform: scale(0.8);
      pointer-events: none;
    }
    #gift-modal.seal-broken .gm-seal-ring {
      animation: sealBurst 0.58s ease-out forwards;
    }
    #gift-modal.seal-broken .gm-wax-seal {
      transform: scale(1.18) rotate(-14deg) translateY(-10px);
      opacity: 0;
      pointer-events: none;
    }
    @keyframes sealBurst {
      0% { transform: scale(0.85); opacity: 0.95; }
      100% { transform: scale(2.55); opacity: 0; }
    }

    /* Full unfolded heirloom letter card rising smoothly into focus */
    .gm-letter-wrap {
      position: relative;
      z-index: 8;
      display: flex;
      flex-direction: column;
      align-items: center;
      width: min(548px, 92vw);
      pointer-events: none;
    }
    #gift-modal.card-read .gm-letter-wrap { pointer-events: auto; }

    .gm-letter {
      position: relative;
      width: 100%;
      max-height: 82dvh;
      overflow-x: hidden;
      overflow-y: auto;
      scrollbar-width: none;
      -ms-overflow-style: none;
      background-color: #fcf4e3;
      background-image:
        linear-gradient(90deg, transparent 34px, rgba(196,118,112,0.20) 34px, rgba(196,118,112,0.20) 35px, transparent 35px),
        repeating-linear-gradient(
          180deg,
          transparent 0px,
          transparent 29px,
          rgba(128,148,176,0.17) 29px,
          rgba(128,148,176,0.17) 30px
        );
      color: #2b211f;
      border: 2px solid #c99d59;
      border-radius: 14px;
      padding: 26px 32px 24px 48px;
      box-shadow:
        0 30px 76px rgba(0,0,0,0.62),
        0 0 0 6px rgba(255,246,226,0.18),
        inset 0 0 42px rgba(175,132,68,0.22);
      font-family: "Caveat", "Segoe Print", "Bradley Hand", "Gabriola", cursive;
      font-size: 21px;
      font-weight: 500;
      line-height: 30px;
      transform: translateY(-28px) scale(0.68) rotateX(-16deg) rotate(-1.2deg);
      transform-origin: center bottom;
      opacity: 0;
      transition:
        transform 0.92s cubic-bezier(.18,.88,.22,1.02),
        opacity 0.45s ease;
    }
    #gift-modal.card-read .gm-letter {
      transform: translateY(-10px) scale(1) rotateX(0deg) rotate(-0.35deg);
      opacity: 1;
    }

    .gm-letter::-webkit-scrollbar { display: none; }

    /* Subtle shimmering parchment sweep once card lands */
    .gm-letter::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: 14px;
      background: linear-gradient(115deg, transparent 30%, rgba(255,244,210,0.34) 48%, transparent 66%);
      transform: translateX(-120%);
      pointer-events: none;
    }
    #gift-modal.card-read .gm-letter::after {
      animation: paperSheen 1.25s ease 0.25s forwards;
    }
    @keyframes paperSheen {
      0% { transform: translateX(-120%); }
      100% { transform: translateX(120%); }
    }

    /* Delicate staggered text entrance inside the letter */
    .gm-line {
      opacity: 0;
      transform: translateY(10px);
      transition: opacity 0.55s ease, transform 0.55s cubic-bezier(.22,.85,.32,1);
    }
    #gift-modal.card-read .gm-line { opacity: 1; transform: translateY(0); }
    #gift-modal.card-read .gm-line:nth-child(1) { transition-delay: 0.14s; }
    #gift-modal.card-read .gm-line:nth-child(2) { transition-delay: 0.26s; }
    #gift-modal.card-read .gm-line:nth-child(3) { transition-delay: 0.40s; }
    #gift-modal.card-read .gm-line:nth-child(4) { transition-delay: 0.54s; }
    #gift-modal.card-read .gm-line:nth-child(5) { transition-delay: 0.68s; }
    #gift-modal.card-read .gm-line:nth-child(6) { transition-delay: 0.80s; }
    #gift-modal.card-read .gm-line:nth-child(7) { transition-delay: 0.92s; }

    .gm-corner-rule {
      border-top: 1px solid rgba(182,136,68,0.45);
      border-bottom: 1px solid rgba(182,136,68,0.45);
      padding: 5px 0;
      text-align: center;
      font-family: Georgia, serif;
      font-size: 11px;
      letter-spacing: 2.5px;
      text-transform: uppercase;
      color: #8b5e2e;
      margin-bottom: 16px;
    }
    .gm-salutation {
      font-family: "Dancing Script", "Caveat", "Segoe Script", cursive;
      font-size: 36px;
      font-weight: 700;
      line-height: 1.15;
      color: #82201d;
      margin: 0 0 12px;
    }
    .gm-letter p {
      margin: 0 0 13px;
      font-size: 21px;
      color: #2b211f;
      letter-spacing: 0.15px;
    }
    .gm-wish {
      font-family: "Dancing Script", "Caveat", "Segoe Script", cursive;
      font-size: 28px !important;
      font-weight: 700;
      color: #7c1f1e !important;
      margin-top: 8px;
      line-height: 1.25;
    }
    .gm-sign {
      font-family: "Dancing Script", "Caveat", "Segoe Script", cursive;
      font-size: 34px;
      font-weight: 700;
      line-height: 1.15;
      color: #82201d;
      margin: 12px 0 0;
      text-align: right;
    }
    .gm-actions {
      display: flex;
      gap: 10px;
      margin-top: 14px;
      opacity: 0;
      transform: translateY(10px);
      transition: opacity 0.5s ease 0.88s, transform 0.5s ease 0.88s;
    }
    #gift-modal.card-read .gm-actions {
      opacity: 1;
      transform: translateY(0);
    }
    .gm-btn {
      font: 600 13.5px system-ui, -apple-system, sans-serif;
      min-height: 40px;
      padding: 8px 18px;
      border-radius: 999px;
      cursor: pointer;
      border: 1.5px solid #c99d59;
      background: #2b1d14;
      color: #ffefd0;
      box-shadow: 0 6px 18px rgba(0,0,0,0.4);
      transition: transform 0.12s ease, background 0.15s ease;
    }
    .gm-btn:hover { background: #3f281b; transform: translateY(-1px); }
    .gm-btn.primary {
      background: linear-gradient(180deg, #a82825 0%, #7d1918 100%);
      border-color: #e6ba74;
      color: #fff6e6;
    }
    .gm-btn.primary:hover { background: linear-gradient(180deg, #be312e 0%, #8e1e1c 100%); }

    /* Festive floating sparkle confetti inside modal */
    .gm-confetti {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 0;
    }
    .gm-confetti span {
      position: absolute;
      top: -14px;
      font-size: 16px;
      animation: gmFall linear infinite;
      opacity: 0.72;
    }
    @keyframes gmFall {
      0% { transform: translateY(-20px) rotate(0deg); opacity: 0; }
      12% { opacity: 0.85; }
      100% { transform: translateY(105vh) rotate(320deg); opacity: 0; }
    }

    @media (max-width: 520px) {
      .gm-letter { padding: 22px 18px 18px; }
      .gm-salutation { font-size: 34px; }
      .gm-letter p { font-size: 14.5px; }
      #gift-popup .gp-title { font-size: 12.5px; }
    }
  `;
  document.head.appendChild(style);
}

function buildOverlay(onClose) {
  injectStyles();

  // Floating funny popup anchored above the 3D gift box
  const popup = document.createElement('button');
  popup.id = 'gift-popup';
  popup.type = 'button';
  popup.setAttribute('aria-label', 'Open gift from Meet');
  popup.innerHTML = `<span class="gp-title">🎁 Open gift from Meet</span><span class="gp-sub">${FUNNY_QUIPS[0]}</span>`;
  document.body.appendChild(popup);

  // Full modal with animated envelope + linen letter
  const modal = document.createElement('div');
  modal.id = 'gift-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Christmas letter from Meet to Krushali');

  const confettiItems = Array.from({ length: 18 }, (_, i) => {
    const ch = ['✨', '❄', '✦', '•'][i % 4];
    const left = (i * 5.8 + 2) % 98;
    const dur = 6 + (i % 5) * 1.4;
    const delay = -(i * 0.7);
    const color = i % 2 ? '#ffd88a' : '#fff4d8';
    return `<span style="left:${left}%;color:${color};animation-duration:${dur}s;animation-delay:${delay}s;">${ch}</span>`;
  }).join('');

  modal.innerHTML = `
    <div class="gm-confetti" aria-hidden="true">${confettiItems}</div>
    <div class="gm-stage">
      <div class="gm-glow" aria-hidden="true"></div>
      <div class="gm-envelope-wrap" aria-hidden="true">
        <div class="gm-envelope-back">
          <div class="gm-envelope-liner"></div>
        </div>
        <div class="gm-card-sheet">
          <div class="gm-sheet-tag">✦ A Christmas Eve Note ✦</div>
          <div class="gm-sheet-head">Dear Krushali,</div>
          <div class="gm-sheet-lines">
            <i style="width:94%"></i>
            <i style="width:88%"></i>
            <i style="width:72%"></i>
            <i style="width:90%"></i>
            <i style="width:64%"></i>
          </div>
        </div>
        <div class="gm-env-left"></div>
        <div class="gm-env-right"></div>
        <div class="gm-env-bottom"></div>
        <div class="gm-env-to">For Krushali</div>
        <div class="gm-flap-pivot">
          <div class="gm-flap-front"></div>
          <div class="gm-flap-inside"></div>
        </div>
        <div class="gm-seal-ring"></div>
        <div class="gm-wax-seal">M</div>
      </div>
      <div class="gm-letter-wrap">
        <article class="gm-letter">
          <div class="gm-corner-rule gm-line">✦ &nbsp; A Christmas Eve Note &nbsp; ✦</div>
          <h2 class="gm-salutation gm-line">Dear Krushali,</h2>
          <p class="gm-line">Some moments don't need grand celebrations to become memorable. Sometimes, it's just the warmth of a little home, the glow of Christmas lights, and the people who make ordinary days feel a little more special.</p>
          <p class="gm-line">I hope this Christmas brings you endless reasons to smile, beautiful memories to hold on to, and a little bit of magic in all the ordinary things.</p>
          <p class="gm-line">May you never lose that beautiful spark of yours. You are a good friend tbh</p>
          <p class="gm-wish gm-line">Merry Christmas, Krushali.</p>
          <div class="gm-sign gm-line">— Meet</div>
        </article>
        <div class="gm-actions">
          <button type="button" class="gm-btn" data-replay>Replay envelope</button>
          <button type="button" class="gm-btn primary" data-close>Close letter</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  let timers = [];
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  const playReveal = () => {
    clearTimers();
    modal.classList.remove('seal-broken', 'flap-open', 'card-pull', 'card-read');
    // Force clean reflow so replay restarts every CSS transition crisply
    void modal.offsetWidth;
    // Stage 1 (480ms): Wax seal pops with a radiating golden burst ring
    timers.push(setTimeout(() => modal.classList.add('seal-broken'), 480));
    // Stage 2 (760ms): Triangular flap flips open in true 3D revealing crimson liner
    timers.push(setTimeout(() => modal.classList.add('flap-open'), 760));
    // Stage 3 (1260ms): Folded cotton sheet physically slides UP out of the pocket
    timers.push(setTimeout(() => modal.classList.add('card-pull'), 1260));
    // Stage 4 (1980ms): Envelope softly recedes down while full letter unfolds & cascades text
    timers.push(setTimeout(() => modal.classList.add('card-read'), 1980));
  };

  const syncVisitorName = () => {
    const name = window.__xmasVisitorName || 'Krushali';
    modal.setAttribute('aria-label', `Christmas letter from Meet to ${name}`);
    const sh = modal.querySelector('.gm-sheet-head');
    if (sh) sh.textContent = `Dear ${name},`;
    const envTo = modal.querySelector('.gm-env-to');
    if (envTo) envTo.textContent = `For ${name}`;
    const sal = modal.querySelector('.gm-salutation');
    if (sal) sal.textContent = `Dear ${name},`;
    const wish = modal.querySelector('.gm-wish');
    if (wish) wish.textContent = `Merry Christmas, ${name}.`;
  };

  const openModal = () => {
    syncVisitorName();
    trackEvent('indoor_letter_opened');
    modal.classList.add('show');
    requestAnimationFrame(() => {
      modal.classList.add('visible');
      playReveal();
    });
  };

  const closeModal = () => {
    clearTimers();
    modal.classList.remove('visible', 'card-read');
    timers.push(setTimeout(() => {
      modal.classList.remove('show', 'seal-broken', 'flap-open', 'card-pull', 'card-read');
      onClose?.();
    }, 380));
  };

  modal.querySelector('[data-close]').addEventListener('click', closeModal);
  modal.querySelector('[data-replay]').addEventListener('click', playReveal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  const onKeyDown = (e) => {
    if (e.code === 'Escape' && modal.classList.contains('show')) closeModal();
  };
  window.addEventListener('keydown', onKeyDown);

  return {
    popup,
    modal,
    openModal,
    closeModal,
    isOpen: () => modal.classList.contains('show'),
    dispose() {
      clearTimers();
      window.removeEventListener('keydown', onKeyDown);
      popup.remove();
      modal.remove();
    },
  };
}

export function installGiftBox(world, camera, canvas, glow) {
  const root = new T.Group();
  root.name = 'meet-gift-box';
  root.position.copy(GIFT_POS);
  world.add(root);

  const geos = [];
  const mats = [];
  const texs = [];
  const trackG = (g) => { g.userData.local = true; geos.push(g); return g; };
  const trackM = (m) => { mats.push(m); return m; };
  const trackT = (t) => { texs.push(t); return t; };

  // Cute polka-dot & tiny gold-star wrapping paper texture
  const wrapTex = trackT(makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#9c1c20';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,216,132,0.22)';
    for (let y = 16; y < h; y += 32) {
      for (let x = ((y / 32) % 2) * 16 + 16; x < w; x += 32) {
        ctx.beginPath(); ctx.arc(x, y, 4.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(255,232,168,0.45)';
    for (let y = 32; y < h; y += 64) {
      for (let x = 32; x < w; x += 64) {
        ctx.font = '14px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('✦', x, y);
      }
    }
  }));

  const tagCanvas = document.createElement('canvas');
  tagCanvas.width = 256;
  tagCanvas.height = 128;
  const tagTex = trackT(new T.CanvasTexture(tagCanvas));
  tagTex.colorSpace = T.SRGBColorSpace;
  const drawGiftTag = (name = 'Krushali') => {
    const ctx = tagCanvas.getContext('2d');
    const w = tagCanvas.width, h = tagCanvas.height;
    ctx.fillStyle = '#fff3d6'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c49348'; ctx.lineWidth = 6; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#7c1a1b'; ctx.font = 'italic bold 30px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`For ${name} ♥`, w / 2, h / 2 - 14, 224);
    ctx.fillStyle = '#5e3c24'; ctx.font = '20px Georgia, serif';
    ctx.fillText('from Meet', w / 2, h / 2 + 24);
    tagTex.needsUpdate = true;
  };
  drawGiftTag(window.__xmasVisitorName || 'Krushali');
  window.__xmasUpdateGiftTag = drawGiftTag;

  const boxMat = trackM(new T.MeshStandardMaterial({
    map: wrapTex, roughness: 0.52, metalness: 0.08,
    emissive: 0x3b0b0c, emissiveIntensity: 0.35,
  }));
  const lidMat = trackM(new T.MeshStandardMaterial({
    map: wrapTex, roughness: 0.46, metalness: 0.10,
    emissive: 0x450d0e, emissiveIntensity: 0.38,
  }));
  const ribbonMat = trackM(new T.MeshStandardMaterial({
    color: 0xf4cf7b, roughness: 0.28, metalness: 0.48,
    emissive: 0x5c3d10, emissiveIntensity: 0.35,
  }));
  const insideGlowMat = trackM(new T.MeshBasicMaterial({ color: 0xffe4a0 }));
  const envPaperMat = trackM(new T.MeshLambertMaterial({ color: 0xf3dfc0, emissive: 0x3a2a14, emissiveIntensity: 0.4 }));
  const sealMat = trackM(new T.MeshBasicMaterial({ color: 0xb62323 }));

  const boxGeo = trackG(new T.BoxGeometry(1, 1, 1));
  const loopGeo = trackG(new T.TorusGeometry(0.11, 0.036, 12, 24));
  const knotGeo = trackG(new T.SphereGeometry(0.068, 16, 12));

  const add = (parent, g, m, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => {
    const mesh = new T.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    if (rx || ry || rz) mesh.rotation.set(rx, ry, rz);
    parent.add(mesh);
    return mesh;
  };

  // Clickable gift assembly pivot
  const giftPivot = new T.Group();
  root.add(giftPivot);

  // Big cute box base (depth X = 0.50, height Y = 0.46, width Z = 0.68 facing +X into the room)
  const W = 0.50, H = 0.46, D = 0.68;
  add(giftPivot, boxGeo, boxMat, 0, H / 2, 0, W, H, D);
  // Wide satin gold cross ribbons wrapping base
  add(giftPivot, boxGeo, ribbonMat, 0, H / 2, 0, W + 0.018, H + 0.004, 0.11);
  add(giftPivot, boxGeo, ribbonMat, 0, H / 2, 0, 0.11, H + 0.004, D + 0.018);

  // Subtle warm inner surprise glow + peeking mini envelope inside box!
  const innerEnv = new T.Group();
  innerEnv.position.set(0.02, H - 0.02, 0);
  innerEnv.rotation.set(0, Math.PI / 2, -0.14);
  add(innerEnv, boxGeo, envPaperMat, 0, 0.09, 0, 0.30, 0.20, 0.02);
  add(innerEnv, boxGeo, sealMat, 0, 0.10, 0.014, 0.048, 0.048, 0.01);
  innerEnv.visible = false;
  giftPivot.add(innerEnv);

  const glowPlane = add(giftPivot, trackG(new T.PlaneGeometry(W - 0.04, D - 0.04)), insideGlowMat, 0, H + 0.006, 0, 1, 1, 1, -Math.PI / 2, 0, 0);
  glowPlane.visible = false;

  // Detachable overhanging lid group (hinged at rear edge so it pops joyfully backward/up!)
  const lidGroup = new T.Group();
  lidGroup.position.set(-W / 2, H, 0);
  giftPivot.add(lidGroup);
  const lidH = 0.11;
  add(lidGroup, boxGeo, lidMat, W / 2, lidH / 2 - 0.02, 0, W + 0.055, lidH, D + 0.055);
  add(lidGroup, boxGeo, ribbonMat, W / 2, lidH / 2 - 0.018, 0, W + 0.072, lidH + 0.008, 0.115);
  add(lidGroup, boxGeo, ribbonMat, W / 2, lidH / 2 - 0.018, 0, 0.115, lidH + 0.008, D + 0.072);

  // Big plush sculpted satin bow atop the lid
  const bowY = lidH + 0.02;
  add(lidGroup, knotGeo, ribbonMat, W / 2, bowY, 0, 1, 0.72, 1);
  for (let i = 0; i < 4; i++) {
    const ang = i * (Math.PI / 2) + Math.PI / 4;
    const loop = add(lidGroup, loopGeo, ribbonMat,
      W / 2 + Math.cos(ang) * 0.12, bowY + 0.045, Math.sin(ang) * 0.12,
      1.15, 0.9, 1.0,
      Math.sin(ang) * 0.45, ang, Math.cos(ang) * 0.45);
    loop.rotation.order = 'YXZ';
  }
  // Curved satin ribbon tails resting on front of lid
  add(lidGroup, boxGeo, ribbonMat, W / 2 + 0.14, bowY - 0.025, 0.11, 0.22, 0.016, 0.075, 0.1, 0.42, -0.18);
  add(lidGroup, boxGeo, ribbonMat, W / 2 + 0.14, bowY - 0.025, -0.11, 0.22, 0.016, 0.075, -0.1, -0.42, -0.18);

  // Cute cardstock gift tag leaning on the front face of the box
  const tagMesh = add(giftPivot, boxGeo, trackM(new T.MeshBasicMaterial({ map: tagTex })), W / 2 + 0.032, 0.25, 0.16, 0.01, 0.12, 0.24, 0, 0, -0.06);
  tagMesh.rotation.x = 0.08;

  // Soft warm golden spotlight halo floating around the gift so it feels magical
  const haloMat = trackM(new T.SpriteMaterial({
    map: glow, color: 0xffd076, transparent: true, opacity: 0.46,
    blending: T.AdditiveBlending, depthWrite: false,
  }));
  const halo = new T.Sprite(haloMat);
  halo.position.set(0.06, 0.44, 0);
  halo.scale.setScalar(1.35);
  root.add(halo);

  // Warm local point light so the red wrapping paper & gold bow glow warmly right under the greeting
  const giftLight = new T.PointLight(0xffcb7a, 1.4, 2.8);
  giftLight.position.set(0.65, 0.85, 0);
  root.add(giftLight);

  // Golden celebratory sparkle burst particles
  const spCount = 54;
  const spPos = new Float32Array(spCount * 3);
  const spVel = Array.from({ length: spCount }, (_, i) => {
    const a = (i / spCount) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 0.65 + Math.random() * 1.15;
    return [Math.cos(a) * speed, 1.3 + Math.random() * 1.4, Math.sin(a) * speed];
  });
  const spGeo = trackG(new T.BufferGeometry());
  spGeo.setAttribute('position', new T.BufferAttribute(spPos, 3));
  const spMat = trackM(new T.PointsMaterial({
    map: glow, color: 0xffde8a, size: 0.13, transparent: true, opacity: 0,
    blending: T.AdditiveBlending, depthWrite: false,
  }));
  const sparkles = new T.Points(spGeo, spMat);
  root.add(sparkles);

  // UI overlay + popup
  let opened = false;
  let hovered = false;
  let lidAmount = 0;
  let burstAge = 99;
  let quipIdx = 0;
  let quipTimer = 0;

  const ui = buildOverlay(() => {
    // Keep box lid joyfully open so she sees the glowing envelope & can click again anytime
    giftPivot.scale.set(1, 1, 1);
  });

  const triggerOpen = () => {
    if (ui.isOpen()) return;
    opened = true;
    innerEnv.visible = true;
    glowPlane.visible = true;
    burstAge = 0;
    const tEl = ui.popup.querySelector('.gp-title');
    if (tEl) tEl.textContent = '💌 Read Meet’s letter';
    const sEl = ui.popup.querySelector('.gp-sub');
    if (sEl) sEl.textContent = 'opened with care ✨';
    const arr = spGeo.attributes.position.array;
    for (let i = 0; i < spCount; i++) {
      arr[i * 3 + 0] = 0;
      arr[i * 3 + 1] = H;
      arr[i * 3 + 2] = 0;
    }
    spGeo.attributes.position.needsUpdate = true;
    ui.openModal();
  };

  ui.popup.addEventListener('click', (e) => {
    e.stopPropagation();
    triggerOpen();
  });

  // Pointer raycasting for hovering & clicking the 3D gift box without breaking drag-to-look
  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();
  const hitTargets = [];
  giftPivot.traverse((o) => { if (o.isMesh) hitTargets.push(o); });

  let downX = 0, downY = 0;
  const setNdc = (e) => {
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  };
  const checkHit = (e) => {
    setNdc(e);
    raycaster.setFromCamera(ndc, camera);
    return raycaster.intersectObjects(hitTargets, false).length > 0;
  };

  const onMove = (e) => {
    if (ui.isOpen()) { hovered = false; return; }
    hovered = checkHit(e);
    canvas.style.cursor = hovered ? 'pointer' : '';
  };
  const onDown = (e) => { downX = e.clientX; downY = e.clientY; };
  const onUp = (e) => {
    if (ui.isOpen()) return;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 8) return;
    if (checkHit(e)) triggerOpen();
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);

  // Reusable projection vector for the funny popup
  const anchor = new T.Vector3();
  const camDir = new T.Vector3();
  const toAnchor = new T.Vector3();

  return {
    blocker: [GIFT_POS.x - 0.30, GIFT_POS.x + 0.30, GIFT_POS.z - 0.38, GIFT_POS.z + 0.38],
    update(time, dt) {
      // Rotate playful funny sub-caption every ~3.4s
      quipTimer += dt;
      if (quipTimer > 3.4) {
        quipTimer = 0;
        quipIdx = (quipIdx + 1) % FUNNY_QUIPS.length;
        const sub = ui.popup.querySelector('.gp-sub');
        if (sub) sub.textContent = opened ? 'click to re-read Meet’s letter 💌' : FUNNY_QUIPS[quipIdx];
      }

      // Cute playful idle wiggle & hover hop before opening
      if (!opened) {
        const pulse = Math.pow(Math.max(0, Math.sin(time * 2.4)), 6);
        giftPivot.rotation.z = Math.sin(time * 18) * 0.032 * pulse;
        giftPivot.position.y = pulse * 0.025 + (hovered ? 0.035 : 0);
        const s = hovered ? 1.04 : 1.0;
        giftPivot.scale.lerp(new T.Vector3(s, s, s), Math.min(1, dt * 10));
      } else {
        giftPivot.rotation.z = T.MathUtils.damp(giftPivot.rotation.z, 0, 8, dt);
        giftPivot.position.y = T.MathUtils.damp(giftPivot.position.y, 0, 8, dt);
      }

      // Smooth lid pop open (or cute hover peek!)
      const targetLid = opened ? 1 : (hovered ? 0.14 : 0);
      lidAmount = T.MathUtils.damp(lidAmount, targetLid, 5.5, dt);
      lidGroup.rotation.z = lidAmount * 1.28;
      lidGroup.position.y = H + lidAmount * 0.02;

      // Gently float envelope slightly out of the opened box
      if (opened) {
        innerEnv.position.y = H + 0.04 + Math.sin(time * 2.2) * 0.022;
      }

      // Sparkle burst animation
      if (burstAge < 2.2) {
        burstAge += dt;
        const arr = spGeo.attributes.position.array;
        for (let i = 0; i < spCount; i++) {
          const [vx, vy, vz] = spVel[i];
          arr[i * 3 + 0] = vx * burstAge * 0.65;
          arr[i * 3 + 1] = H + vy * burstAge - 1.35 * burstAge * burstAge;
          arr[i * 3 + 2] = vz * burstAge * 0.65;
        }
        spGeo.attributes.position.needsUpdate = true;
        spMat.opacity = Math.max(0, 1 - burstAge / 1.9);
      } else {
        spMat.opacity = 0;
      }

      haloMat.opacity = (opened ? 0.68 : 0.42) + 0.12 * Math.sin(time * 2.8);

      // Project funny floating popup cleanly above the 3D gift box
      if (ui.isOpen() || window.__xmasOutside || document.getElementById('xmas-welcome')) {
        ui.popup.style.display = 'none';
        return;
      }
      anchor.set(GIFT_POS.x + 0.06, 0.90, GIFT_POS.z);
      camera.getWorldDirection(camDir);
      toAnchor.subVectors(anchor, camera.position);
      const dist = toAnchor.length();
      const inFront = camDir.dot(toAnchor) > 0 && dist < 8.5;
      if (!inFront) {
        ui.popup.style.display = 'none';
        return;
      }
      anchor.project(camera);
      const x = (anchor.x * 0.5 + 0.5) * window.innerWidth;
      const y = (-anchor.y * 0.5 + 0.5) * window.innerHeight;
      const onScreen = anchor.z < 1 && x > 40 && x < window.innerWidth - 40 && y > 68 && y < window.innerHeight - 40;
      if (!onScreen) {
        ui.popup.style.display = 'none';
        return;
      }
      ui.popup.style.display = 'flex';
      ui.popup.style.left = `${x.toFixed(1)}px`;
      ui.popup.style.top = `${y.toFixed(1)}px`;
      const scale = T.MathUtils.clamp(1.12 - dist * 0.06, 0.78, 1.04);
      ui.popup.style.transform = `translate(-50%, -100%) scale(${scale.toFixed(3)})`;
    },
    dispose() {
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      ui.dispose();
      world.remove(root);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
    },
  };
}
