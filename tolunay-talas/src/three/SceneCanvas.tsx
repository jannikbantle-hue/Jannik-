import { Suspense, lazy, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useMediaQuery, usePrefersReducedMotion } from '../lib/hooks';

const Scene = lazy(() => import('./Scene'));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Fester Hintergrund der gesamten Website. Lädt die 3D-Szene nachgelagert und
 * fällt ohne WebGL oder bei „Bewegung reduzieren“ auf ein statisches Bild zurück.
 */
export default function SceneCanvas() {
  const reduced = usePrefersReducedMotion();
  const small = useMediaQuery('(max-width: 820px)');
  const { pathname } = useLocation();
  const [webgl, setWebgl] = useState(false);

  useEffect(() => setWebgl(hasWebGL()), []);

  const subpage = pathname !== '/';
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bg-ink">
      <div className="static-backdrop absolute inset-0" />
      {webgl && !reduced && (
        <div
          className="absolute inset-0 transition-opacity duration-1000"
          style={{ opacity: subpage ? 0.45 : 1 }}
        >
          <Suspense fallback={null}>
            <Scene lowPower={small} />
          </Suspense>
        </div>
      )}
      <div className="vignette absolute inset-0" />
    </div>
  );
}
