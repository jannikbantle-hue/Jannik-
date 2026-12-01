import Lenis from 'lenis';

/**
 * Gemeinsamer Scroll-Zustand. Wird pro Frame aktualisiert und sowohl von der
 * 3D-Szene (Kameraflug) als auch von UI-Elementen (Kapitelanzeige) gelesen.
 * Bewusst ein veränderliches Objekt statt React-State: kein Re-Render pro Frame.
 */
export const scrollState = {
  /** Fließkomma-Kapitel: 2.4 = 40 % des Wegs von Kapitel 2 zu Kapitel 3 */
  chapter: 0,
  /** true, wenn die aktuelle Seite Kapitel ([data-chapter]) enthält */
  active: false,
  /** 0..1 über die gesamte Seitenhöhe */
  progress: 0,
  velocity: 0,
  pointerX: 0,
  pointerY: 0,
};

let lenis: Lenis | null = null;
let rafId = 0;
let lastY = 0;

function measure() {
  const els = document.querySelectorAll<HTMLElement>('[data-chapter]');
  const max = document.documentElement.scrollHeight - window.innerHeight;
  scrollState.progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  if (!els.length) {
    scrollState.active = false;
    return;
  }
  scrollState.active = true;
  const mid = window.innerHeight / 2;
  const centers: number[] = [];
  els.forEach((el) => {
    const r = el.getBoundingClientRect();
    centers.push(r.top + r.height / 2);
  });
  const n = centers.length;
  let value = n - 1;
  if (mid <= centers[0]) value = 0;
  else {
    for (let i = 0; i < n - 1; i++) {
      if (mid >= centers[i] && mid < centers[i + 1]) {
        value = i + (mid - centers[i]) / (centers[i + 1] - centers[i]);
        break;
      }
    }
  }
  scrollState.chapter = value;
}

export function startScroll(reducedMotion: boolean) {
  stopScroll();
  if (!reducedMotion) {
    lenis = new Lenis({ duration: 1.25, smoothWheel: true, wheelMultiplier: 0.9 });
  }
  lastY = window.scrollY;
  const loop = (time: number) => {
    lenis?.raf(time);
    const y = window.scrollY;
    const v = y - lastY;
    lastY = y;
    scrollState.velocity += (v - scrollState.velocity) * 0.2;
    measure();
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  const onPointer = (e: PointerEvent) => {
    scrollState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    scrollState.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });
  cleanupPointer = () => window.removeEventListener('pointermove', onPointer);
}
let cleanupPointer: (() => void) | null = null;

export function stopScroll() {
  cancelAnimationFrame(rafId);
  lenis?.destroy();
  lenis = null;
  cleanupPointer?.();
  cleanupPointer = null;
}

export function scrollToId(id: string, immediate = false) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { immediate, duration: 2.2, offset: 0 });
  else el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth', block: 'start' });
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
}

export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop();
  else lenis?.start();
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}
