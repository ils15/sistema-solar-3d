#!/usr/bin/env node
/**
 * Prepara os mapas planetários realistas usados em src/assets/textures/.
 *
 * Fonte: Solar System Scope (https://www.solarsystemscope.com/textures/), CC BY 4.0,
 * obtidos via Wikimedia Commons (Category:Solar System Scope). Veja CREDITS.md.
 *
 * Uso (opcional — os WebP finais já estão versionados no repositório):
 *   npm install --no-save sharp
 *   node scripts/prepare-textures.mjs
 *
 * O script baixa os originais para a pasta temporária do sistema, redimensiona com
 * Lanczos, converte para WebP e grava os arquivos finais em src/assets/textures/.
 * Nuvens da Terra recebem alpha derivado da luminância; os anéis de Saturno são
 * reduzidos para uma faixa radial 1024×64 com alpha preservado.
 */
import { createRequire } from 'node:module';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
let sharp;
try {
  sharp = require('sharp');
} catch {
  console.error('sharp não encontrado. Rode: npm install --no-save sharp');
  process.exit(1);
}

const APP_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_DIR = join(APP_ROOT, 'src', 'assets', 'textures');
const WORK_DIR = join(tmpdir(), 'solar-system-3d-texture-cache');
const RAW_DIR = join(WORK_DIR, 'raw');
for (const dir of [RAW_DIR, OUTPUT_DIR]) mkdirSync(dir, { recursive: true });

const SOURCES = {
  sun: 'https://upload.wikimedia.org/wikipedia/commons/a/a4/Solarsystemscope_texture_8k_sun.jpg',
  mercury: 'https://upload.wikimedia.org/wikipedia/commons/9/92/Solarsystemscope_texture_2k_mercury.jpg',
  venus: 'https://upload.wikimedia.org/wikipedia/commons/5/57/Solarsystemscope_texture_4k_venus_atmosphere.jpg',
  earth: 'https://upload.wikimedia.org/wikipedia/commons/0/04/Solarsystemscope_texture_8k_earth_daymap.jpg',
  earth_clouds: 'https://upload.wikimedia.org/wikipedia/commons/e/ed/Solarsystemscope_texture_2k_earth_clouds.jpg',
  moon: 'https://upload.wikimedia.org/wikipedia/commons/2/26/Solarsystemscope_texture_2k_moon.jpg',
  mars: 'https://upload.wikimedia.org/wikipedia/commons/4/46/Solarsystemscope_texture_2k_mars.jpg',
  jupiter: 'https://upload.wikimedia.org/wikipedia/commons/5/5e/Solarsystemscope_texture_8k_jupiter.jpg',
  saturn: 'https://upload.wikimedia.org/wikipedia/commons/1/1e/Solarsystemscope_texture_8k_saturn.jpg',
  saturn_ring: 'https://upload.wikimedia.org/wikipedia/commons/2/29/Solarsystemscope_texture_8k_saturn_ring_alpha.png',
  uranus: 'https://upload.wikimedia.org/wikipedia/commons/9/95/Solarsystemscope_texture_2k_uranus.jpg',
  neptune: 'https://upload.wikimedia.org/wikipedia/commons/1/1e/Solarsystemscope_texture_2k_neptune.jpg',
};

const USER_AGENT = 'SolarSystem3D-EducationalProject/1.0 (local asset preparation)';

const WEBP_JOBS = [
  ['sun', 2048, 1024, 86],
  ['mercury', 2048, 1024, 86],
  ['venus', 2048, 1024, 86],
  ['earth', 2048, 1024, 86],
  ['moon', 1024, 512, 84],
  ['mars', 2048, 1024, 86],
  ['jupiter', 2048, 1024, 86],
  ['saturn', 2048, 1024, 86],
  ['uranus', 2048, 1024, 86],
  ['neptune', 2048, 1024, 86],
];

async function downloadRaw(name, url) {
  const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  const file = join(RAW_DIR, `${name}${name === 'saturn_ring' ? '.png' : '.jpg'}`);
  writeFileSync(file, buffer);
  console.log(`baixado ${name}: ${(buffer.length / 1024 / 1024).toFixed(2)} MB`);
  return file;
}

async function processClouds(rawClouds) {
  const width = 1024;
  const height = 512;
  const { data, info } = await sharp(rawClouds)
    .resize(width, height, { fit: 'fill', kernel: 'lanczos3' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const rgba = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    // Nuvens brancas ficam opacas; o fundo preto vira transparente.
    const alpha = Math.max(0, Math.min(255, (luminance - 12) * 1.18));
    rgba[j] = r;
    rgba[j + 1] = g;
    rgba[j + 2] = b;
    rgba[j + 3] = alpha;
  }

  const out = join(OUT_DIR, 'earth_clouds.webp');
  await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } })
    .webp({ quality: 80, alphaQuality: 90, effort: 6 })
    .toFile(out);
  console.log(`processado earth_clouds.webp: ${(statSync(out).size / 1024).toFixed(0)} KB (alpha)`);
}

async function main() {
  const raw = {};
  for (const [name, url] of Object.entries(SOURCES)) raw[name] = await downloadRaw(name, url);

  for (const [name, width, height, quality] of WEBP_JOBS) {
    const out = join(OUT_DIR, `${name}.webp`);
    await sharp(raw[name])
      .resize(width, height, { fit: 'fill', kernel: 'lanczos3' })
      .webp({ quality, effort: 6 })
      .toFile(out);
    console.log(`processado ${name}.webp: ${(statSync(out).size / 1024).toFixed(0)} KB`);
  }

  await processClouds(raw.earth_clouds);

  const ringOut = join(OUT_DIR, 'saturn_ring.webp');
  await sharp(raw.saturn_ring)
    .resize(1024, 64, { fit: 'fill', kernel: 'lanczos3' })
    .webp({ lossless: true, effort: 6 })
    .toFile(ringOut);
  console.log(`processado saturn_ring.webp: ${(statSync(ringOut).size / 1024).toFixed(0)} KB`);
  console.log(`\nArquivos finais em ${OUTPUT_DIR}`);
}

await main();
