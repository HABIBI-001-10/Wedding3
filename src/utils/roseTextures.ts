import * as THREE from 'three';

export interface RosePetalTextureSet {
  crispPetals: THREE.CanvasTexture[];
  bokehPetal: THREE.CanvasTexture;
  pollenGlow: THREE.CanvasTexture;
  petalBitmaps: HTMLCanvasElement[];
}

/**
 * Generates photorealistic botanical crimson rose petal textures on offscreen canvases:
 * - Organic ruffled rose-petal silhouette (never circles or confetti)
 * - Pale cream-gold claw base fading into rich velvet crimson & sunlit scarlet margins
 * - Branching botanical venation & subtle velvety micro-texture
 * - Separate soft-focus foreground bokeh petal for shallow depth of field near the lens
 */
function createSinglePetalCanvas(variant: number, blurred: boolean): HTMLCanvasElement {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const palettes = [
    { base: '#f3d2b8', mid: '#b9262c', edge: '#dc3a38', deep: '#6c1218', vein: 'rgba(82, 10, 14, 0.34)' },
    { base: '#ebd0b6', mid: '#9f1d24', edge: '#c92e32', deep: '#580d12', vein: 'rgba(72, 8, 12, 0.38)' },
    { base: '#f7dec4', mid: '#cb3335', edge: '#ea5246', deep: '#7b151b', vein: 'rgba(98, 16, 18, 0.30)' },
    { base: '#e8c4aa', mid: '#8f1b21', edge: '#b8282d', deep: '#4f0c11', vein: 'rgba(65, 8, 11, 0.36)' },
  ];
  const pal = palettes[variant % palettes.length];

  ctx.save();
  if (blurred) {
    ctx.filter = 'blur(4.5px)';
  }

  // Organic asymmetric rose petal outline
  const drawPetalPath = () => {
    const cx = size * 0.5;
    const topY = size * 0.11;
    const botY = size * 0.90;
    const ruffle = (variant % 2 === 0 ? 1 : -1) * 7;

    ctx.beginPath();
    ctx.moveTo(cx, botY);
    ctx.bezierCurveTo(
      cx - 38, botY - 20,
      cx - 98, size * 0.52,
      cx - 82, size * 0.24
    );
    ctx.bezierCurveTo(
      cx - 64, topY - 4,
      cx - 18, topY + 10 + ruffle * 0.4,
      cx + ruffle * 0.4, topY + 14
    );
    ctx.bezierCurveTo(
      cx + 22, topY + 8 - ruffle * 0.4,
      cx + 68, topY - 2,
      cx + 84, size * 0.26
    );
    ctx.bezierCurveTo(
      cx + 96, size * 0.54,
      cx + 38, botY - 18,
      cx, botY
    );
    ctx.closePath();
  };

  drawPetalPath();
  ctx.save();
  ctx.clip();

  // Radial botanical color wash: pale claw -> rich crimson -> sunlit translucent rim
  const grad = ctx.createRadialGradient(
    size * 0.5, size * 0.88, 6,
    size * 0.5, size * 0.48, size * 0.56
  );
  grad.addColorStop(0.0, pal.base);
  grad.addColorStop(0.14, pal.mid);
  grad.addColorStop(0.65, pal.edge);
  grad.addColorStop(0.88, pal.mid);
  grad.addColorStop(1.0, pal.deep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle sunlight translucency highlight along upper curved fold
  const sunSheen = ctx.createLinearGradient(size * 0.2, size * 0.12, size * 0.8, size * 0.72);
  sunSheen.addColorStop(0, 'rgba(255, 224, 178, 0.34)');
  sunSheen.addColorStop(0.45, 'rgba(255, 165, 130, 0.10)');
  sunSheen.addColorStop(1, 'rgba(40, 4, 8, 0.22)');
  ctx.fillStyle = sunSheen;
  ctx.fillRect(0, 0, size, size);

  // Fine branching botanical veins radiating from base
  ctx.strokeStyle = pal.vein;
  ctx.lineCap = 'round';
  const veinCount = 13;
  for (let i = 0; i < veinCount; i++) {
    const t = (i / (veinCount - 1)) * 2 - 1; // -1 .. 1
    ctx.lineWidth = Math.abs(t) < 0.25 ? 1.4 : 0.9;
    ctx.beginPath();
    ctx.moveTo(size * 0.5 + t * 5, size * 0.88);
    ctx.quadraticCurveTo(
      size * 0.5 + t * 44,
      size * 0.54,
      size * 0.5 + t * 76,
      size * (0.16 + Math.abs(t) * 0.14)
    );
    ctx.stroke();

    // Secondary delicate fork vein
    if (i % 2 === 0) {
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(size * 0.5 + t * 32, size * 0.58);
      ctx.quadraticCurveTo(
        size * 0.5 + t * 56,
        size * 0.42,
        size * 0.5 + t * 68 + (t >= 0 ? 8 : -8),
        size * 0.29
      );
      ctx.stroke();
    }
  }

  // Soft velvet micro-grain for natural organic surface
  ctx.fillStyle = 'rgba(255, 240, 225, 0.035)';
  for (let g = 0; g < 180; g++) {
    const gx = ((g * 73) % 210) + 22;
    const gy = ((g * 137) % 210) + 22;
    ctx.fillRect(gx, gy, 1.5, 1.5);
  }

  ctx.restore();

  // Warm backlit golden rim highlight on upper edge
  drawPetalPath();
  ctx.strokeStyle = 'rgba(255, 210, 175, 0.32)';
  ctx.lineWidth = blurred ? 2.2 : 1.4;
  ctx.stroke();

  ctx.restore();
  return canvas;
}

function createPollenCanvas(): HTMLCanvasElement {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 246, 218, 0.95)');
  grad.addColorStop(0.35, 'rgba(235, 206, 148, 0.55)');
  grad.addColorStop(1, 'rgba(235, 206, 148, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

export function buildRosePetalTextures(): RosePetalTextureSet {
  const bitmaps = [0, 1, 2, 3].map((v) => createSinglePetalCanvas(v, false));
  const crispPetals = bitmaps.map((c) => {
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  });

  const bokehCanvas = createSinglePetalCanvas(0, true);
  const bokehPetal = new THREE.CanvasTexture(bokehCanvas);
  bokehPetal.colorSpace = THREE.SRGBColorSpace;
  bokehPetal.needsUpdate = true;

  const pollenGlow = new THREE.CanvasTexture(createPollenCanvas());
  pollenGlow.colorSpace = THREE.SRGBColorSpace;
  pollenGlow.needsUpdate = true;

  return {
    crispPetals,
    bokehPetal,
    pollenGlow,
    petalBitmaps: bitmaps,
  };
}
