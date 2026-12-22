import * as THREE from 'three';

export interface WindUniforms {
  uTime: { value: number };
  uWindIntensity: { value: number };
  uWindGust: { value: number };
  uWindDir: { value: number };
  uCurtain: { value: number };
}

export function createSharedWindUniforms(): WindUniforms {
  return {
    uTime: { value: 0 },
    uWindIntensity: { value: 0.3 },
    uWindGust: { value: 0 },
    uWindDir: { value: 1 },
    uCurtain: { value: 0 },
  };
}

/**
 * Patches any MeshStandardMaterial / MeshPhysicalMaterial with GPU-accelerated
 * vertex-shader botanical wind bending + organic world-space gust waves.
 */
export function applyBotanicalWindShader(
  material: THREE.Material,
  uniforms: WindUniforms,
  options: { swayScale?: number; flutterAmp?: number } = {}
): void {
  const { swayScale = 0.22, flutterAmp = 0.025 } = options;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uWindIntensity = uniforms.uWindIntensity;
    shader.uniforms.uWindGust = uniforms.uWindGust;
    shader.uniforms.uWindDir = uniforms.uWindDir;
    shader.uniforms.uCurtain = uniforms.uCurtain;

    shader.vertexShader =
      `
      uniform float uTime;
      uniform float uWindIntensity;
      uniform float uWindGust;
      uniform float uWindDir;
      uniform float uCurtain;
      ` + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      vec4 wOrigin = vec4(0.0, 0.0, 0.0, 1.0);
      #ifdef USE_INSTANCING
        wOrigin = instanceMatrix * wOrigin;
      #endif
      float heightFactor = pow(clamp(position.y, 0.0, 1.2), 1.65);
      float wave = sin(uTime * 1.45 + wOrigin.x * 0.24 + wOrigin.z * 0.19) * 0.65
                 + sin(uTime * 2.85 + wOrigin.x * 0.55 - wOrigin.z * 0.42) * 0.35;
      float gustStrength = (${swayScale.toFixed(3)}) * (0.45 + uWindIntensity * 0.85 + uCurtain * 0.9);
      transformed.x += (wave + 0.55 + uWindGust * 0.4) * uWindDir * gustStrength * heightFactor;
      transformed.z += sin(uTime * 1.9 + wOrigin.z * 0.32) * gustStrength * 0.45 * heightFactor;
      transformed.y -= abs(wave) * gustStrength * 0.16 * heightFactor;
      transformed.y += sin(uTime * 5.2 + position.x * 16.0 + wOrigin.x) * (${flutterAmp.toFixed(3)}) * uWindIntensity * heightFactor;
      `
    );
  };
}

/**
 * Patches ivory courtyard curtain material with realistic pinned-top cloth wind ripples.
 */
export function applyClothWindShader(
  material: THREE.Material,
  uniforms: WindUniforms,
  phaseOffset = 0
): void {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uWindIntensity = uniforms.uWindIntensity;
    shader.uniforms.uWindGust = uniforms.uWindGust;
    shader.uniforms.uWindDir = uniforms.uWindDir;

    shader.vertexShader =
      `
      uniform float uTime;
      uniform float uWindIntensity;
      uniform float uWindGust;
      uniform float uWindDir;
      ` + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      // Top edge (uv.y == 1.0) is anchored to the stone arch; bottom hem billows freely
      float freeWeight = pow(1.0 - uv.y, 1.35);
      float tPhase = uTime * 1.65 + (${phaseOffset.toFixed(2)});
      float ripple = sin(tPhase + position.y * 1.3 + position.x * 2.1) * 0.32
                   + sin(tPhase * 1.9 - position.y * 2.4) * 0.14;
      float push = (0.35 + uWindIntensity * 0.48 + uWindGust * 0.25) * uWindDir;
      transformed.z += (ripple + push) * freeWeight;
      transformed.x += sin(tPhase * 0.9 + position.y * 1.1) * 0.22 * freeWeight * (0.6 + uWindIntensity * 0.4);
      `
    );
  };
}
