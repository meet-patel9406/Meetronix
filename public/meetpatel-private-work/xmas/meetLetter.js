import { trackEvent } from './tracker.js';

// Handwritten stationery envelope & letter modal for Meet's outdoor gift to Krushali.
// Loads genuine handwritten cursive Google Fonts (Caveat + Dancing Script) with cozy fallbacks.
// Exact verbatim text from Meet, lightly ruled ivory paper, zero scrollbars on desktop.

function injectHandwrittenFontsAndStyles() {
  if (!document.getElementById('meet-hw-fonts')) {
    const link = document.createElement('link');
    link.id = 'meet-hw-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@400;500;600;700&family=Dancing+Script:wght@600;700&family=Great+Vibes&display=swap';
    document.head.appendChild(link);
  }
  if (document.getElementById('meet-hw-styles')) return;
  const style = document.createElement('style');
  style.id = 'meet-hw-styles';
  style.textContent = `
    #meet-gift-popup {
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
      background: linear-gradient(180deg, #fff6e4 0%, #f1d9ae 100%);
      color: #2f1a10;
      border: 2px solid #2b6b45;
      border-radius: 16px;
      padding: 7px 14px 6px;
      box-shadow: 0 10px 26px rgba(0,0,0,0.48), 0 0 22px rgba(102,222,150,0.34);
      font-family: Georgia, serif;
      text-align: center;
      white-space: nowrap;
      animation: meetGiftBob 2.2s ease-in-out infinite;
    }
    #meet-gift-popup:hover {
      box-shadow: 0 12px 30px rgba(0,0,0,0.58), 0 0 30px rgba(255,214,122,0.62);
    }
    #meet-gift-popup .mgp-title {
      font-size: 13.5px;
      font-weight: 700;
      color: #184b2e;
    }
    #meet-gift-popup .mgp-sub {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11px;
      color: #5d4528;
      margin-top: 1px;
    }
    #meet-gift-popup::after {
      content: '';
      position: absolute;
      bottom: -8px;
      left: 50%;
      width: 12px;
      height: 12px;
      margin-left: -6px;
      background: #f1d9ae;
      border-right: 2px solid #2b6b45;
      border-bottom: 2px solid #2b6b45;
      transform: rotate(45deg);
    }
    @keyframes meetGiftBob {
      0%, 100% { margin-top: 0px; }
      50% { margin-top: -7px; }
    }

    #meet-letter-modal {
      position: fixed;
      inset: 0;
      z-index: 25;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
      background: radial-gradient(circle at center, rgba(16,32,26,0.72) 0%, rgba(7,10,16,0.92) 100%);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      opacity: 0;
      transition: opacity 0.4s ease;
    }
    #meet-letter-modal.show { display: flex; }
    #meet-letter-modal.visible { opacity: 1; }

    .ml-stage {
      position: relative;
      width: min(600px, 94vw);
      max-height: 92dvh;
      display: flex;
      flex-direction: column;
      align-items: center;
      perspective: 1300px;
    }

    /* Warm lined handwritten stationery paper */
    .ml-paper {
      position: relative;
      width: 100%;
      max-height: 82dvh;
      overflow-x: hidden;
      overflow-y: scroll;
      scrollbar-width: thin;
      scrollbar-color: rgba(164, 122, 62, 0.72) rgba(232, 214, 178, 0.45);
      background-color: #fcf4e3;
      background-image:
        linear-gradient(90deg, transparent 34px, rgba(196,118,112,0.22) 34px, rgba(196,118,112,0.22) 35px, transparent 35px),
        repeating-linear-gradient(
          180deg,
          transparent 0px,
          transparent 29px,
          rgba(128,148,176,0.19) 29px,
          rgba(128,148,176,0.19) 30px
        );
      color: #262338;
      border: 2px solid #c6a168;
      border-radius: 10px;
      padding: 26px 32px 28px 48px;
      box-shadow:
        0 28px 72px rgba(0,0,0,0.62),
        0 0 0 5px rgba(255,248,232,0.16),
        inset 0 0 42px rgba(174,138,84,0.20);
      font-family: "Caveat", "Segoe Print", "Bradley Hand", "Gabriola", cursive;
      font-size: 21px;
      font-weight: 500;
      line-height: 30px;
      transform: translateY(34px) scale(0.84) rotate(-1.6deg);
      opacity: 0;
      transition: transform 0.78s cubic-bezier(.20,.88,.24,1.03), opacity 0.45s ease;
    }
    .ml-paper::-webkit-scrollbar { width: 8px; }
    .ml-paper::-webkit-scrollbar-track { background: rgba(232, 214, 178, 0.42); border-radius: 8px; margin: 10px 0; }
    .ml-paper::-webkit-scrollbar-thumb {
      background: linear-gradient(180deg, #b88a48 0%, #8e652d 100%);
      border-radius: 8px;
      border: 1.5px solid #fcf4e3;
    }
    .ml-paper::-webkit-scrollbar-thumb:hover { background: #7a5422; }
    #meet-letter-modal.reading .ml-paper {
      transform: translateY(0px) scale(1) rotate(-0.35deg);
      opacity: 1;
    }

    /* Subtle crimson wax stamp emblem at top right of stationery */
    .ml-stamp {
      position: absolute;
      top: 16px;
      right: 18px;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: radial-gradient(circle at 34% 30%, #2d7d4e 0%, #194f30 75%, #0e2e1b 100%);
      border: 2px solid #d4af68;
      color: #fff2cc;
      display: grid;
      place-items: center;
      font: italic 700 20px Georgia, serif;
      box-shadow: 0 4px 12px rgba(0,0,0,0.32);
      transform: rotate(8deg);
    }

    .ml-paper p {
      margin: 0 0 14px;
      color: #262338;
      letter-spacing: 0.15px;
    }
    .ml-paper .ml-open {
      font-family: "Dancing Script", "Caveat", "Segoe Script", cursive;
      font-size: 32px;
      font-weight: 700;
      color: #194f30;
      margin: 0 0 12px;
      line-height: 1.15;
    }
    .ml-paper .ml-merry {
      font-family: "Dancing Script", "Caveat", "Segoe Script", cursive;
      font-size: 29px;
      font-weight: 700;
      color: #8f1e20;
      margin: 10px 0 6px;
      line-height: 1.2;
    }
    .ml-paper .ml-sign {
      text-align: right;
      margin: 10px 0 0;
      font-size: 23px;
      color: #2d263f;
      line-height: 1.28;
    }
    .ml-paper .ml-sign strong {
      font-family: "Dancing Script", "Caveat", cursive;
      font-size: 32px;
      color: #194f30;
      font-weight: 700;
    }

    /* Gentle ink-fade line-by-line cascade */
    .ml-ink {
      opacity: 0;
      transform: translateY(6px);
      transition: opacity 0.52s ease, transform 0.52s ease;
    }
    #meet-letter-modal.reading .ml-ink { opacity: 1; transform: translateY(0); }
    #meet-letter-modal.reading .ml-ink:nth-child(2)  { transition-delay: 0.08s; }
    #meet-letter-modal.reading .ml-ink:nth-child(3)  { transition-delay: 0.22s; }
    #meet-letter-modal.reading .ml-ink:nth-child(4)  { transition-delay: 0.36s; }
    #meet-letter-modal.reading .ml-ink:nth-child(5)  { transition-delay: 0.52s; }
    #meet-letter-modal.reading .ml-ink:nth-child(6)  { transition-delay: 0.66s; }
    #meet-letter-modal.reading .ml-ink:nth-child(7)  { transition-delay: 0.80s; }
    #meet-letter-modal.reading .ml-ink:nth-child(8)  { transition-delay: 0.94s; }
    #meet-letter-modal.reading .ml-ink:nth-child(9)  { transition-delay: 1.08s; }
    #meet-letter-modal.reading .ml-ink:nth-child(10) { transition-delay: 1.22s; }
    #meet-letter-modal.reading .ml-ink:nth-child(11) { transition-delay: 1.36s; }

    .ml-actions {
      display: flex;
      gap: 10px;
      margin-top: 14px;
      opacity: 0;
      transform: translateY(8px);
      transition: opacity 0.45s ease 1.1s, transform 0.45s ease 1.1s;
    }
    #meet-letter-modal.reading .ml-actions { opacity: 1; transform: translateY(0); }
    .ml-btn {
      font: 600 13.5px system-ui, -apple-system, sans-serif;
      min-height: 40px;
      padding: 8px 18px;
      border-radius: 999px;
      cursor: pointer;
      border: 1.5px solid #d4af68;
      background: #14221a;
      color: #fff2d6;
      box-shadow: 0 6px 18px rgba(0,0,0,0.45);
      transition: transform 0.12s ease, background 0.15s ease;
    }
    .ml-btn:hover { background: #1e3326; transform: translateY(-1px); }
    .ml-btn.primary {
      background: linear-gradient(180deg, #276e43 0%, #194d2e 100%);
      border-color: #f0cf88;
      color: #fff8ea;
    }
    .ml-btn.primary:hover { background: linear-gradient(180deg, #2f8250 0%, #1f5f39 100%); }

    @media (max-width: 520px) {
      .ml-paper { padding: 22px 18px 20px 30px; font-size: 18.5px; line-height: 27px; }
      .ml-paper .ml-open { font-size: 27px; }
      .ml-paper .ml-merry { font-size: 25px; }
      .ml-stamp { width: 34px; height: 34px; font-size: 16px; }
    }
  `;
  document.head.appendChild(style);
}

