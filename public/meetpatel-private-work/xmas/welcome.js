// Vintage Christmas Eve postcard 2-step welcome modal:
//   Step 1: "Naam Batao Apna" (visitor enters their name)
//   Step 2: "Are you friend of Meet??" ("Yeahhh" / "Nope but wanna be")

const SEAL_SVG = `<svg viewBox="0 0 80 80" aria-hidden="true">
  <defs>
    <radialGradient id="xwSealGrad" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#c93b34"/>
      <stop offset="55%" stop-color="#981b19"/>
      <stop offset="100%" stop-color="#5e0d0c"/>
    </radialGradient>
  </defs>
  <path d="M40 4 C49 4,56 7,62 11 C69 16,75 23,76 33 C77 42,74 51,70 59 C65 68,55 75,43 76 C31 77,21 73,13 65 C6 58,4 47,5 36 C6 25,11 16,19 10 C26 5,33 4,40 4 Z" fill="url(#xwSealGrad)" stroke="#4c0908" stroke-width="1.5"/>
  <circle cx="40" cy="40" r="27" fill="none" stroke="#62100f" stroke-width="1.8" opacity=".8"/>
  <circle cx="40" cy="40" r="24" fill="none" stroke="#e47b6f" stroke-width=".8" opacity=".32"/>
  <g fill="#f2b885" opacity=".82">
    <polygon points="40,17 42,22 47,22 43,25 44.5,30 40,27 35.5,30 37,25 33,22 38,22"/>
    <path d="M40 27 L49 38 L44 38 L52 48 L46 48 L55 57 L25 57 L34 48 L28 48 L36 38 L31 38 Z" fill="none" stroke="#f3be8f" stroke-width="1.7" stroke-linejoin="round"/>
    <rect x="38" y="57" width="4" height="5" rx="1"/>
  </g>
</svg>`;

const BOW_SVG = `<svg viewBox="0 0 140 120" aria-hidden="true">
  <defs>
    <linearGradient id="xwRibbon" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#d72b28"/>
      <stop offset="50%" stop-color="#9e1414"/>
      <stop offset="100%" stop-color="#610809"/>
    </linearGradient>
    <linearGradient id="xwLeaf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#4e7438"/>
      <stop offset="100%" stop-color="#25401b"/>
    </linearGradient>
  </defs>
  <g fill="url(#xwLeaf)" stroke="#1b3014" stroke-width="1">
    <path d="M44 40 C36 22,42 10,55 4 C54 17,57 25,65 24 C63 32,57 39,44 40 Z"/>
    <path d="M62 34 C66 18,78 10,92 10 C86 22,87 30,93 34 C83 39,72 40,62 34 Z"/>
    <path d="M38 52 C22 48,12 56,6 68 C19 66,26 68,28 75 C36 70,40 61,38 52 Z"/>
  </g>
  <path d="M55 56 L30 104 L43 96 L52 108 L64 60 Z" fill="url(#xwRibbon)" stroke="#e5b869" stroke-width=".9"/>
  <path d="M72 56 L98 102 L85 95 L76 106 L65 60 Z" fill="url(#xwRibbon)" stroke="#e5b869" stroke-width=".9"/>
  <path d="M58 46 C34 22,12 28,14 48 C16 64,38 66,58 52 Z" fill="url(#xwRibbon)" stroke="#e5b869" stroke-width="1.1"/>
  <path d="M72 44 C94 12,124 18,122 40 C120 58,92 64,72 52 Z" fill="url(#xwRibbon)" stroke="#e5b869" stroke-width="1.1"/>
  <path d="M54 44 C40 34,26 37,25 46 C24 54,39 55,54 49 Z" fill="#520808" opacity=".45"/>
  <path d="M75 43 C90 28,108 30,108 40 C108 50,89 54,75 48 Z" fill="#520808" opacity=".45"/>
  <rect x="56" y="40" width="17" height="17" rx="5" fill="url(#xwRibbon)" stroke="#e5b869" stroke-width="1.1"/>
</svg>`;

