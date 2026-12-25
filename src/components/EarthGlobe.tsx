import React, { useEffect, useRef, useState } from 'react';

export interface EarthGlobeProps {
  corridorId?: string;
}

export const EarthGlobe: React.FC<EarthGlobeProps> = ({
  corridorId = 'earth-hero-corridor',
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);
  const [inBackground, setInBackground] = useState(false);
  const [assetsReady, setAssetsReady] = useState(false);
  const [skeletonMounted, setSkeletonMounted] = useState(true);

  useEffect(() => {
    if (!assetsReady && !fallbackActive) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (fallbackActive || prefersReducedMotion) {
      setSkeletonMounted(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setSkeletonMounted(false);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [assetsReady, fallbackActive]);

  useEffect(() => {
    const stage = stageRef.current;
    const mount = mountRef.current;
    if (!stage || !mount) return;

    let disposed = false;
    let fallbackAttached = false;
    let runtimeCleanup: (() => void) | null = null;
    let fallbackCleanup: (() => void) | null = null;

    const attachFallbackMode = () => {
      if (disposed || fallbackAttached) return;
      fallbackAttached = true;
      let inBg: boolean | null = null;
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
        }
        stage.style.pointerEvents = 'none';
        stage.style.touchAction = 'auto';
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

    const handleFatalFallback = () => {
      if (disposed) return;
      runtimeCleanup = null;
      attachFallbackMode();
    };

    // Probe WebGL2/WebGL before dynamically importing Three.js and immediately release the probe context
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

    probeCanvas.addEventListener('webglcontextlost', (event) => event.preventDefault(), {
      once: true,
    });
    probeGl.getExtension('WEBGL_lose_context')?.loseContext();
    probeCanvas.width = 0;
    probeCanvas.height = 0;

    import('@/lib/earth/globeRuntime')
      .then(({ mountEarthWebGL }) => {
        if (disposed) return;
        const cleanup = mountEarthWebGL({
          stage,
          mount,
          corridorId,
          onFallbackChange: (active) => {
            if (!disposed) setFallbackActive(active);
          },
          onFatalFallback: handleFatalFallback,
          onBackgroundChange: (bg) => {
            if (!disposed) setInBackground(bg);
          },
          onPrimaryTextureReady: () => {
            if (!disposed) setAssetsReady(true);
          },
        });
        if (!fallbackAttached) {
          runtimeCleanup = cleanup;
        }
      })
      .catch(() => {
        if (!disposed) attachFallbackMode();
      });

    return () => {
      disposed = true;
      runtimeCleanup?.();
      fallbackCleanup?.();
    };
  }, [corridorId]);

  // Synchronize interactive accessibility and pointer/touch state across WebGL and fallback modes
  useEffect(() => {
    const stage = stageRef.current;
    if (stage) {
      if (fallbackActive && document.activeElement === stage) {
        stage.blur();
      }
      const nonInteractive = fallbackActive || inBackground;
      stage.style.pointerEvents = nonInteractive ? 'none' : 'auto';
      stage.style.touchAction = nonInteractive ? 'auto' : 'none';
    }
  }, [fallbackActive, inBackground]);

  const isInteractive = !fallbackActive;
  const isLoadingWebGL = isInteractive && !assetsReady;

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
        role={isInteractive ? 'img' : undefined}
        tabIndex={isInteractive ? (inBackground ? -1 : 0) : undefined}
        aria-roledescription={isInteractive ? 'interactive 3D globe' : undefined}
        aria-label={
          isInteractive
            ? 'Interactive 3D photorealistic Earth globe'
            : undefined
        }
        aria-busy={isLoadingWebGL ? true : undefined}
        className={`earth-sphere-stage absolute left-0 top-0 rounded-full select-none ${
          isInteractive
            ? 'pointer-events-auto cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary'
            : 'pointer-events-none cursor-default'
        }`}
        style={{ width: '410px', height: '410px', opacity: 1 }}
      >
        {skeletonMounted && isInteractive && (
          <div
            id="earth-skeleton"
            aria-hidden="true"
            className={`absolute inset-0 rounded-full border border-outline skeleton-shimmer earth-stage-ready pointer-events-none ${
              assetsReady ? 'opacity-0' : 'opacity-100'
            }`}
          />
        )}
        <div
          ref={mountRef}
          id="earth-webgl-mount"
          className={`w-full h-full relative rounded-full earth-stage-ready ${
            fallbackActive ? 'hidden' : 'block'
          } ${assetsReady ? 'opacity-100' : 'opacity-0'}`}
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
            <div className="earth-fallback-terminator absolute inset-0 rounded-full" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
};
