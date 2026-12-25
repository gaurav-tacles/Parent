export const earthSurfaceVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPosition.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const earthSurfaceFragmentShader = /* glsl */ `
  uniform sampler2D uDayMap;
  uniform sampler2D uNormalMap;
  uniform sampler2D uSpecularMap;
  uniform sampler2D uLightsMap;
  uniform sampler2D uCloudMap;
  uniform vec3 uSunDir;
  uniform float uCloudOffset;
  uniform float uHasNormal;
  uniform float uHasSpecular;
  uniform float uHasLights;
  uniform float uHasClouds;
  uniform float uEnableCloudShadow;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;

  // Screen-space derivative tangent frame with Prime-Meridian UV seam guard
  vec3 perturbNormal(vec3 N, vec3 V, vec2 uv, vec3 normalSample) {
    vec3 dp1 = dFdx(-V);
    vec3 dp2 = dFdy(-V);
    vec2 duv1 = dFdx(uv);
    vec2 duv2 = dFdy(uv);

    if (abs(duv1.x) > 0.5) duv1.x -= sign(duv1.x);
    if (abs(duv2.x) > 0.5) duv2.x -= sign(duv2.x);

    vec3 dp2perp = cross(dp2, N);
    vec3 dp1perp = cross(N, dp1);
    vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
    vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;

    float invmax = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-6));
    mat3 TBN = mat3(T * invmax, B * invmax, N);
    vec3 mapN = normalSample * 2.0 - 1.0;
    mapN.xy *= 0.88;
    return normalize(TBN * mapN);
  }

  void main() {
    vec3 geoN = normalize(vWorldNormal);
    vec3 V = normalize(vViewDir);
    vec3 L = normalize(uSunDir);

    vec3 N = geoN;
    if (uHasNormal > 0.5) {
      vec3 normalSample = texture2D(uNormalMap, vUv).xyz;
      N = perturbNormal(geoN, V, vUv, normalSample);
    }

    vec3 rawDay = texture2D(uDayMap, vUv).rgb;
    float oceanMask = uHasSpecular > 0.5 ? texture2D(uSpecularMap, vUv).r : 0.25;
    float landMask = 1.0 - oceanMask;

    // Rich abyssal ocean cobalt vs coastal shelf while keeping biome/land colors faithful
    vec3 oceanGraded = rawDay * vec3(0.64, 0.90, 1.42);
    vec3 landGraded = mix(rawDay, pow(max(rawDay, vec3(0.0)), vec3(1.04)) * 1.18, 0.52);
    vec3 dayColor = mix(landGraded, oceanGraded, oceanMask * 0.65);

    // Solar-aligned cloud shadow projection onto surface below
    float cloudShadow = 1.0;
    float cloudDensity = 0.0;
    if (uHasClouds > 0.5) {
      vec2 cloudUv = vec2(fract(vUv.x + uCloudOffset), vUv.y);
      cloudDensity = texture2D(uCloudMap, cloudUv).a;
      if (uEnableCloudShadow > 0.5) {
        vec2 shadowStep = vec2(0.0025, -0.0014);
        float s1 = texture2D(uCloudMap, vec2(fract(cloudUv.x + shadowStep.x), clamp(cloudUv.y + shadowStep.y, 0.0, 1.0))).a;
        float s2 = texture2D(uCloudMap, vec2(fract(cloudUv.x + shadowStep.x * 1.7), clamp(cloudUv.y + shadowStep.y * 1.7, 0.0, 1.0))).a;
        cloudShadow = 1.0 - (s1 * 0.65 + s2 * 0.35) * 0.44;
      }
    }

    // Physical cosine irradiance with subtle warm solar extinction near grazing angle
    float geoNdotL = dot(geoN, L);
    float rawNdotL = dot(N, L);
    float NdotL = mix(geoNdotL, rawNdotL, mix(0.28, 1.0, landMask));
    float dayFactor = smoothstep(-0.12, 0.16, geoNdotL);
    float directLight = pow(max(NdotL, 0.0), 0.88);
    vec3 sunTransmit = mix(vec3(1.0, 0.66, 0.42), vec3(1.0), smoothstep(-0.02, 0.22, geoNdotL));

    // Restrained orbital ocean Fresnel + subtle sun shimmer
    float ndotv = clamp(dot(geoN, V), 0.0, 1.0);
    float waterFresnel = (0.015 + 0.26 * pow(1.0 - ndotv, 4.8)) * oceanMask;
    float sunSpecGate = smoothstep(-0.02, 0.24, geoNdotL);

    vec3 H = normalize(L + V);
    float ndoth = max(dot(N, H), 0.0);
    float broadSheen = pow(ndoth, 34.0) * 0.045;
    float crispGlint = pow(ndoth, 130.0) * 0.15;
    vec3 oceanSpecular = vec3(0.76, 0.89, 1.0) * (broadSheen + crispGlint) * oceanMask * sunSpecGate * cloudShadow;
    vec3 skyRefl = vec3(0.14, 0.36, 0.68) * waterFresnel * smoothstep(-0.12, 0.35, geoNdotL);

    vec3 litSurface =
      dayColor * (0.024 + 1.44 * directLight * sunTransmit * cloudShadow) +
      skyRefl +
      oceanSpecular;
    vec3 nightAmbient = mix(vec3(0.012, 0.022, 0.044), dayColor * 0.052, 0.50);
    vec3 surfaceColor = mix(nightAmbient, litSurface, dayFactor);

    // NASA Black Marble city lights on night hemisphere with sharp urban cluster isolation
    if (uHasLights > 0.5) {
      float nightMask = smoothstep(0.04, -0.18, geoNdotL);
      vec3 lightsSample = texture2D(uLightsMap, vUv).rgb;
      float lightLum = dot(lightsSample, vec3(0.299, 0.587, 0.114));
      float cityCore = smoothstep(0.11, 0.46, lightLum);
      float cityIntensity = pow(cityCore, 1.24);
      float cloudAtten = 1.0 - cloudDensity * 0.70;
      vec3 warmLight = mix(vec3(1.0, 0.76, 0.38), lightsSample * 2.1, 0.28);
      surfaceColor += warmLight * cityIntensity * nightMask * cloudAtten * 1.68;
    }

    // Fine Rayleigh limb scatter confined strictly to outer horizon without masking coastlines
    float horizonFresnel = pow(1.0 - ndotv, 4.6);
    float sunHorizonGate = smoothstep(-0.22, 0.46, geoNdotL);
    vec3 horizonColor = mix(vec3(0.06, 0.15, 0.30), vec3(0.26, 0.62, 0.98), sunHorizonGate);
    surfaceColor = mix(surfaceColor, horizonColor, horizonFresnel * (0.06 + 0.30 * sunHorizonGate));

    gl_FragColor = vec4(surfaceColor, 1.0);
    #include <colorspace_fragment>
  }
`;

