import { ShaderMaterial } from 'three'

/** Coordinates stay in wafer space so chiplets share a heat field during orbit and explosion. */
export function createThermalMaterial(layerHeat: number) {
  return new ShaderMaterial({
    uniforms: {
      uLayerHeat: { value: layerHeat },
      uMastery: { value: 0 },
      uActive: { value: 0 },
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uLight: { value: 0 },
    },
    vertexShader: `
      varying vec2 vWafer;
      varying float vFace;
      void main() {
        vec4 p = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
        #endif
        vWafer = p.xz;
        vFace = abs(normal.y);
        gl_Position = projectionMatrix * modelViewMatrix * p;
      }
    `,
    fragmentShader: `
      varying vec2 vWafer;
      varying float vFace;
      uniform float uLayerHeat, uMastery, uActive, uTime, uPulse, uLight;

      vec3 ironbow(float heat) {
        vec3 cold = mix(vec3(0.012, 0.009, 0.058), vec3(0.034, 0.027, 0.085), uLight);
        vec3 copper = mix(cold, vec3(0.44, 0.064, 0.023), smoothstep(0.12, 0.53, heat));
        vec3 amber = mix(copper, vec3(1.25, 0.38, 0.032), smoothstep(0.47, 0.79, heat));
        return mix(amber, vec3(1.8, 1.48, 1.05), smoothstep(0.77, 1.03, heat));
      }

      void main() {
        vec2 tile = fract(vWafer / 0.44 + 0.5) - 0.5;
        float hotspot = exp(-6.0 * dot(tile, tile));
        float radius = length(vWafer - vec2(0.22, -0.22));
        float wave = fract(radius * 0.62 - uTime * 0.48);
        float ring = 1.0 - smoothstep(0.0, 0.12, abs(wave - 0.5));
        float heat = uLayerHeat + uMastery * 0.30 + uActive * 0.13
                   + hotspot * (0.12 + 0.22 * exp(-radius * radius))
                   + ring * (0.047 + 0.055 * uActive + 0.12 * uPulse);
        gl_FragColor = vec4(ironbow(heat) * mix(0.66, 1.0, vFace), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
}
