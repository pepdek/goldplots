// Accessible slide-out drawers (cart, mobile menu): focus trap, Esc to close,
// focus returns to the control that opened it.
let lastTrigger: HTMLElement | null = null;

const focusables = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])')].filter(
    (el) => el.offsetParent !== null,
  );

export function openDrawer(id: string, trigger?: HTMLElement | null) {
  const d = document.getElementById(id);
  if (!d) return false;
  lastTrigger = trigger ?? (document.activeElement as HTMLElement | null);
  d.classList.add('is-open');
  document.body.classList.add('is-locked');
  document.querySelectorAll(`[aria-controls="${id}"]`).forEach((b) => b.setAttribute('aria-expanded', 'true'));
  requestAnimationFrame(() => d.querySelector<HTMLElement>('[data-drawer-close]:not(.drawer__scrim)')?.focus());
  return true;
}

export function closeDrawer(d: HTMLElement) {
  d.classList.remove('is-open');
  document.body.classList.remove('is-locked');
  document.querySelectorAll(`[aria-controls="${d.id}"]`).forEach((b) => b.setAttribute('aria-expanded', 'false'));
  lastTrigger?.focus();
}

export function initDrawers() {
  document.querySelectorAll<HTMLElement>('[data-drawer-open]').forEach((el) =>
    el.addEventListener('click', (e) => {
      if (openDrawer(el.dataset.drawerOpen!, el)) e.preventDefault();
    }),
  );
  document.querySelectorAll<HTMLElement>('[data-drawer]').forEach((d) => {
    d.querySelectorAll('[data-drawer-close]').forEach((c) => c.addEventListener('click', () => closeDrawer(d)));
    d.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDrawer(d);
      if (e.key !== 'Tab') return;
      const f = focusables(d.querySelector('.drawer__panel')!);
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  });
}
