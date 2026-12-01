import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

const KEY = 'tt-consent-v1';

export interface Consent {
  necessary: true;
  /** Externe Inhalte wie die Calendly-Terminbuchung */
  external: boolean;
  decidedAt: string;
}

interface ConsentContext {
  consent: Consent | null;
  bannerOpen: boolean;
  openBanner: () => void;
  save: (external: boolean) => void;
}

const Ctx = createContext<ConsentContext | null>(null);

function read(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Consent) : null;
  } catch {
    return null;
  }
}

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<Consent | null>(null);
  const [bannerOpen, setBannerOpen] = useState(false);

  useEffect(() => {
    const stored = read();
    setConsent(stored);
    setBannerOpen(!stored);
  }, []);

  const save = useCallback((external: boolean) => {
    const next: Consent = { necessary: true, external, decidedAt: new Date().toISOString() };
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* Speicher nicht verfügbar – Auswahl gilt für diese Sitzung */
    }
    setConsent(next);
    setBannerOpen(false);
  }, []);

  const value = useMemo(
    () => ({ consent, bannerOpen, openBanner: () => setBannerOpen(true), save }),
    [consent, bannerOpen, save],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useConsent() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useConsent außerhalb des ConsentProvider');
  return ctx;
}
