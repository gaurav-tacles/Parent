import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  buildProfileForTier,
  detectInitialQuality,
  type EarthQualityProfile,
  type QualityTier,
} from '@/lib/earth/quality';
import {
  earthAtmosphereFragmentShader,
  earthAtmosphereVertexShader,
  earthCloudFragmentShader,
  earthCloudVertexShader,
  earthSurfaceFragmentShader,
  earthSurfaceVertexShader,
} from '@/lib/earth/shaders';

export interface EarthGlobeProps {
  corridorId?: string;
  hintId?: string;
}

interface CorridorMetrics {
  centerX: number;
  docCenterY: number;
  size: number;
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
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let isDragging = false;
    let inBackgroundState = false;
    let isTabVisible = !document.hidden;
    let resumeTimeout: number | null = null;

    const motionQuery =
      typeof window !== 'undefined'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let prefersReducedMotion = Boolean(motionQuery?.matches);

    // Default metrics before corridor measurement
    let metrics: CorridorMetrics = {
      centerX: window.innerWidth / 2,
      docCenterY: Math.min(window.innerHeight * 0.48, 380),
      size: window.innerWidth < 768 ? 256 : window.innerWidth < 1200 ? 350 : 410,
    };

    const measureCorridor = () => {
      const corridor = document.getElementById(corridorId);
      if (!corridor) return;
      const rect = corridor.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const vw = window.innerWidth;
      const baseSize =
        vw < 640
          ? Math.min(256, rect.width)
          : vw < 1024
            ? Math.min(300, rect.width)
            : vw < 1280
              ? Math.min(350, rect.width)
              : Math.min(410, rect.width);

      metrics = {
        centerX: rect.left + rect.width / 2,
        docCenterY: rect.top + window.scrollY + rect.height / 2 - 14,
        size: Math.round(baseSize),
      };

      stage.style.width = `${metrics.size}px`;
      stage.style.height = `${metrics.size}px`;

      if (renderer && camera) {
        camera.aspect = 1;
        camera.updateProjectionMatrix();
        renderer.setSize(metrics.size, metrics.size, false);
      }
    };

    const updateHint = (text: string, visible: boolean) => {
      const hintEl = document.getElementById(hintId);
      if (!hintEl) return;
      hintEl.textContent = text;
      hintEl.style.opacity = visible ? '1' : '0';
    };

    const updateScrollTransform = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const transitionDistance = vw < 768 ? 340 : 440;
      const t = Math.min(Math.max(scrollY / transitionDistance, 0), 1);
      // Smoothstep interpolation
      const easeT = t * t * (3 - 2 * t);

      const heroViewportY = metrics.docCenterY - scrollY * 0.55;
      const bgViewportX = vw * 0.5;
      const bgViewportY = vh * 0.5;

      const currentX = metrics.centerX * (1 - easeT) + bgViewportX * easeT;
      const currentY = heroViewportY * (1 - easeT) + bgViewportY * easeT;
      const scale = 1 + 0.24 * easeT;
      const opacity = 1 - 0.62 * easeT;

