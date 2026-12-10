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

  // Screen-space derivative tangent frame for normal mapping without precomputed tangents
  vec3 perturbNormal(vec3 N, vec3 V, vec2 uv, vec3 normalSample) {
    vec3 dp1 = dFdx(-V);
    vec3 dp2 = dFdy(-V);
    vec2 duv1 = dFdx(uv);
    vec2 duv2 = dFdy(uv);

    vec3 dp2perp = cross(dp2, N);
    vec3 dp1perp = cross(N, dp1);
    vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
    vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;

    float invmax = inversesqrt(max(dot(T, T), dot(B, B)));
    mat3 TBN = mat3(T * invmax, B * invmax, N);
    vec3 mapN = normalSample * 2.0 - 1.0;
    mapN.xy *= 0.45;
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

    vec3 dayColor = texture2D(uDayMap, vUv).rgb;
    float oceanMask = uHasSpecular > 0.5 ? texture2D(uSpecularMap, vUv).r : 0.25;

    // Subtle cloud shadow projected slightly opposite to solar vector
    float cloudShadow = 1.0;
    float cloudDensity = 0.0;
    if (uHasClouds > 0.5) {
      vec2 cloudUv = vec2(fract(vUv.x + uCloudOffset), vUv.y);
      cloudDensity = texture2D(uCloudMap, cloudUv).a;
      if (uEnableCloudShadow > 0.5) {
        vec2 shadowUv = vec2(fract(cloudUv.x - 0.0022), clamp(cloudUv.y - 0.0012, 0.0, 1.0));
        float shadowSample = texture2D(uCloudMap, shadowUv).a;
        cloudShadow = 1.0 - shadowSample * 0.28;
      }
    }

    // Physically grounded directional solar diffuse + soft atmospheric terminator
    float geoNdotL = dot(geoN, L);
    float NdotL = dot(N, L);
    float dayFactor = smoothstep(-0.14, 0.18, geoNdotL);
    float directLight = max(NdotL, 0.0);

    // Subtle cool twilight scatter along the terminator boundary
    float terminatorBand = smoothstep(-0.16, 0.0, geoNdotL) * (1.0 - smoothstep(0.0, 0.18, geoNdotL));
    vec3 twilightTint = vec3(0.18, 0.28, 0.42) * terminatorBand * 0.09;

    // Ocean specular glint (Blinn-Phong masked strictly to water)
    vec3 H = normalize(L + V);
    float specBase = pow(max(dot(N, H), 0.0), 44.0);
    float sunSpecGate = smoothstep(-0.02, 0.25, geoNdotL);
    vec3 oceanSpecular = vec3(0.88, 0.94, 1.0) * specBase * oceanMask * sunSpecGate * 0.34;

    // Daylit surface + crisp night earthshine preserving ocean/continent silhouette
    vec3 litSurface = dayColor * (0.045 + 1.26 * directLight * cloudShadow) + oceanSpecular + twilightTint;
    vec3 darkSideBase = dayColor * 0.045;
    vec3 surfaceColor = mix(darkSideBase, litSurface, dayFactor);

    // NASA Black Marble city lights exclusively on night hemisphere (thresholded to remove background tint)
    if (uHasLights > 0.5) {
      float nightMask = smoothstep(0.04, -0.22, geoNdotL);
      vec3 lightsSample = texture2D(uLightsMap, vUv).rgb;
      float lightLum = dot(lightsSample, vec3(0.3, 0.59, 0.11));
      float cityStrength = smoothstep(0.16, 0.58, lightLum);
      float cloudAtten = 1.0 - cloudDensity * 0.62;
      vec3 cityGlow = vec3(1.0, 0.78, 0.44) * cityStrength * nightMask * cloudAtten * 1.15;
      surfaceColor += cityGlow;
    }

    // Subtle surface-limb Rayleigh atmospheric scattering
    float ndotv = clamp(dot(geoN, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 3.1);
    float sunAtmosGate = smoothstep(-0.26, 0.52, geoNdotL);
    vec3 limbScatter = mix(vec3(0.08, 0.16, 0.28), vec3(0.34, 0.68, 0.98), sunAtmosGate);
    surfaceColor = mix(surfaceColor, limbScatter, fresnel * (0.14 + 0.58 * sunAtmosGate));

    gl_FragColor = vec4(surfaceColor, 1.0);
    #include <colorspace_fragment>
  }
`;

export const earthCloudVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const earthCloudFragmentShader = /* glsl */ `
  uniform sampler2D uCloudMap;
  uniform vec3 uSunDir;

  varying vec2 vUv;
  varying vec3 vWorldNormal;

  void main() {
    vec4 tex = texture2D(uCloudMap, vUv);
    float density = tex.a;
    if (density < 0.02) discard;

    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uSunDir);
    float NdotL = dot(N, L);

    float dayWeight = smoothstep(-0.16, 0.28, NdotL);
    vec3 dayCloud = vec3(0.98, 0.99, 1.0);
    vec3 nightCloud = vec3(0.07, 0.10, 0.16);
    vec3 cloudColor = mix(nightCloud, dayCloud, dayWeight);

    // Slightly soften cloud opacity on deep night side so city lights remain legible
    float alpha = density * mix(0.34, 0.88, dayWeight);
    gl_FragColor = vec4(cloudColor, alpha);
    #include <colorspace_fragment>
  }
`;

export const earthAtmosphereVertexShader = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPosition.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const earthAtmosphereFragmentShader = /* glsl */ `
  uniform vec3 uSunDir;

  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(vViewDir);
    vec3 L = normalize(uSunDir);

    // BackSide shell: -dot(N, V) approaches 0 at outer silhouette edge and increases inward
    float ndotv = -dot(N, V);
    float outerFade = smoothstep(0.0, 0.34, ndotv);
    float innerRim = pow(clamp(1.0 - ndotv, 0.0, 1.0), 3.1);
    float sunFactor = smoothstep(-0.24, 0.62, dot(N, L));

    vec3 dayRimColor = vec3(0.30, 0.64, 0.95);
    vec3 nightRimColor = vec3(0.10, 0.20, 0.34);
    vec3 color = mix(nightRimColor, dayRimColor, sunFactor);

    float alpha = clamp(outerFade * innerRim * (0.12 + 0.72 * sunFactor), 0.0, 0.56);
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;
