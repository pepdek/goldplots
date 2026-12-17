// GA4 with consent. Nothing from Google loads until the visitor clicks "Accept".
// Declining is one click, same size and style as accepting.
import { GA4_ID } from '../config/site';

const KEY = 'gp_consent';
type Choice = 'granted' | 'denied';

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

function read(): Choice | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}

function write(v: Choice) {
  try {
    localStorage.setItem(KEY, v);
  } catch {
    /* storage unavailable: the choice lasts for this page only */
  }
}

let loaded = false;
let sessionChoice: Choice | null = null;

function loadGa() {
  if (loaded || !GA4_ID) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA4_ID);
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`;
  document.head.appendChild(s);
}

function consented(): boolean {
  return (sessionChoice ?? read()) === 'granted';
}

/** Send a GA4 event, only if analytics is configured and the visitor accepted. */
export function track(name: 'view_item' | 'begin_checkout' | 'purchase' | 'waitlist_signup', params: Record<string, unknown> = {}) {
  if (!GA4_ID || !consented()) return;
  loadGa();
  window.gtag('event', name, params);
}

export function initConsent() {
  const banner = document.getElementById('consent');
  if (!banner || !GA4_ID) return; // no analytics configured => no banner needed
  const show = () => {
    banner.hidden = false;
  };
  const choose = (v: Choice) => {
    sessionChoice = v;
    write(v);
    banner.hidden = true;
    if (v === 'granted') loadGa();
    else if (loaded) {
      // Already loaded this page: stop further collection and reload clean.
      location.reload();
    }
  };
  banner.querySelector('[data-consent="accept"]')?.addEventListener('click', () => choose('granted'));
  banner.querySelector('[data-consent="decline"]')?.addEventListener('click', () => choose('denied'));
  document.querySelectorAll('[data-consent-open]').forEach((b) => b.addEventListener('click', show));
  const c = read();
  if (c === 'granted') loadGa();
  else if (c === null) show();
}