      const half = metrics.size / 2;
      stage.style.transform = `translate3d(${(currentX - half).toFixed(1)}px, ${(currentY - half).toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      stage.style.opacity = opacity.toFixed(3);

      const shouldDisablePointer = t > 0.25;
      if (shouldDisablePointer !== inBackgroundState) {
        inBackgroundState = shouldDisablePointer;
        setInBackground(shouldDisablePointer);
        stage.style.pointerEvents = shouldDisablePointer ? 'none' : 'auto';
        stage.style.touchAction = shouldDisablePointer ? 'auto' : 'none';
        if (shouldDisablePointer) {
          isDragging = false;
          if (document.activeElement === stage) {
            stage.blur();
          }
          updateHint('Drag or use arrow keys to rotate', false);
        } else {
          updateHint('Drag or use arrow keys to rotate', true);
        }
      }
    };

    const activateFallback = () => {
      if (disposed) return;
      setFallbackActive(true);
    };

    const attachFallbackMode = () => {
      measureCorridor();
      updateScrollTransform();
      activateFallback();

      const onFallbackResize = () => {
        measureCorridor();
        updateScrollTransform();
      };
      const corridorEl = document.getElementById(corridorId);
      const ro =
        typeof ResizeObserver !== 'undefined' && corridorEl
          ? new ResizeObserver(onFallbackResize)
          : null;
      if (ro && corridorEl) ro.observe(corridorEl);

      window.addEventListener('scroll', updateScrollTransform, { passive: true });
      window.addEventListener('resize', onFallbackResize, { passive: true });

      return () => {
        disposed = true;
        ro?.disconnect();
        window.removeEventListener('scroll', updateScrollTransform);
        window.removeEventListener('resize', onFallbackResize);
      };
    };

    // Probe WebGL2/WebGL support before instantiating Three.js to avoid noisy internal console errors
    const probeCanvas = document.createElement('canvas');
    const probeGl =
      probeCanvas.getContext('webgl2', { alpha: true }) ||
      probeCanvas.getContext('webgl', { alpha: true });

    if (!probeGl) {
      return attachFallbackMode();
    }

    // Initialize WebGL renderer with resilient error handling
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return attachFallbackMode();
    }

    const scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    camera.position.set(0, 0, 4.05);

    measureCorridor();

    let qualityProfile: EarthQualityProfile = detectInitialQuality(
      renderer,
      window.innerWidth
    );

    const applyRendererQuality = (profile: EarthQualityProfile) => {
      if (!renderer) return;
      const dpr = Math.min(window.devicePixelRatio || 1, profile.maxPixelRatio);
      renderer.setPixelRatio(dpr);
      renderer.setSize(metrics.size, metrics.size, false);
    };

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setClearColor(0x000000, 0);
    applyRendererQuality(qualityProfile);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.borderRadius = '9999px';
    mount.appendChild(canvas);

    // Solar direction from upper-left-front (matches reference Earth lighting)
    const sunDir = new THREE.Vector3(-0.78, 0.34, 0.52).normalize();

    const earthGroup = new THREE.Group();
    earthGroup.rotation.z = THREE.MathUtils.degToRad(23.44);
    earthGroup.rotation.x = THREE.MathUtils.degToRad(10);
    scene.add(earthGroup);

    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [];
    const texturesToDispose: THREE.Texture[] = [];

    const earthGeo = new THREE.SphereGeometry(
      1,
      qualityProfile.segments,
      qualityProfile.segments
    );
    geometriesToDispose.push(earthGeo);

    // 1x1 neutral fallback data texture until async maps finish loading
    const placeholderTex = new THREE.DataTexture(
      new Uint8Array([42, 74, 108, 255]),
      1,
      1
    );
    placeholderTex.needsUpdate = true;
    texturesToDispose.push(placeholderTex);

    const earthUniforms = {
      uDayMap: { value: placeholderTex as THREE.Texture },
      uNormalMap: { value: placeholderTex as THREE.Texture },
      uSpecularMap: { value: placeholderTex as THREE.Texture },
      uLightsMap: { value: placeholderTex as THREE.Texture },
      uCloudMap: { value: placeholderTex as THREE.Texture },
      uSunDir: { value: sunDir },
      uCloudOffset: { value: 0 },
      uHasNormal: { value: 0 },
      uHasSpecular: { value: 0 },
      uHasLights: { value: 0 },
      uHasClouds: { value: 0 },
      uEnableCloudShadow: { value: qualityProfile.enableCloudShadow ? 1 : 0 },
    };

    const earthMat = new THREE.ShaderMaterial({
      uniforms: earthUniforms,
      vertexShader: earthSurfaceVertexShader,
      fragmentShader: earthSurfaceFragmentShader,
    });
    materialsToDispose.push(earthMat);

    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    // Orient Americas + Atlantic sunlit on left-center and Europe/Africa along evening terminator
    earthMesh.rotation.y = -0.35;
    earthGroup.add(earthMesh);

    const cloudGeo = new THREE.SphereGeometry(
      1.014,
      qualityProfile.segments,
      qualityProfile.segments
    );
    geometriesToDispose.push(cloudGeo);

    const cloudUniforms = {
      uCloudMap: { value: placeholderTex as THREE.Texture },
      uSunDir: { value: sunDir },
    };

    const cloudMat = new THREE.ShaderMaterial({
      uniforms: cloudUniforms,
      vertexShader: earthCloudVertexShader,
      fragmentShader: earthCloudFragmentShader,
      transparent: true,
      depthWrite: false,
    });
    materialsToDispose.push(cloudMat);

    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    cloudMesh.rotation.y = -0.24;
    earthGroup.add(cloudMesh);

    const atmosGeo = new THREE.SphereGeometry(
      1.076,
      Math.min(64, qualityProfile.segments),
      Math.min(64, qualityProfile.segments)
    );
    geometriesToDispose.push(atmosGeo);

    const atmosMat = new THREE.ShaderMaterial({
      uniforms: {
        uSunDir: { value: sunDir },
      },
      vertexShader: earthAtmosphereVertexShader,
      fragmentShader: earthAtmosphereFragmentShader,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    materialsToDispose.push(atmosMat);

    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    scene.add(atmosMesh);

    let lastTime = performance.now();

    const renderOnce = () => {
      if (disposed || !renderer || !camera) return;
      earthUniforms.uCloudOffset.value =
        (earthMesh.rotation.y - cloudMesh.rotation.y) / (Math.PI * 2);
      renderer.render(scene, camera);
    };

    const scheduleNextFrame = () => {
      if (!disposed && isTabVisible && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    // Load NASA Visible Earth textures with quality tier & resilience
    const loader = new THREE.TextureLoader();

    const loadTex = (
      url: string,
      options: { srgb?: boolean; repeatS?: boolean },
      onLoad: (tex: THREE.Texture) => void,
      onError?: () => void
    ) => {
      loader.load(
        url,
        (tex) => {
          if (disposed) {
            tex.dispose();
            return;
          }
          if (options.srgb) {
            tex.colorSpace = THREE.SRGBColorSpace;
          }
          if (options.repeatS) {
            tex.wrapS = THREE.RepeatWrapping;
          }
          tex.anisotropy = qualityProfile.anisotropy;
          tex.needsUpdate = true;
          texturesToDispose.push(tex);
          onLoad(tex);
          renderOnce();
        },
        undefined,
        () => {
          onError?.();
        }
      );
    };

    loadTex(
      qualityProfile.textures.color,
      { srgb: true },
      (tex) => {
        earthUniforms.uDayMap.value = tex;
      },
      () => {
        // Primary color texture failure activates static fallback
        activateFallback();
      }
    );

    if (qualityProfile.enableNormalMap) {
      loadTex(qualityProfile.textures.normal, {}, (tex) => {
        earthUniforms.uNormalMap.value = tex;
        earthUniforms.uHasNormal.value = 1;
      });
    }

    loadTex(qualityProfile.textures.specular, {}, (tex) => {
      earthUniforms.uSpecularMap.value = tex;
      earthUniforms.uHasSpecular.value = 1;
    });

    loadTex(qualityProfile.textures.lights, { srgb: true }, (tex) => {
      earthUniforms.uLightsMap.value = tex;
      earthUniforms.uHasLights.value = 1;
    });

    loadTex(qualityProfile.textures.clouds, { repeatS: true }, (tex) => {
      earthUniforms.uCloudMap.value = tex;
      earthUniforms.uHasClouds.value = 1;
      cloudUniforms.uCloudMap.value = tex;
    });

    // Pointer drag + natural inertia + smooth resume
    let lastX = 0;
    let lastY = 0;
    let baseAutoVelY = prefersReducedMotion ? 0 : 0.068; // calm ~92s per rotation
    let velY = baseAutoVelY;
    let velX = 0;
    let autoResumeAllowed = !prefersReducedMotion;

    const handlePointerDown = (e: PointerEvent) => {
      if (inBackgroundState) return;
      e.preventDefault();
      isDragging = true;
      autoResumeAllowed = false;
      if (resumeTimeout !== null) {
        window.clearTimeout(resumeTimeout);
        resumeTimeout = null;
      }
      lastX = e.clientX;
      lastY = e.clientY;
      updateHint('Exploring the Earth · Release to resume', true);
      scheduleNextFrame();
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture errors on synthetic events
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging || inBackgroundState) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      const sensitivity = metrics.size < 320 ? 0.0075 : 0.0055;
      const rotDeltaY = dx * sensitivity;
      const rotDeltaX = dy * sensitivity * 0.65;

      earthMesh.rotation.y += rotDeltaY;
      cloudMesh.rotation.y += rotDeltaY * 1.03;
      earthGroup.rotation.x = THREE.MathUtils.clamp(
        earthGroup.rotation.x + rotDeltaX,
        -0.48,
        0.48
      );

      // Instantaneous angular velocity for inertia on release
      velY = THREE.MathUtils.clamp(rotDeltaY * 42, -2.6, 2.6);
      velX = THREE.MathUtils.clamp(rotDeltaX * 36, -1.5, 1.5);
    };

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      if (!prefersReducedMotion) {
        if (resumeTimeout !== null) window.clearTimeout(resumeTimeout);
        resumeTimeout = window.setTimeout(() => {
          autoResumeAllowed = true;
          if (!inBackgroundState) {
            updateHint('Drag or use arrow keys to rotate', true);
          }
          scheduleNextFrame();
        }, 1200);
      } else {
        updateHint('Drag or use arrow keys to rotate', true);
      }
    };

    // Keyboard rotation support when focused in hero mode
    const handleKeyDown = (e: KeyboardEvent) => {
      if (inBackgroundState) return;
      const step = 0.09;
      let handled = true;
      if (e.key === 'ArrowLeft') {
        earthMesh.rotation.y -= step;
        cloudMesh.rotation.y -= step * 1.03;
      } else if (e.key === 'ArrowRight') {
        earthMesh.rotation.y += step;
        cloudMesh.rotation.y += step * 1.03;
      } else if (e.key === 'ArrowUp') {
        earthGroup.rotation.x = THREE.MathUtils.clamp(earthGroup.rotation.x - step * 0.6, -0.48, 0.48);
      } else if (e.key === 'ArrowDown') {
        earthGroup.rotation.x = THREE.MathUtils.clamp(earthGroup.rotation.x + step * 0.6, -0.48, 0.48);
      } else {
        handled = false;
      }
      if (handled) {
        e.preventDefault();
        renderOnce();
      }
    };

    stage.addEventListener('pointerdown', handlePointerDown);
    stage.addEventListener('pointermove', handlePointerMove);
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    window.addEventListener('pointerup', endDrag);
    stage.addEventListener('keydown', handleKeyDown);

    // WebGL context loss & restoration handling
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      activateFallback();
    };

    const handleContextRestored = () => {
      if (disposed || !renderer) return;
      setFallbackActive(false);
      applyRendererQuality(qualityProfile);
      renderOnce();
      scheduleNextFrame();
    };

    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    // Adaptive frame-time governor (steps down DPR/cloud shadow if sustained < 30 FPS)
    let slowFrameCount = 0;
    let totalSampledFrames = 0;
    const stepDownQuality = () => {
      const nextTier: QualityTier | null =
        qualityProfile.tier === 'high'
          ? 'medium'
          : qualityProfile.tier === 'medium'
            ? 'low'
            : null;
      if (!nextTier) return;
      qualityProfile = buildProfileForTier(
        nextTier,
        renderer?.capabilities.getMaxAnisotropy() || 4
      );
      applyRendererQuality(qualityProfile);
      earthUniforms.uEnableCloudShadow.value = qualityProfile.enableCloudShadow ? 1 : 0;
    };

    // Scroll, Resize, Font-load, Reduced-Motion & Tab Visibility handlers
    const handleResize = () => {
      measureCorridor();
      updateScrollTransform();
      renderOnce();
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      baseAutoVelY = prefersReducedMotion ? 0 : 0.068;
      autoResumeAllowed = !prefersReducedMotion;
      if (prefersReducedMotion) {
        velY = 0;
        velX = 0;
        renderOnce();
      } else {
        scheduleNextFrame();
      }
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && !disposed && !rafId) {
        scheduleNextFrame();
      } else if (!isTabVisible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const corridorEl = document.getElementById(corridorId);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && corridorEl
        ? new ResizeObserver(handleResize)
        : null;
    if (resizeObserver && corridorEl) {
      resizeObserver.observe(corridorEl);
    }

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) {
          handleResize();
        }
      });
    }

    window.addEventListener('scroll', updateScrollTransform, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery?.addEventListener('change', handleMotionChange);

    // Initial placement & first frame
    updateScrollTransform();
    renderOnce();

    function renderFrame(now: number) {
      rafId = 0;
      if (disposed || !isTabVisible || !renderer || !camera) return;

      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05); // clamp large spikes on tab resume

      // Adaptive performance monitor during first ~180 frames
      if (!prefersReducedMotion && totalSampledFrames < 180 && rawDt > 0) {
        totalSampledFrames++;
        if (rawDt > 0.036) {
          slowFrameCount++;
          if (slowFrameCount >= 18) {
            stepDownQuality();
            slowFrameCount = 0;
          }
        }
      }

      if (!isDragging) {
        earthMesh.rotation.y += velY * dt;
        const cloudExtraDrift = prefersReducedMotion ? 0 : 0.015;
        cloudMesh.rotation.y += (velY + cloudExtraDrift) * dt;
        earthGroup.rotation.x = THREE.MathUtils.clamp(
          earthGroup.rotation.x + velX * dt,
          -0.48,
          0.48
        );

        // Exponential decay for drag inertia & smooth blend back to auto-rotation
        const damping = Math.exp(-3.2 * dt);
        velX *= damping;
        const targetVelY = autoResumeAllowed ? baseAutoVelY : 0;
        velY = targetVelY + (velY - targetVelY) * damping;
      }

      renderOnce();

      // When reduced-motion is enabled and inertia has settled, stop RAF loop to save GPU/battery
      const inertiaSettled =
        Math.abs(velY) < 0.0002 && Math.abs(velX) < 0.0002;
      if (prefersReducedMotion && !isDragging && inertiaSettled) {
        velY = 0;
        velX = 0;
        return;
      }

      rafId = requestAnimationFrame(renderFrame);
    }

    if (!prefersReducedMotion) {
      scheduleNextFrame();
    }

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (resumeTimeout !== null) window.clearTimeout(resumeTimeout);

      resizeObserver?.disconnect();
      window.removeEventListener('scroll', updateScrollTransform);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointerup', endDrag);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery?.removeEventListener('change', handleMotionChange);

      stage.removeEventListener('pointerdown', handlePointerDown);
      stage.removeEventListener('pointermove', handlePointerMove);
      stage.removeEventListener('pointerup', endDrag);
      stage.removeEventListener('pointercancel', endDrag);
      stage.removeEventListener('keydown', handleKeyDown);

      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      texturesToDispose.forEach((t) => t.dispose());

      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === mount) {
          mount.removeChild(renderer.domElement);
        }
      }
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
        <div
          id="earth-fallback"
          className={`${
            fallbackActive ? 'block' : 'hidden'
          } absolute inset-0 rounded-full overflow-hidden earth-fallback-atmosphere bg-deep-charcoal pointer-events-none`}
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
      </div>
    </div>
  );
};
