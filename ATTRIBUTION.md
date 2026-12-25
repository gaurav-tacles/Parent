# Earth Asset & Shader Attribution

All planetary surface, topography, ocean specular, cloud, and night-light textures bundled in `public/textures/earth/` are derived from NASA Earth Observatory / NASA Visible Earth public-domain satellite imagery, as redistributed in the Three.js examples planet texture collection (`mrdoob/three.js`).

## Bundled Texture Assets

| File | Source & Dataset | Usage | License |
|---|---|---|---|
| `earth_atmos_2048.jpg` / `earth_atmos_1024.jpg` | NASA Blue Marble Next Generation (Visible Earth) | Geographic surface albedo (continents, biomes, oceans) | Public Domain (NASA Imagery Policy) |
| `earth_normal_2048.jpg` / `earth_normal_1024.jpg` | NASA Shuttle Radar Topography Mission / Visible Earth derived normal map | Surface relief and mountain terminator shading | Public Domain (NASA Imagery Policy) |
| `earth_specular_2048.jpg` / `earth_specular_1024.jpg` | NASA Visible Earth land/water mask | Ocean-only solar specular reflection | Public Domain (NASA Imagery Policy) |
| `earth_clouds_1024.png` / `earth_clouds_512.png` | NASA MODIS Earth Observatory Cloud Map | Independent rotating cloud layer & surface cloud shadow | Public Domain (NASA Imagery Policy) |
| `earth_lights_2048.png` / `earth_lights_1024.png` | NASA Earth Observatory Black Marble (City Lights) | Nighttime hemisphere illumination | Public Domain (NASA Imagery Policy) |
| `public/images/earth-fallback.png` | Rendered locally (`520x520`) from the bundled public-domain NASA Visible Earth / Blue Marble Next Generation, SRTM normal map, ocean specular mask, MODIS cloud map, and Black Marble night-light textures using the shaders in `src/lib/earth/shaders.ts` | Static fallback when WebGL is unavailable or context is lost | Public Domain (NASA Imagery Policy) / Repository Asset |

## Custom Shaders

Custom GLSL vertex and fragment shaders in `src/lib/earth/shaders.ts` implement:
- Screen-space derivative tangent-frame normal mapping (`dFdx`/`dFdy`)
- Physically grounded directional sunlight and twilight terminator band
- Blinn-Phong ocean specular glint masked by the ocean specular map
- Cloud-shadow projection and night-side city light attenuation
- Back-side Rayleigh atmospheric scattering limb glow

## References

- NASA Visible Earth: https://visibleearth.nasa.gov/
- NASA Earth Observatory Blue Marble: https://earthobservatory.nasa.gov/features/BlueMarble
- Three.js Planetary Textures: https://github.com/mrdoob/three.js/tree/dev/examples/textures/planets