const HOLLY_SVG = `<svg viewBox="0 0 110 110" aria-hidden="true">
  <g fill="#2e4f21" stroke="#182e11" stroke-width="1">
    <path d="M54 64 C52 44,62 28,78 16 C75 31,79 41,89 44 C78 55,67 63,54 64 Z"/>
    <path d="M58 68 C74 58,90 60,104 70 C90 74,84 82,86 92 C73 86,63 78,58 68 Z"/>
    <path d="M48 66 C34 52,20 50,6 56 C18 65,20 75,16 86 C30 82,40 76,48 66 Z"/>
  </g>
  <path d="M52 66 L22 98" stroke="#533922" stroke-width="3" stroke-linecap="round"/>
  <g>
    <circle cx="54" cy="64" r="6.5" fill="#b91d1d"/><circle cx="52" cy="62" r="2" fill="#ff9a8b" opacity=".7"/>
    <circle cx="65" cy="70" r="6" fill="#a81818"/><circle cx="63" cy="68" r="1.8" fill="#ff9a8b" opacity=".7"/>
    <circle cx="45" cy="73" r="6.2" fill="#c72222"/><circle cx="43" cy="71" r="1.8" fill="#ff9a8b" opacity=".7"/>
    <circle cx="76" cy="52" r="5" fill="#b91d1d"/><circle cx="74.5" cy="50.5" r="1.5" fill="#ff9a8b" opacity=".7"/>
  </g>
</svg>`;

const USER_ICON_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true">
  <circle cx="12" cy="8.2" r="4.1" fill="currentColor"/>
  <path d="M4.5 20.2c0-3.7 3.3-6.2 7.5-6.2s7.5 2.5 7.5 6.2" fill="currentColor"/>
