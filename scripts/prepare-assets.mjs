import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ARTIFACT_DIR =
  'C:/Users/cozme/.gemini/antigravity/brain/79b315e8-0750-4220-934b-32538dc73569';
const BRIGHT_DIR = path.resolve('public/assets-bright');
const OUT_DIR = path.resolve('public/images');

await fs.mkdir(OUT_DIR, { recursive: true });

async function emitResponsive(inputPath, outBase, options = {}) {
  const {
    widthLg = 1440,
    widthMd = 800,
    crop = null,
    resizeOpts = null,
    brighten = null, // { brightness, saturation, hue }
    liftShadows = false,
  } = options;

  let pipeline = sharp(inputPath).rotate();

  if (crop) {
    pipeline = pipeline.extract(crop);
  }
  if (resizeOpts) {
    pipeline = pipeline.resize(resizeOpts);
  }
  if (brighten) {
    pipeline = pipeline.modulate(brighten);
  }
  if (liftShadows) {
    // Gentle linear lift to open shadows and infuse warm sunlight without clipping highlights
    pipeline = pipeline.linear(1.06, 8);
  }

  const buffer = await pipeline.sharpen({ sigma: 0.65 }).toBuffer();
  const meta = await sharp(buffer).metadata();
  const targetLg = Math.min(widthLg, meta.width || widthLg);
  const targetMd = Math.min(widthMd, meta.width || widthMd);

  await sharp(buffer)
    .resize({ width: targetLg, withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(path.join(OUT_DIR, `${outBase}-lg.webp`));

  await sharp(buffer)
    .resize({ width: targetMd, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(path.join(OUT_DIR, `${outBase}-md.webp`));

  await sharp(buffer)
    .resize({ width: targetLg, withoutEnlargement: true })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(OUT_DIR, `${outBase}-lg.jpg`));

  console.log(`Built ${outBase} (${meta.width}x${meta.height})`);
}

const heroBrightDesktop = path.join(
  ARTIFACT_DIR,
  'medieval_knight_crimson_rose_meadow_1797932323647.jpg'
);
const heroBrightMobile = path.join(
  ARTIFACT_DIR,
  'medieval_knight_morning_meadow_1797932380439.jpg'
);
const ch1Src = path.join(ARTIFACT_DIR, 'chapter1_countryside_1797929489488.jpg');
const brideSrc = path.join(ARTIFACT_DIR, 'portrait_bride_1797929499314.jpg');
const groomBrightSrc = path.join(
  ARTIFACT_DIR,
  'noble_groom_portrait_1797932456233.jpg'
);
const ch2Src = path.join(ARTIFACT_DIR, 'chapter2_garden_1797929516444.jpg');
const ch3CourtyardBright = path.join(
  ARTIFACT_DIR,
  'sunlit_medieval_courtyard_1797932384403.jpg'
);
const ch6HallBright = path.join(
  ARTIFACT_DIR,
  'cloister_garden_pavilion_1797932473755.jpg'
);
const finalBright = path.join(
  ARTIFACT_DIR,
  'romantic_meadow_castle_finale_1797932386959.jpg'
);
const rampartsSrc = path.join(
  ARTIFACT_DIR,
  'gallery_2_ramparts_1797929518472.jpg'
);

const roseMacro = path.join(BRIGHT_DIR, 'red-rose-macro.jpg');
const rosesSunlit = path.join(BRIGHT_DIR, 'red-roses-sunlit.jpg');
const poppyBlueSky = path.join(BRIGHT_DIR, 'poppy-bluesky.jpg');

// 1. Hero Desktop & Dedicated Mobile (Bright Morning Sunlit Meadow + Blue Sky)
await emitResponsive(heroBrightDesktop, 'hero-desktop', {
  widthLg: 1344,
  widthMd: 820,
  brighten: { brightness: 1.03, saturation: 1.06 },
});
await emitResponsive(heroBrightMobile, 'hero-mobile', {
  widthLg: 768,
  widthMd: 540,
  brighten: { brightness: 1.04, saturation: 1.06 },
});

// 2. Chapter I — Bright Sunlit Countryside & Editorial Portraits
await emitResponsive(ch1Src, 'chapter1-countryside', {
  widthLg: 1344,
  widthMd: 800,
  brighten: { brightness: 1.12, saturation: 1.16 },
  liftShadows: true,
});
await emitResponsive(brideSrc, 'portrait-bride', {
  widthLg: 864,
  widthMd: 560,
  brighten: { brightness: 1.07, saturation: 1.06 },
  liftShadows: true,
});
await emitResponsive(groomBrightSrc, 'portrait-groom', {
  widthLg: 864,
  widthMd: 560,
  brighten: { brightness: 1.04, saturation: 1.05 },
});

// 3. Chapter II — Sunlit Wildflower Garden
await emitResponsive(ch2Src, 'chapter2-garden', {
  widthLg: 1344,
  widthMd: 800,
  brighten: { brightness: 1.09, saturation: 1.14 },
  liftShadows: true,
});

// 4. Chapter III — Sun-Drenched Medieval Courtyard Archway with Climbing Roses & Ivory Curtains
await emitResponsive(ch3CourtyardBright, 'chapter3-courtyard', {
  widthLg: 1344,
  widthMd: 800,
  brighten: { brightness: 1.03, saturation: 1.05 },
});

// 5. Chapter VI — Sunlit Stone Cloister Opening onto Crimson Rose Garden
await emitResponsive(ch6HallBright, 'chapter6-hall', {
  widthLg: 1344,
  widthMd: 800,
  brighten: { brightness: 1.05, saturation: 1.06 },
  liftShadows: true,
});

// 6. Final Chapter — Sunlit Meadow & Couple Walking Toward Castle with Drifting Petals
await emitResponsive(finalBright, 'final-poppies', {
  widthLg: 1344,
  widthMd: 800,
  brighten: { brightness: 1.04, saturation: 1.08 },
});

// 7. Chapter V — Gallery Plates (Bright, sharp, naturally lit)
await emitResponsive(roseMacro, 'gallery-1-rose', {
  widthLg: 1280,
  widthMd: 760,
  resizeOpts: { width: 1280, height: 800, fit: 'cover', position: 'center' },
  brighten: { brightness: 1.08, saturation: 1.06 },
  liftShadows: true,
});
await emitResponsive(rampartsSrc, 'gallery-2-ramparts', {
  widthLg: 864,
  widthMd: 560,
  brighten: { brightness: 1.1, saturation: 1.12 },
  liftShadows: true,
});
await emitResponsive(rosesSunlit, 'gallery-3-horse', {
  widthLg: 1200,
  widthMd: 760,
  resizeOpts: { width: 1200, height: 900, fit: 'cover', position: 'center' },
  brighten: { brightness: 1.04, saturation: 1.08 },
});
await emitResponsive(poppyBlueSky, 'gallery-4-courtyard', {
  widthLg: 900,
  widthMd: 600,
  resizeOpts: { width: 900, height: 1125, fit: 'cover', position: 'center' },
  brighten: { brightness: 1.04, saturation: 1.05 },
});
await emitResponsive(ch6HallBright, 'gallery-5-seal', {
  widthLg: 1280,
  widthMd: 760,
  crop: { left: 160, top: 180, width: 1020, height: 574 },
  brighten: { brightness: 1.06, saturation: 1.08 },
});

console.log('All bright sunlit responsive WebP + JPEG assets built successfully.');
