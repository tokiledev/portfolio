// Pointer logic for Social Fame's [data-btn] pill buttons (newsocialfame/tw.js):
// a button leans toward a mouse within 70px, and its letters hop in a wave
// each time the pointer enters it. The styles live in index.css.

const NEAR = 70;

export function installSfButtons() {
  document.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      document.querySelectorAll<HTMLElement>('[data-btn]').forEach((b) => {
        const r = b.getBoundingClientRect();
        const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
        const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
        if (dx < NEAR && dy < NEAR) {
          const cl = (n: number) => Math.max(-1, Math.min(1, n));
          b.style.setProperty('--mx', cl((e.clientX - (r.left + r.width / 2)) / (r.width / 2)).toFixed(3));
          b.style.setProperty('--my', cl((e.clientY - (r.top + r.height / 2)) / (r.height / 2)).toFixed(3));
          b.setAttribute('data-near', '');
        } else if (b.hasAttribute('data-near')) {
          b.removeAttribute('data-near');
          b.style.setProperty('--mx', '0');
          b.style.setProperty('--my', '0');
        }
      });
    },
    { passive: true }
  );

  const timers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
  document.addEventListener('pointerover', (e) => {
    const b = (e.target as Element | null)?.closest?.<HTMLElement>('[data-btn]');
    if (!b || b.contains(e.relatedTarget as Node | null)) return;
    b.removeAttribute('data-wave');
    void b.offsetWidth; // restart the animation
    b.setAttribute('data-wave', '');
    clearTimeout(timers.get(b));
    const chars = b.querySelectorAll('.btn-char').length;
    timers.set(b, setTimeout(() => b.removeAttribute('data-wave'), 442 + 18 * chars + 50));
  });
}