</svg>`;

export function askVisitorDetails() {
  if (!document.getElementById('xmas-welcome-styles')) {
    const style = document.createElement('style');
    style.id = 'xmas-welcome-styles';
    style.textContent = `
      #xmas-welcome {
        position: fixed;
        inset: 0;
        z-index: 95;
        display: grid;
        place-items: center;
        padding: 20px 16px;
        background:
          radial-gradient(circle at 50% 42%, rgba(74, 42, 18, .42), rgba(10, 8, 7, .88)),
          rgba(12, 9, 8, .72);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        opacity: 0;
        transition: opacity .45s ease;
        font-family: Georgia, "Times New Roman", serif;
      }
      #xmas-welcome.show { opacity: 1; }
      #xmas-welcome.closing { opacity: 0; pointer-events: none; }

      .xw-stage {
        position: relative;
        width: min(510px, 100%);
        padding: 18px 8px 10px;
      }

      /* Floating golden sparkles around the postcard */
      .xw-sparkles {
        position: absolute;
        inset: -14px -18px;
        pointer-events: none;
        z-index: 4;
      }
      .xw-star {
        position: absolute;
        color: #ffe39a;
        text-shadow: 0 0 10px rgba(255, 210, 110, .9);
        animation: xwTwinkle 2.6s ease-in-out infinite;
      }
      .xw-star.s1 { top: 4%; left: 11%; font-size: 16px; animation-delay: 0s; }
      .xw-star.s2 { top: 10%; right: 8%; font-size: 12px; animation-delay: .8s; }
      .xw-star.s3 { bottom: 18%; left: -2%; font-size: 18px; animation-delay: 1.4s; }
      .xw-star.s4 { top: 44%; right: -2%; font-size: 14px; animation-delay: .5s; }
      .xw-star.s5 { bottom: 8%; right: 16%; font-size: 11px; animation-delay: 1.9s; }
      @keyframes xwTwinkle {
        0%, 100% { opacity: .45; transform: scale(.85) rotate(0deg); }
        50% { opacity: 1; transform: scale(1.2) rotate(12deg); }
      }

      /* Diagonal red-green-cream airmail postcard frame */
      .xw-frame {
        position: relative;
        padding: 9px;
        border-radius: 22px;
        background: repeating-linear-gradient(
          -45deg,
          #9b2421 0px, #9b2421 11px,
          #f2e2c2 11px, #f2e2c2 18px,
          #2c5134 18px, #2c5134 29px,
          #f2e2c2 29px, #f2e2c2 36px
        );
        box-shadow:
          0 28px 65px rgba(0, 0, 0, .68),
          0 0 0 1px rgba(255, 224, 165, .28),
          inset 0 1px 1px rgba(255, 255, 255, .35);
        transform: translateY(18px) scale(.96);
        transition: transform .48s cubic-bezier(.22, 1, .36, 1);
      }
      #xmas-welcome.show .xw-frame { transform: translateY(0) scale(1); }

      /* Aged warm parchment inner card */
      .xw-card {
        position: relative;
        border-radius: 15px;
        padding: 46px 34px 28px;
        background:
          radial-gradient(circle at 50% 35%, rgba(255, 248, 232, .85), rgba(235, 208, 166, .35) 68%, rgba(196, 152, 98, .38)),
          linear-gradient(170deg, #f8ebd0 0%, #edd5ac 52%, #dfc090 100%);
        color: #2b1a0e;
        text-align: center;
        box-shadow:
          inset 0 0 36px rgba(132, 82, 34, .22),
          inset 0 0 0 1.5px rgba(164, 114, 56, .42);
      }

      /* Top-center crimson wax seal overlapping the frame */
      .xw-seal {
        position: absolute;
        top: -28px;
        left: 50%;
        transform: translateX(-50%);
        width: 68px;
        height: 68px;
        z-index: 5;
        filter: drop-shadow(0 8px 12px rgba(32, 10, 8, .52));
        pointer-events: none;
      }

      /* Top-left satin red bow with holly */
      .xw-bow {
        position: absolute;
        top: -16px;
        left: -14px;
        width: 112px;
        height: 96px;
        z-index: 5;
        filter: drop-shadow(0 8px 12px rgba(0, 0, 0, .42));
        pointer-events: none;
      }

      /* Bottom-right holly sprig */
      .xw-holly {
        position: absolute;
        bottom: -14px;
        right: -12px;
        width: 88px;
        height: 88px;
        z-index: 5;
        filter: drop-shadow(0 6px 10px rgba(0, 0, 0, .38));
        pointer-events: none;
      }

      /* Header rule */
      .xw-kicker {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 11.5px;
        font-weight: 700;
        letter-spacing: .24em;
        text-transform: uppercase;
        color: #4f311b;
        margin-bottom: 10px;
      }
      .xw-kicker .xw-rule {
        flex: 0 1 56px;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(132, 86, 42, .65), transparent);
      }
      .xw-kicker .xw-kstar {
        color: #b4782b;
        font-size: 12px;
      }

      .xw-title {
        margin: 0 0 8px;
        font-size: clamp(27px, 6.2vw, 37px);
        line-height: 1.12;
        font-weight: 700;
        color: #26160a;
        letter-spacing: -.01em;
      }
      .xw-sub {
        margin: 0 0 22px;
        font-size: 15.5px;
        font-style: italic;
        color: #4e3522;
        line-height: 1.4;
      }

      /* Recessed parchment input */
      .xw-input-wrap {
        padding: 2px;
        border-radius: 15px;
        background: linear-gradient(135deg, #c69a55, #f0d79c 50%, #9b7035);
        box-shadow: 0 3px 10px rgba(72, 42, 16, .14);
        margin-bottom: 14px;
      }
      .xw-input-inner {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 0 14px;
        border-radius: 13px;
        background: linear-gradient(180deg, #dcc29a 0%, #e5cda7 100%);
        box-shadow: inset 0 2px 5px rgba(82, 48, 18, .22);
      }
      .xw-user-ico {
        width: 20px;
        height: 20px;
        color: #7d572c;
        flex-shrink: 0;
        display: grid;
        place-items: center;
      }
      .xw-input {
        width: 100%;
        border: none;
        outline: none;
        background: transparent;
        padding: 13px 2px;
        font-family: Georgia, "Times New Roman", serif;
        font-size: 17px;
        color: #2a180b;
      }
      .xw-input::placeholder {
        color: #6d4f32;
        font-style: italic;
        opacity: .9;
      }

      .xw-err {
        min-height: 18px;
        margin: -6px 0 8px;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 12.5px;
        color: #9e1c1a;
        font-weight: 600;
      }

      /* Gold-rimmed deep spruce-teal pill button */
      .xw-btn-ring {
        display: block;
        width: 100%;
        padding: 2.5px;
        border-radius: 999px;
        background: linear-gradient(135deg, #f0d48f, #b5843c 50%, #f3da9c);
        box-shadow: 0 8px 18px rgba(24, 34, 30, .28);
        transition: transform .16s ease, box-shadow .16s ease;
      }
      .xw-btn-ring:hover {
        transform: translateY(-1px);
        box-shadow: 0 11px 22px rgba(24, 34, 30, .35);
      }
      .xw-btn-ring:active { transform: translateY(0); }

      .xw-btn {
        width: 100%;
        border: none;
        border-radius: 999px;
        padding: 13px 20px;
        background: linear-gradient(180deg, #1b434b 0%, #122e35 100%);
        color: #faecd0;
        font-family: Georgia, "Times New Roman", serif;
        font-style: italic;
        font-size: 19px;
        letter-spacing: .02em;
        cursor: pointer;
        box-shadow: inset 0 1px 1px rgba(255, 255, 255, .18);
      }
      .xw-btn.crimson {
        background: linear-gradient(180deg, #872020 0%, #5f1314 100%);
      }

      .xw-choices {
        display: grid;
        gap: 11px;
      }

      .xw-footer-bow {
        margin-top: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        color: #7c5832;
        font-size: 13px;
        opacity: .85;
      }
      .xw-footer-bow span.xw-fline {
        width: 34px;
        height: 1px;
        background: rgba(124, 88, 50, .45);
      }

      @media (max-width: 520px) {
        .xw-card { padding: 42px 20px 24px; }
        .xw-bow { width: 90px; height: 78px; top: -12px; left: -10px; }
        .xw-seal { width: 58px; height: 58px; top: -24px; }
        .xw-holly { width: 72px; height: 72px; bottom: -10px; right: -8px; }
        .xw-btn { font-size: 17px; padding: 12px 16px; }
      }
    `;
    document.head.appendChild(style);
  }

  return new Promise((resolve) => {
    const wrap = document.createElement('div');
    wrap.id = 'xmas-welcome';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'Christmas Eve Welcome');
    wrap.innerHTML = `
      <div class="xw-stage">
        <div class="xw-sparkles" aria-hidden="true">
          <span class="xw-star s1">✦</span>
          <span class="xw-star s2">✧</span>
          <span class="xw-star s3">✦</span>
          <span class="xw-star s4">✧</span>
          <span class="xw-star s5">✦</span>
        </div>
        <div class="xw-seal">${SEAL_SVG}</div>
        <div class="xw-bow">${BOW_SVG}</div>
        <div class="xw-holly">${HOLLY_SVG}</div>
        <div class="xw-frame">
          <div class="xw-card">
            <div class="xw-kicker">
              <span class="xw-rule"></span>
              <span class="xw-kstar">★</span>
              <span>CHRISTMAS EVE</span>
              <span class="xw-kstar">★</span>
              <span class="xw-rule"></span>
            </div>
            <div id="xw-body">
              <h2 class="xw-title">Naam Batao Apna</h2>
              <p class="xw-sub">Before we step inside the warm room…</p>
              <form id="xw-name-form" novalidate>
                <div class="xw-input-wrap">
                  <div class="xw-input-inner">
                    <span class="xw-user-ico">${USER_ICON_SVG}</span>
                    <input class="xw-input" id="xw-name-input" type="text" maxlength="26" autocomplete="off" placeholder="Type your name…" />
                  </div>
                </div>
                <div class="xw-err" id="xw-err"></div>
                <span class="xw-btn-ring">
                  <button class="xw-btn" type="submit">Continue →</button>
                </span>
              </form>
            </div>
            <div class="xw-footer-bow" aria-hidden="true">
              <span class="xw-fline"></span>
              <span>🎀</span>
              <span class="xw-fline"></span>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add('show'));

    const form = wrap.querySelector('#xw-name-form');
    const input = wrap.querySelector('#xw-name-input');
    const err = wrap.querySelector('#xw-err');
    setTimeout(() => input.focus(), 140);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = input.value.trim();
      if (!raw) {
        err.textContent = 'Pehle apna naam toh likho!';
        input.focus();
        return;
      }
      wrap.classList.add('closing');
      setTimeout(() => {
        wrap.remove();
        resolve({ name: raw, choice: '' });
      }, 360);
    });
  });
}