export const earthCloudVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vLocalPos;

  void main() {
    vUv = uv;
    vLocalPos = normalize(position);
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const earthCloudFragmentShader = /* glsl */ `
  uniform sampler2D uCloudMap;
  uniform vec3 uSunDir;
  uniform float uEnableRelief;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vLocalPos;

  float hash3(vec3 p) {
    p = fract(p * vec3(443.8975, 397.2973, 491.1871));
    p += dot(p, p.yxz + 19.19);
    return fract((p.x + p.y) * p.z);
  }

  float valueNoise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash3(i);
    float n100 = hash3(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash3(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash3(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash3(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash3(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash3(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash3(i + vec3(1.0, 1.0, 1.0));
    float nx00 = mix(n000, n100, f.x);
    float nx10 = mix(n010, n110, f.x);
    float nx01 = mix(n001, n101, f.x);
    float nx11 = mix(n011, n111, f.x);
    float nxy0 = mix(nx00, nx10, f.y);
    float nxy1 = mix(nx01, nx11, f.y);
    return mix(nxy0, nxy1, f.z);
  }

  void main() {
    vec4 tex = texture2D(uCloudMap, vUv);
    float polarFade = smoothstep(0.015, 0.08, vUv.y) * smoothstep(0.985, 0.92, vUv.y);
    float rawDensity = tex.a * polarFade;
    if (rawDensity < 0.03) discard;

    // Modulate macro NASA MODIS envelope with 3D spherical micro-wisps so cloud edges stay crisp
    float detail = 1.0;
    if (uEnableRelief > 0.5) {
      float f1 = valueNoise3(vLocalPos * 26.0);
      float f2 = valueNoise3(vLocalPos * 58.0);
      detail = 0.72 + 0.38 * f1 + 0.16 * f2;
    }

    float density = smoothstep(0.05, 0.84, rawDensity * detail);
    density = pow(density, 1.15);
    if (density < 0.015) discard;

    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uSunDir);
    float geoNdotL = dot(N, L);

    float reliefShade = 1.0;
    if (uEnableRelief > 0.5) {
      float dx = texture2D(uCloudMap, vec2(fract(vUv.x + 0.0018), vUv.y)).a - texture2D(uCloudMap, vec2(fract(vUv.x - 0.0018), vUv.y)).a;
      float dy = texture2D(uCloudMap, vec2(vUv.x, clamp(vUv.y + 0.0018, 0.0, 1.0))).a - texture2D(uCloudMap, vec2(vUv.x, clamp(vUv.y - 0.0018, 0.0, 1.0))).a;
      float sunSlope = (-dx * L.x - dy * L.y);
      reliefShade = clamp(0.92 + sunSlope * 0.65, 0.60, 1.20);
    }

    float solarDiff = pow(clamp(geoNdotL, 0.0, 1.0), 0.76);
    float terminatorScatter = smoothstep(-0.12, 0.03, geoNdotL) * (1.0 - smoothstep(0.03, 0.18, geoNdotL));

    vec3 noonCloud = vec3(0.97, 0.99, 1.0) * reliefShade;
    vec3 twilightCloud = vec3(0.92, 0.58, 0.38);
    vec3 nightCloud = vec3(0.03, 0.05, 0.09);

    vec3 litCloud = mix(nightCloud, noonCloud, smoothstep(-0.10, 0.20, geoNdotL) * (0.28 + 0.72 * solarDiff));
    litCloud = mix(litCloud, twilightCloud, terminatorScatter * 0.22);

    float alpha = density * mix(0.24, 0.84, smoothstep(-0.10, 0.20, geoNdotL));
    gl_FragColor = vec4(litCloud, alpha);
    #include <colorspace_fragment>
  }
`;

export const earthAtmosphereVertexShader = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const earthAtmosphereFragmentShader = /* glsl */ `
  uniform vec3 uSunDir;
  uniform float uAtmosRadius;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec3 L = normalize(uSunDir);
    vec3 ro = cameraPosition;
    vec3 rd = normalize(vWorldPos - ro);

    float b = dot(ro, rd);
    vec3 closestPoint = ro - rd * b;
    float rDist = length(closestPoint);

    // Subtle transparent Rayleigh limb scatter fading cleanly to 0 against warm ivory page background
    float h = clamp((rDist - 0.997) / max(uAtmosRadius - 0.997, 0.001), 0.0, 1.0);
    float limbOpticalDepth = exp(-h * 7.2) * (1.0 - h);

    vec3 limbNormal = normalize(closestPoint);
    float sunDot = dot(limbNormal, L);
    float dayScatter = smoothstep(-0.18, 0.56, sunDot);
    float duskScatter = smoothstep(-0.16, 0.04, sunDot) * (1.0 - smoothstep(0.04, 0.22, sunDot));

    vec3 rayleighBlue = vec3(0.28, 0.65, 0.98);
    vec3 duskAmber = vec3(0.86, 0.48, 0.26);
    vec3 nightGlow = vec3(0.10, 0.20, 0.36);

    vec3 scatterColor = mix(nightGlow, rayleighBlue, dayScatter);
    scatterColor = mix(scatterColor, duskAmber, duskScatter * 0.20);

    float alpha = clamp(limbOpticalDepth * (0.04 + 0.56 * dayScatter), 0.0, 0.54);
    gl_FragColor = vec4(scatterColor, alpha);
    #include <colorspace_fragment>
  }
`;