export function createMeetLetterUI(onClose) {
  injectHandwrittenFontsAndStyles();

  const popup = document.createElement('button');
  popup.id = 'meet-gift-popup';
  popup.type = 'button';
  popup.innerHTML = `<span class="mgp-title">🎁 A gift from Meet</span><span class="mgp-sub">click to open the note 💌</span>`;
  document.body.appendChild(popup);

  const modal = document.createElement('div');
  modal.id = 'meet-letter-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Handwritten letter from Meet to Krushali');
  modal.innerHTML = `
    <div class="ml-stage">
      <article class="ml-paper">
        <div class="ml-stamp" aria-hidden="true">M</div>
        <p class="ml-open ml-ink">To Krushali,</p>
        <p class="ml-ink">A Little Something Before You Go... There's something I wanted to say, and I don't think I've ever expressed it properly.</p>
        <p class="ml-ink">Sometimes, people enter our lives without realising how much they end up changing things. And I think you're one of those people.</p>
        <p class="ml-ink">Over time, your friendship has brought quite a few positive changes into my life. You've helped me see certain things differently, experience new moments, and become a little better in ways you might not even notice.</p>
        <p class="ml-ink">I genuinely appreciate that.</p>
        <p class="ml-ink">I don't believe we always realise the impact we have on the people around us. So, here's a small reminder that your presence has made a difference, and I'm grateful our friendship happened.</p>
        <p class="ml-ink">Thank you for being a part of some of the better changes in my life.</p>
        <p class="ml-ink">I hope life gives you back the same kindness and happiness you bring to the people around you.</p>
        <p class="ml-merry ml-ink">Merry Christmas, Krushali.</p>
        <div class="ml-sign ml-ink">With gratitude,<br><strong>Meet</strong></div>
      </article>
      <div class="ml-actions">
        <button type="button" class="ml-btn primary" data-close>Close letter</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  let timer = null;
  const open = () => {
    const name = window.__xmasVisitorName || 'Krushali';
    modal.setAttribute('aria-label', `Handwritten letter from Meet to ${name}`);
    const openEl = modal.querySelector('.ml-open');
    if (openEl) openEl.textContent = `To ${name},`;
    const merryEl = modal.querySelector('.ml-merry');
    if (merryEl) merryEl.textContent = `Merry Christmas, ${name}.`;
    trackEvent('outdoor_letter_opened');
    clearTimeout(timer);
    modal.classList.add('show');
    requestAnimationFrame(() => {
      modal.classList.add('visible');
      timer = setTimeout(() => modal.classList.add('reading'), 60);
    });
  };
  const close = () => {
    clearTimeout(timer);
    modal.classList.remove('visible', 'reading');
    timer = setTimeout(() => {
      modal.classList.remove('show');
      onClose?.();
    }, 340);
  };

  modal.querySelector('[data-close]').addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  const onKey = (e) => { if (e.code === 'Escape' && modal.classList.contains('show')) close(); };
  window.addEventListener('keydown', onKey);

  return {
    popup,
    open,
    isOpen: () => modal.classList.contains('show'),
    dispose() {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
      popup.remove();
      modal.remove();
    },
  };
}
