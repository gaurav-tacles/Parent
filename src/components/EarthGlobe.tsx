import React, { useEffect, useRef, useState } from 'react';

export interface EarthGlobeProps {
  corridorId?: string;
  hintId?: string;
}

export const EarthGlobe: React.FC<EarthGlobeProps> = ({
  corridorId = 'earth-hero-corridor',
  hintId = 'earth-interaction-hint',
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);
  const [inBackground, setInBackground] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const mount = mountRef.current;
    if (!stage || !mount) return;

    let disposed = false;
    let runtimeCleanup: (() => void) | null = null;
    let fallbackCleanup: (() => void) | null = null;

    const attachFallbackMode = () => {
      let inBg = false;
      const updatePosition = () => {
        const corridor = document.getElementById(corridorId);
        const rect = corridor?.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const size =
          rect && rect.width > 0
            ? Math.round(
                vw < 640
                  ? Math.min(256, rect.width)
                  : vw < 1024
                    ? Math.min(300, rect.width)
                    : vw < 1280
                      ? Math.min(350, rect.width)
                      : Math.min(410, rect.width)
              )
            : vw < 768
              ? 256
              : vw < 1200
                ? 350
                : 410;
        const centerX = rect && rect.width > 0 ? rect.left + rect.width / 2 : vw / 2;
        const docCenterY =
          rect && rect.height > 0
            ? rect.top + window.scrollY + rect.height / 2 - 14
            : Math.min(vh * 0.48, 380);

        stage.style.width = `${size}px`;
        stage.style.height = `${size}px`;

        const scrollY = window.scrollY || window.pageYOffset || 0;
        const transitionDistance = vw < 768 ? 340 : 440;
        const t = Math.min(Math.max(scrollY / transitionDistance, 0), 1);
        const easeT = t * t * (3 - 2 * t);
        const heroViewportY = docCenterY - scrollY * 0.55;
        const currentX = centerX * (1 - easeT) + (vw * 0.5) * easeT;
        const currentY = heroViewportY * (1 - easeT) + (vh * 0.5) * easeT;
        const scale = 1 + 0.24 * easeT;
        const opacity = 1 - 0.62 * easeT;
        const half = size / 2;

        stage.style.transform = `translate3d(${(currentX - half).toFixed(1)}px, ${(currentY - half).toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        stage.style.opacity = opacity.toFixed(3);

        const nextBg = t > 0.25;
        if (nextBg !== inBg) {
          inBg = nextBg;
          setInBackground(nextBg);
          stage.style.pointerEvents = nextBg ? 'none' : 'auto';
          stage.style.touchAction = nextBg ? 'auto' : 'none';
        }
      };

      updatePosition();
      setFallbackActive(true);

      const corridorEl = document.getElementById(corridorId);
      const ro =
        typeof ResizeObserver !== 'undefined' && corridorEl
          ? new ResizeObserver(updatePosition)
          : null;
      if (ro && corridorEl) ro.observe(corridorEl);

      window.addEventListener('scroll', updatePosition, { passive: true });
      window.addEventListener('resize', updatePosition, { passive: true });

      fallbackCleanup = () => {
        ro?.disconnect();
        window.removeEventListener('scroll', updatePosition);
        window.removeEventListener('resize', updatePosition);
      };
    };

    // Probe WebGL2/WebGL before dynamically importing Three.js so non-WebGL browsers skip 3D bundle downloads
    const probeCanvas = document.createElement('canvas');
    const probeGl =
      probeCanvas.getContext('webgl2', { alpha: true }) ||
      probeCanvas.getContext('webgl', { alpha: true });

    if (!probeGl) {
      attachFallbackMode();
      return () => {
        disposed = true;
        fallbackCleanup?.();
      };
    }

    import('@/lib/earth/globeRuntime')
      .then(({ mountEarthWebGL }) => {
        if (disposed) return;
        runtimeCleanup = mountEarthWebGL({
          stage,
          mount,
          corridorId,
          hintId,
          onFallbackChange: (active) => {
            if (!disposed) setFallbackActive(active);
          },
          onBackgroundChange: (bg) => {
            if (!disposed) setInBackground(bg);
          },
        });
      })
      .catch(() => {
        if (!disposed) attachFallbackMode();
      });

    return () => {
      disposed = true;
      runtimeCleanup?.();
      fallbackCleanup?.();
    };
  }, [corridorId, hintId]);

  return (
    <div
      id="earth-persistent-layer"
      data-globe-engine={fallbackActive ? 'static-fallback' : 'threejs-webgl'}
      data-globe-state={inBackground ? 'background' : 'hero'}
      className={`fixed inset-0 ${
        inBackground ? 'z-10' : 'z-[25]'
      } pointer-events-none overflow-hidden`}
      aria-hidden={inBackground}
    >
      <div
        ref={stageRef}
        id="earth-stage"
        role="img"
        tabIndex={inBackground ? -1 : 0}
        aria-roledescription="interactive 3D globe"
        aria-label="Interactive 3D photorealistic Earth globe. Drag or use arrow keys to rotate."
        className="earth-sphere-stage pointer-events-auto absolute left-0 top-0 rounded-full cursor-grab active:cursor-grabbing select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        style={{ width: '410px', height: '410px', opacity: 1 }}
      >
        <div
          ref={mountRef}
          id="earth-webgl-mount"
          className={`w-full h-full relative rounded-full ${fallbackActive ? 'hidden' : 'block'}`}
        />
        {fallbackActive && (
          <div
            id="earth-fallback"
            className="block absolute inset-0 rounded-full overflow-hidden earth-fallback-atmosphere bg-deep-charcoal pointer-events-none"
          >
            <img
              src="/images/earth-fallback.png"
              alt="Photorealistic Earth from space"
              width={520}
              height={520}
              className="w-full h-full object-cover rounded-full"
              draggable={false}
            />
            <div className="earth-fallback-terminator absolute inset-0 rounded-full" />
          </div>
        )}
      </div>
    </div>
  );
};
