import * as THREE from 'three';

// Shared world-space phase keeps the base of each bloom attached to its
// stem. The upper leaves move first on the leading side of the breeze.
export function windUniforms() {
  return { breezeTime: { value: 0 }, breezeForce: { value: 0.2 }, breezeSide: { value: 1 } };
}
export function applyWind(
  material: THREE.MeshStandardMaterial,
  uniforms: ReturnType<typeof windUniforms>,
  grass = false
) {
  const configureSurface = material.onBeforeCompile.bind(material);
  material.customProgramCacheKey = () => (grass ? 'blade' : material.map ? 'rose' : 'branch');
  material.onBeforeCompile = (shader, renderer) => {
    configureSurface(shader, renderer);
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader =
      `
      uniform float breezeTime;
      uniform float breezeForce;
      uniform float breezeSide;
    ` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 anchor = instanceMatrix[3].xyz;
      float phase = breezeTime*1.90 - anchor.x*1.46 - anchor.z*2.31;
      float freeEnd = ${grass ? 'clamp(position.y*1.75,0.,1.)' : 'clamp(position.y*1.2+1.,0.,1.)'};
      float bend = freeEnd*freeEnd*breezeForce;
      float wave = .48*sin(phase)+.26*sin(phase*1.63) + .68*breezeSide;
      transformed.x += wave * bend * ${grass ? '.175' : '.092'};
      transformed.y -= .022*bend*abs(wave);
      transformed.z += bend*(.023*cos(phase)+.006*sin(phase*3.0+position.x*14.));
    `
      );
  };
}
