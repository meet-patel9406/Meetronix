// Cozy Christmas Eve full-screen preloader.
// Tracks real loading milestones:
//   1. room.json fetch & parse
//   2. 3D scene installation (indoor room, architecture, village, cottage, gift box, yard, Santa, Meet)
//   3. Audio preload (sound.wav bytes cached so music plays instantly on first click)
//   4. Handwritten Google Fonts readiness (Caveat + Dancing Script)
//   5. First 2 rendered WebGL frames (ensuring shaders & textures are compiled before reveal)

export function createLoader() {
  if (!document.getElementById('meet-hw-fonts')) {
    const link = document.createElement('link');
    link.id = 'meet-hw-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@400;500;600;700&family=Dancing+Script:wght@600;700&family=Great+Vibes&display=swap';
    document.head.appendChild(link);
  }

  const style = document.createElement('style');
  style.id = 'xmas-loader-styles';
  style.textContent = `
    #xmas-loader {
      position: fixed;
      inset: 0;
      z-index: 100;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 18px;
      background:
        radial-gradient(circle at 50% 42%, #242129 0%, #121521 56%, #090c14 100%);
      color: #fff5e0;
      font-family: Georgia, "Times New Roman", serif;
      text-align: center;
      padding: 24px;
      overflow: hidden;
      transition: opacity 0.72s cubic-bezier(.22,.85,.32,1), transform 0.72s ease;
    }
    #xmas-loader.done {
      opacity: 0;
      transform: scale(1.03);
      pointer-events: none;
    }

    /* Soft drifting CSS snowflakes across loading backdrop */
    .xl-snow {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
    }
    .xl-snow span {
      position: absolute;
      top: -20px;
      color: rgba(235, 244, 255, 0.72);
      animation: xlFall linear infinite;
      user-select: none;
    }
    @keyframes xlFall {
      0% { transform: translateY(-20px) rotate(0deg); opacity: 0; }
      10% { opacity: 0.85; }
      90% { opacity: 0.75; }
      100% { transform: translateY(108vh) rotate(240deg); opacity: 0; }
    }

    /* Glowing ornamental golden star ring */
    .xl-emblem {
      position: relative;
      width: 96px;
      height: 96px;
      display: grid;
      place-items: center;
      z-index: 1;
    }
    .xl-ring {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      border: 2px solid rgba(235, 195, 112, 0.22);
      border-top-color: #f5cd78;
      border-right-color: rgba(245, 205, 120, 0.65);
      animation: xlSpin 1.8s linear infinite;
      box-shadow: 0 0 28px rgba(255, 204, 110, 0.18);
    }
    .xl-ring-inner {
      position: absolute;
      inset: 12px;
      border-radius: 50%;
      border: 1.5px dashed rgba(235, 195, 112, 0.35);
      animation: xlSpinRev 4.6s linear infinite;
    }
    .xl-star {
      font-size: 38px;
      color: #ffe299;
      text-shadow: 0 0 22px rgba(255, 208, 108, 0.92), 0 0 42px rgba(255, 168, 72, 0.55);
      animation: xlPulse 1.6s ease-in-out infinite;
    }
    @keyframes xlSpin { to { transform: rotate(360deg); } }
    @keyframes xlSpinRev { to { transform: rotate(-360deg); } }
    @keyframes xlPulse {
      0%, 100% { transform: scale(0.94); opacity: 0.88; }
      50% { transform: scale(1.10); opacity: 1; }
    }

    .xl-title {
      position: relative;
      z-index: 1;
      margin: 0;
      font-size: clamp(32px, 5vw, 44px);
      font-weight: 400;
      letter-spacing: 1px;
      color: #fff2d4;
      text-shadow: 0 2px 24px rgba(255, 196, 104, 0.26);
    }
    .xl-sub {
      position: relative;
      z-index: 1;
      margin: -10px 0 6px;
      font-size: 12px;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: #d6b274;
    }

    .xl-bar-wrap {
      position: relative;
      z-index: 1;
      width: min(300px, 78vw);
      height: 6px;
      border-radius: 999px;
      background: rgba(255, 232, 190, 0.14);
      border: 1px solid rgba(218, 174, 96, 0.35);
      overflow: hidden;
    }
    .xl-bar {
      height: 100%;
      width: 6%;
      border-radius: 999px;
      background: linear-gradient(90deg, #b97d32 0%, #f5cf7a 55%, #fff2c6 100%);
      box-shadow: 0 0 14px rgba(255, 212, 122, 0.72);
      transition: width 0.38s cubic-bezier(.22,.85,.32,1);
    }

    .xl-status {
      position: relative;
      z-index: 1;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 13px;
      color: #d4c6b0;
      min-height: 20px;
      letter-spacing: 0.2px;
    }
    .xl-pct {
      color: #f3ce80;
      font-variant-numeric: tabular-nums;
      margin-left: 6px;
      font-weight: 600;
    }
  `;
  document.head.appendChild(style);

  const el = document.createElement('div');
  el.id = 'xmas-loader';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');

  const flakes = Array.from({ length: 24 }, (_, i) => {
    const ch = i % 3 === 0 ? '❄' : i % 3 === 1 ? '✦' : '•';
    const left = (i * 4.3 + 2) % 98;
    const dur = 5.5 + (i % 5) * 1.4;
    const delay = -(i * 0.65);
    const size = i % 3 === 0 ? 15 : 10;
    return `<span style="left:${left}%;font-size:${size}px;animation-duration:${dur}s;animation-delay:${delay}s;">${ch}</span>`;
  }).join('');

  el.innerHTML = `
    <div class="xl-snow" aria-hidden="true">${flakes}</div>
    <div class="xl-emblem" aria-hidden="true">
      <div class="xl-ring"></div>
      <div class="xl-ring-inner"></div>
      <div class="xl-star">✦</div>
    </div>
    <h1 class="xl-title">Christmas Eve</h1>
    <div class="xl-sub">✦ &nbsp; A Special Gift &nbsp; ✦</div>
    <div class="xl-bar-wrap"><div class="xl-bar"></div></div>
    <div class="xl-status"><span class="xl-msg">Preparing the room…</span><span class="xl-pct">6%</span></div>
  `;
  document.body.appendChild(el);

  const bar = el.querySelector('.xl-bar');
  const msg = el.querySelector('.xl-msg');
  const pct = el.querySelector('.xl-pct');
  let finished = false;
  let current = 6;

  const setProgress = (value, text) => {
    if (finished) return;
    current = Math.max(current, Math.min(100, Math.round(value)));
    bar.style.width = `${current}%`;
    pct.textContent = `${current}%`;
    if (text) msg.textContent = text;
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    bar.style.width = '100%';
    pct.textContent = '100%';
    msg.textContent = 'Merry Christmas ✨';
    // Brief warm pause so user sees 100% cleanly before smooth reveal
    setTimeout(() => {
      el.classList.add('done');
      setTimeout(() => {
        el.remove();
        style.remove();
      }, 800);
    }, 280);
  };

  return { setProgress, finish };
}
