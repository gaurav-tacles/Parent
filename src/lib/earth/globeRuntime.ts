import {
  ACESFilmicToneMapping,
  BackSide,
  DataTexture,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  MathUtils,
  Mesh,
  PerspectiveCamera,
  RepeatWrapping,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TextureLoader,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
  type Texture,
} from 'three';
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

export interface EarthRuntimeOptions {
  stage: HTMLDivElement;
  mount: HTMLDivElement;
  corridorId: string;
  onFallbackChange: (active: boolean) => void;
  onFatalFallback: () => void;
  onBackgroundChange: (inBackground: boolean) => void;
  onPrimaryTextureReady?: () => void;
}

interface CorridorMetrics {
  centerX: number;
  docCenterY: number;
  size: number;
}

/**
 * Mounts and manages the interactive Three.js WebGL Earth runtime inside the provided stage/mount containers.
 * Separated into a dynamic runtime module so Three.js is excluded when WebGL is unavailable and loaded off the critical shell.
 */
export function mountEarthWebGL(options: EarthRuntimeOptions): () => void {
  const {
    stage,
    mount,
    corridorId,
    onFallbackChange,
    onFatalFallback,
    onBackgroundChange,
    onPrimaryTextureReady,
  } = options;

  let disposed = false;
  let rafId = 0;
  let runtimeCleanup: (() => void) | null = null;
  let fatalTextureFailure = false;
  let renderer: WebGLRenderer | null = null;
  let camera: PerspectiveCamera | null = null;
  let isDragging = false;
  let inBackgroundState = false;
  let isTabVisible = !document.hidden;
  let resumeTimeout: number | null = null;

  const motionQuery =
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
  let prefersReducedMotion = Boolean(motionQuery?.matches);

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

  const updateScrollTransform = () => {
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const transitionDistance = vw < 768 ? 340 : 440;
    const t = Math.min(Math.max(scrollY / transitionDistance, 0), 1);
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
      onBackgroundChange(shouldDisablePointer);
      stage.style.pointerEvents = shouldDisablePointer ? 'none' : 'auto';
      stage.style.touchAction = shouldDisablePointer ? 'auto' : 'none';
      if (shouldDisablePointer) {
        isDragging = false;
        if (document.activeElement === stage) {
          stage.blur();
        }
      }
    }
  };

  const activateFallback = () => {
    if (disposed) return;
    onFallbackChange(true);
  };

  const activateFatalTextureFallback = () => {
    if (disposed || fatalTextureFailure) return;
    fatalTextureFailure = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    runtimeCleanup?.();
    onFatalFallback();
  };

  try {
    renderer = new WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    disposed = true;
    onFatalFallback();
    return () => {
      disposed = true;
    };
  }

  const scene = new Scene();
  camera = new PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, 4.18);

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

  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  applyRendererQuality(qualityProfile);

  const canvas = renderer.domElement;
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.borderRadius = '9999px';
  mount.appendChild(canvas);

  const sunDir = new Vector3(-0.84, 0.24, 0.48).normalize();

  const earthGroup = new Group();
  earthGroup.rotation.z = MathUtils.degToRad(23.44);
  earthGroup.rotation.x = MathUtils.degToRad(8);
  scene.add(earthGroup);

  const geometriesToDispose: BufferGeometry[] = [];
  const materialsToDispose: Material[] = [];
  const texturesToDispose: Texture[] = [];

  const earthGeo = new SphereGeometry(
    1,
    qualityProfile.segments,
    qualityProfile.segments
  );
  geometriesToDispose.push(earthGeo);

  const placeholderTex = new DataTexture(
    new Uint8Array([42, 74, 108, 255]),
    1,
    1
  );
  placeholderTex.needsUpdate = true;
  texturesToDispose.push(placeholderTex);

  const earthUniforms = {
    uDayMap: { value: placeholderTex as Texture },
    uNormalMap: { value: placeholderTex as Texture },
    uSpecularMap: { value: placeholderTex as Texture },
    uLightsMap: { value: placeholderTex as Texture },
    uCloudMap: { value: placeholderTex as Texture },
    uSunDir: { value: sunDir },
    uCloudOffset: { value: 0 },
    uHasNormal: { value: 0 },
    uHasSpecular: { value: 0 },
    uHasLights: { value: 0 },
    uHasClouds: { value: 0 },
    uEnableCloudShadow: { value: qualityProfile.enableCloudShadow ? 1 : 0 },
  };

  const earthMat = new ShaderMaterial({
    uniforms: earthUniforms,
    vertexShader: earthSurfaceVertexShader,
    fragmentShader: earthSurfaceFragmentShader,
  });
  materialsToDispose.push(earthMat);

  const earthMesh = new Mesh(earthGeo, earthMat);
  earthMesh.rotation.y = -0.44;
  earthGroup.add(earthMesh);

  const cloudGeo = new SphereGeometry(
    1.012,
    qualityProfile.segments,
    qualityProfile.segments
  );
  geometriesToDispose.push(cloudGeo);

  const cloudUniforms = {
    uCloudMap: { value: placeholderTex as Texture },
    uSunDir: { value: sunDir },
    uEnableRelief: { value: qualityProfile.enableCloudRelief ? 1 : 0 },
  };

  const cloudMat = new ShaderMaterial({
    uniforms: cloudUniforms,
    vertexShader: earthCloudVertexShader,
    fragmentShader: earthCloudFragmentShader,
    transparent: true,
    depthWrite: false,
  });
  materialsToDispose.push(cloudMat);

  const cloudMesh = new Mesh(cloudGeo, cloudMat);
  cloudMesh.rotation.y = -0.30;
  earthGroup.add(cloudMesh);

  const atmosRadius = 1.048;
  const atmosGeo = new SphereGeometry(
    atmosRadius,
    Math.min(72, qualityProfile.segments),
    Math.min(72, qualityProfile.segments)
  );
  geometriesToDispose.push(atmosGeo);

  const atmosMat = new ShaderMaterial({
    uniforms: {
      uSunDir: { value: sunDir },
      uAtmosRadius: { value: atmosRadius },
    },
    vertexShader: earthAtmosphereVertexShader,
    fragmentShader: earthAtmosphereFragmentShader,
    side: BackSide,
    transparent: true,
    depthWrite: false,
  });
  materialsToDispose.push(atmosMat);

  const atmosMesh = new Mesh(atmosGeo, atmosMat);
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

  const loader = new TextureLoader();

  const loadTex = (
    url: string,
    texOptions: { srgb?: boolean; repeatS?: boolean },
    onLoad: (tex: Texture) => void,
    onError?: () => void
  ) => {
    loader.load(
      url,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        if (texOptions.srgb) {
          tex.colorSpace = SRGBColorSpace;
        }
        tex.wrapS = RepeatWrapping;
        tex.generateMipmaps = true;
        tex.minFilter = LinearMipmapLinearFilter;
        tex.magFilter = LinearFilter;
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
      onPrimaryTextureReady?.();
    },
    () => {
      activateFatalTextureFallback();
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

  let lastX = 0;
  let lastY = 0;
  let baseAutoVelY = prefersReducedMotion ? 0 : 0.068;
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
    earthGroup.rotation.x = MathUtils.clamp(
      earthGroup.rotation.x + rotDeltaX,
      -0.48,
      0.48
    );

    velY = MathUtils.clamp(rotDeltaY * 42, -2.6, 2.6);
    velX = MathUtils.clamp(rotDeltaX * 36, -1.5, 1.5);
  };

  const endDrag = () => {
    if (!isDragging) return;
    isDragging = false;
    if (!prefersReducedMotion) {
      if (resumeTimeout !== null) window.clearTimeout(resumeTimeout);
      resumeTimeout = window.setTimeout(() => {
        autoResumeAllowed = true;
        scheduleNextFrame();
      }, 1200);
    }
  };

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
      earthGroup.rotation.x = MathUtils.clamp(earthGroup.rotation.x - step * 0.6, -0.48, 0.48);
    } else if (e.key === 'ArrowDown') {
      earthGroup.rotation.x = MathUtils.clamp(earthGroup.rotation.x + step * 0.6, -0.48, 0.48);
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
    onFallbackChange(false);
    applyRendererQuality(qualityProfile);
    renderOnce();
    scheduleNextFrame();
  };

  canvas.addEventListener('webglcontextlost', handleContextLost);
  canvas.addEventListener('webglcontextrestored', handleContextRestored);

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
    cloudUniforms.uEnableRelief.value = qualityProfile.enableCloudRelief ? 1 : 0;
  };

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

  updateScrollTransform();
  renderOnce();

  function renderFrame(now: number) {
    rafId = 0;
    if (disposed || !isTabVisible || !renderer || !camera) return;

    const rawDt = (now - lastTime) / 1000;
    lastTime = now;
    const dt = Math.min(rawDt, 0.05);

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
      earthGroup.rotation.x = MathUtils.clamp(
        earthGroup.rotation.x + velX * dt,
        -0.48,
        0.48
      );

      const damping = Math.exp(-3.2 * dt);
      velX *= damping;
      const targetVelY = autoResumeAllowed ? baseAutoVelY : 0;
      velY = targetVelY + (velY - targetVelY) * damping;
    }

    renderOnce();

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

  const cleanup = () => {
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

  runtimeCleanup = cleanup;
  if (fatalTextureFailure) cleanup();
  return cleanup;
}
