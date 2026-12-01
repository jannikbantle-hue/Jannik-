import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { scrollState, scrollToId } from './scroll';
import { site, type ChapterId, type Interest } from '../config/site';

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false,
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return matches;
}

export const usePrefersReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');
export const useFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)');

/** Aktuelles Kapitel (gerundet) – aktualisiert React nur bei Kapitelwechsel. */
export function useChapterIndex() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    let raf = 0;
    let last = -1;
    const tick = () => {
      const i = scrollState.active ? Math.round(scrollState.chapter) : -1;
      if (i !== last) {
        last = i;
        setIndex(i);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return index;
}

const INTEREST_EVENT = 'lead:interest';

/** Navigation zu einem Abschnitt der Startseite – funktioniert von jeder Seite aus. */
export function useSectionNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return useCallback(
    (id: ChapterId, interest?: Interest) => {
      if (interest) window.dispatchEvent(new CustomEvent(INTEREST_EVENT, { detail: interest }));
      if (pathname === '/') scrollToId(id);
      else navigate('/', { state: { scrollTo: id, interest } });
    },
    [navigate, pathname],
  );
}

export function useInterestPreset(onInterest: (i: Interest) => void) {
  useEffect(() => {
    const on = (e: Event) => onInterest((e as CustomEvent<Interest>).detail);
    window.addEventListener(INTEREST_EVENT, on);
    return () => window.removeEventListener(INTEREST_EVENT, on);
  }, [onInterest]);
}

interface Seo {
  title?: string;
  description?: string;
  path?: string;
  type?: 'website' | 'article';
}

function setMeta(selector: string, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    const m = selector.match(/\[(name|property)="([^"]+)"\]/);
    el = document.createElement('meta');
    if (m) el.setAttribute(m[1], m[2]);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

/** Setzt Title, Description, Open Graph und Canonical je Seite. */
export function useSeo({ title, description, path, type = 'website' }: Seo) {
  useEffect(() => {
    const full = title ? `${title} – ${site.name}` : `${site.name} – ${site.tagline}`;
    const desc = description ?? site.description;
    document.title = full;
    setMeta('meta[name="description"]', 'content', desc);
    setMeta('meta[property="og:title"]', 'content', full);
    setMeta('meta[property="og:description"]', 'content', desc);
    setMeta('meta[property="og:type"]', 'content', type);
    const base = site.url || window.location.origin;
    const url = base + (path ?? window.location.pathname);
    setMeta('meta[property="og:url"]', 'content', url);
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;
  }, [title, description, path, type]);
}
