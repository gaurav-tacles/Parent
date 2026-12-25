import type { WebGLRenderer } from 'three';

export type QualityTier = 'high' | 'medium' | 'low';

export interface EarthQualityProfile {
  tier: QualityTier;
  segments: number;
  maxPixelRatio: number;
  anisotropy: number;
  enableCloudShadow: boolean;
  enableNormalMap: boolean;
  enableCloudRelief: boolean;
  textures: {
    color: string;
    normal: string;
    specular: string;
    clouds: string;
    lights: string;
  };
}

const TEXTURE_SETS: Record<QualityTier, EarthQualityProfile['textures']> = {
  high: {
    color: '/textures/earth/earth_atmos_2048.jpg',
    normal: '/textures/earth/earth_normal_2048.jpg',
    specular: '/textures/earth/earth_specular_2048.jpg',
    clouds: '/textures/earth/earth_clouds_1024.png',
    lights: '/textures/earth/earth_lights_2048.png',
  },
  medium: {
    color: '/textures/earth/earth_atmos_2048.jpg',
    normal: '/textures/earth/earth_normal_1024.jpg',
    specular: '/textures/earth/earth_specular_1024.jpg',
    clouds: '/textures/earth/earth_clouds_1024.png',
    lights: '/textures/earth/earth_lights_1024.png',
  },
  low: {
    color: '/textures/earth/earth_atmos_1024.jpg',
    normal: '/textures/earth/earth_normal_1024.jpg',
    specular: '/textures/earth/earth_specular_1024.jpg',
    clouds: '/textures/earth/earth_clouds_512.png',
    lights: '/textures/earth/earth_lights_1024.png',
  },
};

function detectGpuRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext): string {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      return String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
    }
  } catch {
    // Ignore restricted extension queries
  }
  return '';
}

export function detectInitialQuality(
  renderer: WebGLRenderer,
  viewportWidth: number
): EarthQualityProfile {
  const gl = renderer.getContext();
  const maxTexSize = renderer.capabilities.maxTextureSize || 2048;
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
  const rendererInfo = detectGpuRenderer(gl);

  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const cores = nav.hardwareConcurrency || 4;
  const memoryGb = nav.deviceMemory || 4;
  const saveData = Boolean(nav.connection?.saveData);

  const isSoftwareOrLowGpu =
    /swiftshader|llvmpipe|software|mali-4|adreno 3|powervr/i.test(rendererInfo);
  const isIntegrated = /intel|uhd|iris|vega|radeon\(tm\) graphics/i.test(rendererInfo);
  const isMobileViewport = viewportWidth < 768;

  let tier: QualityTier = 'high';

  if (saveData || maxTexSize < 2048 || isSoftwareOrLowGpu || isMobileViewport || memoryGb <= 2 || cores <= 2) {
    tier = 'low';
  } else if (viewportWidth < 1100 || isIntegrated || cores <= 4 || memoryGb <= 4) {
    tier = 'medium';
  }

  return buildProfileForTier(tier, maxAnisotropy);
}

export function buildProfileForTier(tier: QualityTier, maxAnisotropy = 8): EarthQualityProfile {
  if (tier === 'low') {
    return {
      tier: 'low',
      segments: 48,
      maxPixelRatio: 1.5,
      anisotropy: Math.min(2, maxAnisotropy),
      enableCloudShadow: false,
      enableNormalMap: true,
      enableCloudRelief: false,
      textures: TEXTURE_SETS.low,
    };
  }

  if (tier === 'medium') {
    return {
      tier: 'medium',
      segments: 64,
      maxPixelRatio: 1.75,
      anisotropy: Math.min(4, maxAnisotropy),
      enableCloudShadow: true,
      enableNormalMap: true,
      enableCloudRelief: true,
      textures: TEXTURE_SETS.medium,
    };
  }

  return {
    tier: 'high',
    segments: 96,
    maxPixelRatio: 2,
    anisotropy: Math.min(8, maxAnisotropy),
    enableCloudShadow: true,
    enableNormalMap: true,
    enableCloudRelief: true,
    textures: TEXTURE_SETS.high,
  };
}
