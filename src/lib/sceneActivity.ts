// Leave the last frame visible while the browser scrolls or a modal covers the page.
export function watchScene(element: Element, update: (active: boolean) => void, prepare?: () => void) {
  let visible = false;
  let active = false;
  let scrolling = false;
  let timer: number;
  function sync() {
    const next = visible && !document.hidden && !scrolling && !document.querySelector('.wheel-dialog[open]');
    if (active === next) return;
    active = next;
    update(active);
  }
  function scroll() {
    scrolling = true;
    if (active) sync();
    window.clearTimeout(timer);
    timer = window.setTimeout(() => { scrolling = false; sync(); }, 110);
  }
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && prepare) {
      prepare();
      prepare = undefined;
    }
    sync();
  });
  viewport.observe(element);
  window.addEventListener('scroll', scroll, { passive: true });
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('portfolio:menu', sync);
  return () => {
    viewport.disconnect();
    window.clearTimeout(timer);
    window.removeEventListener('scroll', scroll);
    document.removeEventListener('visibilitychange', sync);
    document.removeEventListener('portfolio:menu', sync);
  };
}
