// Lightweight session & letter-open tracker backed by Next.js + Supabase (/meetpatel-private-work/xmas/track)

const STORAGE_KEY = 'xmas_visitor_session_id';

function getSessionId() {
  try {
    let id = sessionStorage.getItem(STORAGE_KEY);
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
      sessionStorage.setItem(STORAGE_KEY, id);
    }
    return id;
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function getDeviceType() {
  const coarse = typeof matchMedia === 'function' && matchMedia('(any-pointer: coarse)').matches;
  const mobileUA = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  return coarse || mobileUA ? 'Mobile' : 'Desktop';
}

export async function trackEvent(event, payload = {}) {
  try {
    const body = {
      sessionId: getSessionId(),
      event,
      deviceType: getDeviceType(),
      ...payload,
    };
    await fetch('/meetpatel-private-work/xmas/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      keepalive: true,
    });
  } catch {
    // Non-blocking: never interrupt the Christmas experience if offline or unconfigured
  }
}
