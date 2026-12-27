/**
 * Texturas do Sistema Solar.
 *
 * Mapas planetários reais (Solar System Scope / CC BY 4.0, baseados em dados
 * NASA) são embutidos localmente pelo Vite e aplicados sobre as superfícies.
 * As funções procedurais em <canvas> continuam aqui como fallback imediato
 * (e para brilho, estrelas, nebulosas e luas secundárias): se algum mapa não
 * carregar, o planeta continua visível com a textura procedural.
 */
import * as THREE from 'three';

import sunUrl from '../assets/textures/sun.webp';
import mercuryUrl from '../assets/textures/mercury.webp';
import venusUrl from '../assets/textures/venus.webp';
import earthUrl from '../assets/textures/earth.webp';
import earthCloudsUrl from '../assets/textures/earth_clouds.webp';
import moonUrl from '../assets/textures/moon.webp';
import marsUrl from '../assets/textures/mars.webp';
import jupiterUrl from '../assets/textures/jupiter.webp';
import saturnUrl from '../assets/textures/saturn.webp';
import saturnRingUrl from '../assets/textures/saturn_ring.webp';
import uranusUrl from '../assets/textures/uranus.webp';
import neptuneUrl from '../assets/textures/neptune.webp';

/** Mapas equirretangulares reais por id de astro (arquivos locais otimizados em WebP). */
export const BODY_TEXTURE_URLS = Object.freeze({
  sol: sunUrl,
  mercurio: mercuryUrl,
  venus: venusUrl,
  terra: earthUrl,
  marte: marsUrl,
  jupiter: jupiterUrl,
  saturno: saturnUrl,
  urano: uranusUrl,
  netuno: neptuneUrl,
});

/** Camada de nuvens da Terra (RGBA: alpha derivado da luminância). */
export const EARTH_CLOUDS_TEXTURE_URL = earthCloudsUrl;

/** Mapa da Lua terrestre. */
export const MOON_TEXTURE_URL = moonUrl;

/** Faixa radial dos anéis de Saturno com canal alpha (u = raio interno → externo). */
export const SATURN_RING_TEXTURE_URL = saturnRingUrl;

const TAU = Math.PI * 2;

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (edge0, edge1, value) => {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};
const clampByte = (value) => Math.max(0, Math.min(255, Math.round(value)));

export function hashSeed(value) {
  const text = String(value);
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hexToRgb(hex) {
  const raw = String(hex || '#ffffff').replace('#', '').trim();
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw.padEnd(6, 'f').slice(0, 6);
  const num = Number.parseInt(full, 16);
  if (!Number.isFinite(num)) return [255, 255, 255];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

const rgba = (color, alpha = 1) =>
  `rgba(${clampByte(color[0])}, ${clampByte(color[1])}, ${clampByte(color[2])}, ${clamp01(alpha).toFixed(3)})`;

const mixRgb = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const scaleRgb = (c, factor) => [clampByte(c[0] * factor), clampByte(c[1] * factor), clampByte(c[2] * factor)];

function sampleRamp(colors, t) {
  if (colors.length === 0) return [255, 255, 255];
  if (colors.length === 1) return [...colors[0]];
  const scaled = clamp01(t) * (colors.length - 1);
  const index = Math.min(colors.length - 2, Math.floor(scaled));
  return mixRgb(colors[index], colors[index + 1], scaled - index);
}

const pal = (palette, fallback = ['#ffffff', '#aaaaaa']) => {
  const source = Array.isArray(palette) && palette.length > 0 ? palette : fallback;
  return source.map(hexToRgb);
};

function makeNoiseLayer(rng, gridW, gridH) {
  const width = Math.max(1, Math.round(gridW));
  const height = Math.max(1, Math.round(gridH));
  const values = new Float32Array(width * height);
  for (let i = 0; i < values.length; i += 1) values[i] = rng();

  return (u, v) => {
    const wrappedU = ((u % 1) + 1) % 1;
    const clampedV = clamp01(v);
    const gx = wrappedU * width;
    const gy = clampedV * height;
    const x0 = Math.floor(gx) % width;
    const x1 = (x0 + 1) % width;
    const yFloor = Math.floor(gy);
    const y0 = Math.min(height - 1, yFloor);
    const y1 = Math.min(height - 1, yFloor + 1);
    let fx = gx - Math.floor(gx);
    let fy = gy - Math.floor(gy);
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    const top = lerp(values[y0 * width + x0], values[y0 * width + x1], fx);
    const bottom = lerp(values[y1 * width + x0], values[y1 * width + x1], fx);
    return lerp(top, bottom, fy);
  };
}

/** FBM periódico em U (não cria emenda no equador do planeta). Retorna valores ~0..1. */
function makeFbm(seed, { octaves = 5, baseW = 4, baseH = 2, gain = 0.52 } = {}) {
  const rng = mulberry32(seed);
  const layers = [];
  let amplitude = 1;
  let total = 0;
  for (let i = 0; i < octaves; i += 1) {
    const width = baseW * 2 ** i;
    const height = Math.max(1, Math.round(baseH * 2 ** i));
    layers.push({ noise: makeNoiseLayer(rng, width, height), amplitude });
    total += amplitude;
    amplitude *= gain;
  }
  return (u, v) => {
    let sum = 0;
    for (let i = 0; i < layers.length; i += 1) {
      sum += layers[i].noise(u, v) * layers[i].amplitude;
    }
    return sum / total;
  };
}

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

function fillPixels(ctx, width, height, pixelFn) {
  const image = ctx.createImageData(width, height);
  const data = image.data;
  for (let y = 0; y < height; y += 1) {
    const v = y / (height - 1);
    for (let x = 0; x < width; x += 1) {
      const u = x / width;
      const color = pixelFn(u, v, x, y);
      const offset = (y * width + x) * 4;
      data[offset] = clampByte(color[0]);
      data[offset + 1] = clampByte(color[1]);
      data[offset + 2] = clampByte(color[2]);
      data[offset + 3] = color[3] === undefined ? 255 : clampByte(color[3]);
    }
  }
  ctx.putImageData(image, 0, 0);
}

function finalizeTexture(canvas, { repeatX = true } = {}) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = repeatX ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function drawCraters(ctx, width, height, rng, count, { strength = 1, maxRadius = 0.016, minRadius = 0.0015 } = {}) {
  for (let i = 0; i < count; i += 1) {
    const cx = rng() * width;
    const cy = (0.06 + rng() * 0.88) * height;
    const unit = rng() * rng();
    const radius = Math.max(1, width * (minRadius + unit * (maxRadius - minRadius)));
    const squash = 0.72 + rng() * 0.5;
    for (const shift of [-width, 0, width]) {
      ctx.save();
      ctx.translate(cx + shift, cy);
      ctx.scale(1, squash);
      const gradient = ctx.createRadialGradient(0, 0, radius * 0.08, 0, 0, radius);
      gradient.addColorStop(0, `rgba(0, 0, 0, ${0.28 * strength})`);
      gradient.addColorStop(0.52, `rgba(0, 0, 0, ${0.14 * strength})`);
      gradient.addColorStop(0.72, `rgba(255, 255, 255, ${0.17 * strength})`);
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
}

function drawOval(ctx, width, height, { cx, cy, rx, ry, stops, stroke = null }) {
  const shiftedX = ((cx % width) + width) % width;
  for (const shift of [-width, 0, width]) {
    const px = shiftedX + shift;
    if (px + rx < 0 || px - rx > width) continue;
    ctx.save();
    ctx.translate(px, cy);
    ctx.scale(1, ry / rx);
    const gradient = ctx.createRadialGradient(0, 0, rx * 0.06, 0, 0, rx);
    for (const [offset, color] of stops) gradient.addColorStop(offset, color);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, TAU);
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = Math.max(1, rx * stroke.width);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.78, rx * 0.78, 0, stroke.start ?? 0.2, stroke.end ?? TAU * 0.86);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function createSunTexture(body) {
  const { canvas, ctx } = makeCanvas(512, 256);
  const colors = pal(body.scene?.palette, ['#fff7cc', '#ffd166', '#ff9f1c', '#ff5e00']);
  const seed = hashSeed(`${body.id}:sun`);
  const f1 = makeFbm(seed, { octaves: 5, baseW: 3, baseH: 2 });
  const f2 = makeFbm(seed + 17, { octaves: 5, baseW: 9, baseH: 5 });
  const f3 = makeFbm(seed + 41, { octaves: 4, baseW: 22, baseH: 11 });

  fillPixels(ctx, 512, 256, (u, v) => {
    const flow = f1(u + 0.035 * Math.sin(v * TAU), v + 0.08 * (f2(u, v) - 0.5));
    const cells = f2(u + 0.05 * (flow - 0.5), v + 0.04 * Math.sin(u * TAU * 3));
    const grain = f3(u, v);
    const tone = clamp01(0.14 + (flow - 0.5) * 0.9 + (cells - 0.5) * 0.6 + (grain - 0.5) * 0.38);
    let color = sampleRamp(colors, tone);
    const hot = smoothstep(0.63, 0.86, cells * 0.55 + grain * 0.55);
    color = mixRgb(color, [255, 252, 236], hot * 0.56);
    const depth = smoothstep(0.7, 0.9, 1 - tone) * 0.22;
    color = mixRgb(color, [255, 120, 26], depth);
    return color;
  });

  const glow = ctx.createRadialGradient(512 * 0.3, 256 * 0.35, 0, 512 * 0.3, 256 * 0.35, 300);
  glow.addColorStop(0, 'rgba(255, 250, 220, 0.28)');
  glow.addColorStop(0.45, 'rgba(255, 196, 86, 0.08)');
  glow.addColorStop(1, 'rgba(255, 120, 20, 0)');
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 256);
  ctx.globalCompositeOperation = 'source-over';

  return finalizeTexture(canvas);
}

function createRockyTexture(body) {
  const { canvas, ctx } = makeCanvas(512, 256);
  const colors = pal(body.scene?.palette, ['#8d8478', '#b7ada0', '#5f574f', '#d8d0c5']);
  const seed = hashSeed(`${body.id}:rocky`);
  const base = makeFbm(seed, { octaves: 6, baseW: 4, baseH: 2 });
  const detail = makeFbm(seed + 13, { octaves: 5, baseW: 13, baseH: 7 });
  const maria = makeFbm(seed + 29, { octaves: 3, baseW: 2, baseH: 1 });
  const ramp = [colors[2], colors[0], colors[1], colors[3] ?? colors[1]];
  const rng = mulberry32(seed + 3);

  fillPixels(ctx, 512, 256, (u, v) => {
    const broad = base(u, v);
    const fine = detail(u, v);
    const dark = maria(u + 0.04, v);
    let tone = 0.2 + broad * 0.55 + (fine - 0.5) * 0.42 + (dark - 0.5) * 0.22;
    const polar = smoothstep(0.36, 0.5, Math.abs(v - 0.5));
    tone -= polar * 0.12;
    let color = sampleRamp(ramp, clamp01(tone));
    const highlight = smoothstep(0.7, 0.92, fine) * 0.2;
    color = mixRgb(color, colors[3] ?? [235, 228, 218], highlight);
    return color;
  });

  drawCraters(ctx, 512, 256, rng, 130, { strength: 0.95, maxRadius: 0.017 });
  drawCraters(ctx, 512, 256, rng, 22, { strength: 0.45, maxRadius: 0.032, minRadius: 0.002 });
  return finalizeTexture(canvas);
}

function createCloudyTexture(body) {
  const { canvas, ctx } = makeCanvas(512, 256);
  const raw = pal(body.scene?.palette, ['#f6d186', '#e8a94e', '#c77b30', '#fff0c2']);
  const ramp = [raw[3] ?? raw[0], raw[0], raw[1], raw[2]];
  const seed = hashSeed(`${body.id}:cloudy`);
  const flow = makeFbm(seed, { octaves: 6, baseW: 3, baseH: 2 });
  const swirl = makeFbm(seed + 11, { octaves: 5, baseW: 7, baseH: 4 });
  const grain = makeFbm(seed + 31, { octaves: 4, baseW: 18, baseH: 9 });

  fillPixels(ctx, 512, 256, (u, v) => {
    const warp = flow(u + 0.04 * Math.sin(v * TAU * 2), v + 0.09 * (swirl(u, v) - 0.5));
    const streak = Math.sin((v * 7.2 + (warp - 0.5) * 2.2 + 0.18 * Math.sin(u * TAU * 2 + v * 5)) * TAU);
    const fine = swirl(u + 0.06 * (flow(u, v) - 0.5), v);
    const tone = clamp01(0.42 + streak * 0.13 + (warp - 0.5) * 0.72 + (fine - 0.5) * 0.32 + (grain(u, v) - 0.5) * 0.16);
    let color = sampleRamp(ramp, tone);
    const cream = smoothstep(0.62, 0.9, warp * 0.55 + (1 - streak) * 0.28 + fine * 0.25);
    color = mixRgb(color, [255, 244, 214], cream * 0.42);
    const pole = smoothstep(0.34, 0.5, Math.abs(v - 0.5)) * 0.12;
    color = scaleRgb(color, 1 - pole);
    return color;
  });

  return finalizeTexture(canvas);
}

function createEarthTexture(body) {
  const { canvas, ctx } = makeCanvas(512, 256);
  const colors = pal(body.scene?.palette, ['#134a9e', '#1f6fd0', '#2f8a4f', '#c9b27c', '#f4f8ff']);
  const deep = colors[0];
  const mid = colors[1];
  const shallow = [56, 150, 214];
  const greenA = colors[2];
  const greenB = [24, 78, 46];
  const desert = colors[3];
  const mountain = [116, 102, 82];
  const ice = colors[4] ?? [244, 248, 255];
  const cloudColor = [248, 251, 255];

  const seed = hashSeed(`${body.id}:earth`);
  const landField = makeFbm(seed, { octaves: 6, baseW: 3, baseH: 2 });
  const terrain = makeFbm(seed + 7, { octaves: 5, baseW: 10, baseH: 5 });
  const sea = makeFbm(seed + 19, { octaves: 4, baseW: 6, baseH: 3 });
  const cloudField = makeFbm(seed + 37, { octaves: 5, baseW: 4, baseH: 3 });
  const cloudDetail = makeFbm(seed + 53, { octaves: 4, baseW: 12, baseH: 6 });

  fillPixels(ctx, 512, 256, (u, v) => {
    const lat = Math.abs(v - 0.5) * 2;
    const landValue = landField(u + 0.02 * Math.sin(v * TAU), v) + (terrain(u, v) - 0.5) * 0.16;
    const detail = terrain(u + 0.05, v);
    let color;

    if (landValue > 0.525) {
      const elevation = smoothstep(0.525, 0.76, landValue);
      const biome = clamp01(detail * 0.85 + (1 - lat) * 0.12 + (landValue - 0.52) * 0.4);
      color = mixRgb(greenB, greenA, biome);
      const arid = smoothstep(0.16, 0.42, 1 - Math.abs(lat - 0.28)) * smoothstep(0.52, 0.78, 1 - detail);
      color = mixRgb(color, desert, arid * 0.64);
      if (elevation > 0.68) color = mixRgb(color, mountain, ((elevation - 0.68) / 0.32) * 0.55);
      const coast = 1 - smoothstep(0.525, 0.56, landValue);
      color = mixRgb(color, [178, 160, 110], coast * 0.35);
    } else {
      const depth = smoothstep(0.525, 0.26, landValue);
      color = mixRgb(shallow, mid, smoothstep(0.525, 0.47, landValue));
      color = mixRgb(color, deep, smoothstep(0.47, 0.24, landValue));
      const current = (sea(u + 0.04 * (detail - 0.5), v) - 0.5) * 0.35;
      color = mixRgb(color, [20, 98, 190], clamp01(current + 0.1) * 0.4);
      color = scaleRgb(color, 1 - depth * 0.06);
    }

    const polarNoise = (detail - 0.5) * 0.1 + (terrain(u * 1.7, v) - 0.5) * 0.06;
    const iceAmount = smoothstep(0.82, 0.965, lat + polarNoise);
    color = mixRgb(color, ice, iceAmount * 0.94);

    const swirl = cloudField(u + 0.035 * Math.sin(v * TAU * 2.2), v + 0.06 * (cloudDetail(u, v) - 0.5));
    const banded = 0.5 + 0.5 * Math.sin(v * 17 + swirl * 7 + u * TAU * 1.5);
    const clouds = smoothstep(0.54, 0.74, swirl * 0.78 + cloudDetail(u, v) * 0.22 + (banded - 0.5) * 0.12);
    const cloudAmount = clouds * (0.38 + 0.5 * smoothstep(0.06, 0.3, lat) * (1 - smoothstep(0.75, 0.98, lat)) + 0.25 * smoothstep(0.72, 0.95, lat));
    color = mixRgb(color, cloudColor, clamp01(cloudAmount) * 0.8);
    return color;
  });

  return finalizeTexture(canvas);
}

function createMarsTexture(body) {
  const { canvas, ctx } = makeCanvas(512, 256);
  const raw = pal(body.scene?.palette, ['#c1440e', '#e07a3f', '#8c2f0d', '#f3c6a0']);
  const ramp = [raw[2], raw[0], raw[1], raw[3]];
  const seed = hashSeed(`${body.id}:mars`);
  const base = makeFbm(seed, { octaves: 6, baseW: 4, baseH: 2 });
  const detail = makeFbm(seed + 9, { octaves: 5, baseW: 12, baseH: 6 });
  const regions = makeFbm(seed + 23, { octaves: 3, baseW: 2, baseH: 1 });
  const rng = mulberry32(seed + 5);

  fillPixels(ctx, 512, 256, (u, v) => {
    const lat = Math.abs(v - 0.5) * 2;
    const broad = base(u + 0.03 * Math.sin(v * TAU), v);
    const fine = detail(u, v);
    const region = regions(u, v);
    let tone = 0.24 + (broad - 0.5) * 0.78 + (fine - 0.5) * 0.34 + (region - 0.5) * 0.5 + lat * 0.05;
    let color = sampleRamp(ramp, clamp01(tone));
    const dark = smoothstep(0.42, 0.28, region);
    color = scaleRgb(color, 1 - dark * 0.18);
    const dust = smoothstep(0.6, 0.85, fine) * 0.2;
    color = mixRgb(color, [238, 172, 122], dust);
    const capNoise = (fine - 0.5) * 0.08 + (detail(u * 1.6, 0.5) - 0.5) * 0.05;
    const cap = smoothstep(0.88, 0.955, lat + capNoise);
    color = mixRgb(color, [244, 232, 220], cap * 0.95);
    const frost = smoothstep(0.8, 0.9, lat + capNoise * 1.4) * 0.22;
    color = mixRgb(color, [232, 202, 180], frost);
    return color;
  });

  drawCraters(ctx, 512, 256, rng, 46, { strength: 0.5, maxRadius: 0.013 });
  return finalizeTexture(canvas);
}

function createBandsTexture(body) {
  const { canvas, ctx } = makeCanvas(512, 256);
  const isJupiter = body.id === 'jupiter';
  const raw = pal(
    body.scene?.palette,
    isJupiter ? ['#d8b48c', '#b9825a', '#f0dcc0', '#8a5a3c', '#c96a4b'] : ['#e6d3a3', '#c9b07a', '#f4e8c8', '#a88a56']
  );
  const ramp = isJupiter
    ? [raw[3] ?? [111, 74, 53], raw[1] ?? [185, 130, 90], raw[0] ?? [216, 180, 140], raw[2] ?? [240, 220, 192]]
    : [raw[3] ?? [138, 118, 85], raw[1] ?? [201, 176, 122], raw[0] ?? [230, 211, 163], raw[2] ?? [244, 232, 200]];
  const seed = hashSeed(`${body.id}:bands`);
  const warpField = makeFbm(seed, { octaves: 5, baseW: 4, baseH: 3 });
  const streakField = makeFbm(seed + 11, { octaves: 5, baseW: 14, baseH: 9 });
  const slowField = makeFbm(seed + 29, { octaves: 3, baseW: 2, baseH: 1 });
  const bandCount = isJupiter ? 12 : 15;
  const contrast = isJupiter ? 0.44 : 0.3;
  const poleColor = isJupiter ? raw[3] ?? [112, 78, 62] : raw[3] ?? [136, 116, 82];

  fillPixels(ctx, 512, 256, (u, v) => {
    const lat = Math.abs(v - 0.5) * 2;
    const envelope = Math.sin(Math.PI * clamp01(v));
    const warp = (warpField(u, v) - 0.5) * (isJupiter ? 0.14 : 0.075) * (0.35 + envelope);
    const vv = clamp01(v + warp + (slowField(u, v) - 0.5) * (isJupiter ? 0.035 : 0.02));
    const phase = vv * bandCount * TAU + 0.65 * Math.sin(vv * bandCount * TAU * 0.5 + 1.4);
    const band = 0.5 + 0.5 * Math.sin(phase);
    const streak = (streakField(u * 1.4 + 0.03 * Math.sin(v * TAU * 3), vv * 2.2) - 0.5) * 2;
    let tone = 0.5 + (band - 0.5) * contrast * 2 + streak * (isJupiter ? 0.07 : 0.045) + (warpField(u, v) - 0.5) * 0.2;
    let color = sampleRamp(ramp, clamp01(tone));
    const fineStreak = smoothstep(0.32, 0.82, streakField(u * 2.1, vv * 2.7));
    color = mixRgb(color, isJupiter ? [250, 235, 212] : [255, 247, 224], fineStreak * (isJupiter ? 0.14 : 0.12));
    const polar = smoothstep(0.68, 1, lat) * (isJupiter ? 0.42 : 0.5);
    color = mixRgb(color, poleColor, polar);
    if (isJupiter) {
      const belt = smoothstep(0.58, 0.84, Math.sin(vv * TAU * 3.2 + 0.8) * 0.5 + 0.5) * (1 - polar) * 0.2;
      color = mixRgb(color, raw[4] ?? [201, 106, 75], belt);
    }
    return color;
  });

  if (isJupiter) {
    drawOval(ctx, 512, 256, {
      cx: 512 * 0.67,
      cy: 256 * 0.64,
      rx: 512 * 0.072,
      ry: 256 * 0.086,
      stops: [
        [0, 'rgba(142, 52, 38, 0.96)'],
        [0.42, 'rgba(190, 86, 56, 0.92)'],
        [0.72, 'rgba(225, 146, 102, 0.6)'],
        [1, 'rgba(232, 168, 122, 0)'],
      ],
      stroke: { color: 'rgba(255, 224, 196, 0.26)', width: 0.08, start: 0.15, end: TAU * 0.87 },
    });
    drawOval(ctx, 512, 256, {
      cx: 512 * 0.67,
      cy: 256 * 0.625,
      rx: 512 * 0.028,
      ry: 256 * 0.035,
      stops: [
        [0, 'rgba(255, 226, 198, 0.25)'],
        [0.55, 'rgba(250, 214, 180, 0.16)'],
        [1, 'rgba(250, 214, 180, 0)'],
      ],
    });
  } else {
    drawOval(ctx, 512, 256, {
      cx: 512 * 0.47,
      cy: 256 * 0.34,
      rx: 512 * 0.018,
      ry: 256 * 0.022,
      stops: [
        [0, 'rgba(255, 247, 226, 0.45)'],
        [1, 'rgba(255, 247, 226, 0)'],
      ],
    });
  }

  return finalizeTexture(canvas);
}

function createIceTexture(body) {
  const { canvas, ctx } = makeCanvas(512, 256);
  const isUranus = body.id === 'urano';
  const raw = pal(
    body.scene?.palette,
    isUranus ? ['#a7e8ea', '#7fd4dc', '#c9f5f3', '#5fb6c4'] : ['#2f54c9', '#3f74e0', '#1d3a94', '#7fb0ff']
  );
  const ramp = isUranus
    ? [raw[3], raw[1], raw[0], raw[2]]
    : [raw[2], raw[0], raw[1], raw[3]];
  const seed = hashSeed(`${body.id}:ice`);
  const flow = makeFbm(seed, { octaves: 5, baseW: 3, baseH: 2 });
  const streak = makeFbm(seed + 9, { octaves: 5, baseW: 12, baseH: 5 });
  const detail = makeFbm(seed + 31, { octaves: 4, baseW: 20, baseH: 9 });

  fillPixels(ctx, 512, 256, (u, v) => {
    const lat = Math.abs(v - 0.5) * 2;
    const envelope = Math.sin(Math.PI * clamp01(v));
    const broad = flow(u + 0.03 * Math.sin(v * TAU * 2), v);
    const fine = streak(u + 0.05 * (broad - 0.5), v + 0.03 * (flow(u, v) - 0.5));
    let tone;
    if (isUranus) {
      const bands = Math.sin(v * 15 * TAU + broad * 3) * 0.5 + 0.5;
      tone = 0.42 + (broad - 0.5) * 0.34 + (fine - 0.5) * 0.16 + (bands - 0.5) * 0.07 * envelope;
      const haze = smoothstep(0.7, 0.9, fine) * 0.18;
      let color = sampleRamp(ramp, clamp01(tone));
      color = mixRgb(color, [232, 252, 252], haze);
      const pole = smoothstep(0.55, 0.95, lat) * 0.22;
      color = mixRgb(color, raw[2] ?? [201, 245, 243], pole);
      return color;
    }
    const bands = Math.sin(v * 11 * TAU + broad * 4.2) * 0.5 + 0.5;
    tone = 0.34 + (broad - 0.5) * 0.6 + (fine - 0.5) * 0.3 + (bands - 0.5) * 0.16 * envelope + (detail(u, v) - 0.5) * 0.12;
    let color = sampleRamp(ramp, clamp01(tone));
    const streamer = smoothstep(0.6, 0.82, fine) * 0.28 * (0.35 + envelope);
    color = mixRgb(color, [154, 196, 255], streamer);
    const darkPole = smoothstep(0.68, 1, lat) * 0.22;
    color = mixRgb(color, raw[2] ?? [29, 58, 148], darkPole);
    return color;
  });

  if (!isUranus) {
    drawOval(ctx, 512, 256, {
      cx: 512 * 0.34,
      cy: 256 * 0.6,
      rx: 512 * 0.07,
      ry: 256 * 0.075,
      stops: [
        [0, 'rgba(14, 30, 92, 0.88)'],
        [0.55, 'rgba(20, 42, 116, 0.62)'],
        [1, 'rgba(24, 52, 140, 0)'],
      ],
    });
    drawOval(ctx, 512, 256, {
      cx: 512 * 0.42,
      cy: 256 * 0.72,
      rx: 512 * 0.11,
      ry: 256 * 0.022,
      stops: [
        [0, 'rgba(236, 246, 255, 0.72)'],
        [0.55, 'rgba(220, 236, 255, 0.36)'],
        [1, 'rgba(220, 236, 255, 0)'],
      ],
    });
    drawOval(ctx, 512, 256, {
      cx: 512 * 0.76,
      cy: 256 * 0.28,
      rx: 512 * 0.085,
      ry: 256 * 0.018,
      stops: [
        [0, 'rgba(226, 240, 255, 0.55)'],
        [1, 'rgba(226, 240, 255, 0)'],
      ],
    });
  }

  return finalizeTexture(canvas);
}

export function createBodyTexture(body) {
  const type = body?.scene?.textureType;
  switch (type) {
    case 'sun':
      return createSunTexture(body);
    case 'earth':
      return createEarthTexture(body);
    case 'mars':
      return createMarsTexture(body);
    case 'cloudy':
      return createCloudyTexture(body);
    case 'bands':
      return createBandsTexture(body);
    case 'ice':
      return createIceTexture(body);
    case 'rocky':
    default:
      return createRockyTexture(body);
  }
}

export function createMoonTexture(color = '#cbd5e1', seed = 1) {
  const { canvas, ctx } = makeCanvas(128, 64);
  const base = hexToRgb(color);
  const rng = mulberry32(seed);
  const fbm = makeFbm(seed, { octaves: 4, baseW: 4, baseH: 2 });
  fillPixels(ctx, 128, 64, (u, v) => {
    const value = fbm(u, v);
    let factor = 0.74 + value * 0.48;
    const crater = smoothstep(0.62, 0.8, fbm(u + 0.07, v + 0.11));
    factor *= 1 - crater * 0.14;
    return scaleRgb(base, factor);
  });
  drawCraters(ctx, 128, 64, rng, 30, { strength: 0.75, maxRadius: 0.03 });
  return finalizeTexture(canvas);
}

export function createGlowTexture(colors = ['#fff3b0', '#ff9d2e', '#ff4d00']) {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const list = (Array.isArray(colors) && colors.length ? colors : ['#fff3b0', '#ff9d2e', '#ff4d00']).map(hexToRgb);
  const c0 = list[0];
  const c1 = list[1] ?? list[0];
  const c2 = list[2] ?? c1;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, rgba(c0, 0.98));
  gradient.addColorStop(0.16, rgba(c0, 0.78));
  gradient.addColorStop(0.34, rgba(c1, 0.44));
  gradient.addColorStop(0.58, rgba(c2, 0.16));
  gradient.addColorStop(0.82, rgba(c2, 0.04));
  gradient.addColorStop(1, rgba(c2, 0));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createStarTexture() {
  const size = 64;
  const { canvas, ctx } = makeCanvas(size, size);
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.22, 'rgba(255, 255, 255, 0.92)');
  gradient.addColorStop(0.48, 'rgba(255, 255, 255, 0.34)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createNebulaTexture(color = '#5b6cff') {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const rgb = hexToRgb(color);
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, rgba(rgb, 0.55));
  gradient.addColorStop(0.35, rgba(rgb, 0.28));
  gradient.addColorStop(0.7, rgba(rgb, 0.08));
  gradient.addColorStop(1, rgba(rgb, 0));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createRingTexture(palette = ['#f4e8c8', '#cbb68b', '#8a7655', '#fff6dd'], seed = 7) {
  const width = 512;
  const height = 24;
  const { canvas, ctx } = makeCanvas(width, height);
  const colors = pal(palette, ['#f4e8c8', '#cbb68b', '#8a7655', '#fff6dd']);
  const slow = makeFbm(seed, { octaves: 4, baseW: 7, baseH: 1 });
  const fine = makeFbm(seed + 13, { octaves: 4, baseW: 31, baseH: 1 });
  const rng = mulberry32(seed + 5);
  const ringlets = Array.from({ length: 26 }, () => 0.72 + rng() * 0.55);

  for (let x = 0; x < width; x += 1) {
    const t = x / (width - 1);
    const broad = slow(t, 0.5);
    const detail = fine(t, 0.5);
    const ringlet = ringlets[Math.min(ringlets.length - 1, Math.floor(t * ringlets.length))];
    const envelope = smoothstep(0, 0.055, t) * (1 - smoothstep(0.9, 1, t));
    const cassini = 1 - 0.94 * Math.exp(-(((t - 0.61) / 0.034) ** 2));
    const innerGap = 1 - 0.48 * Math.exp(-(((t - 0.285) / 0.017) ** 2));
    const outerGap = 1 - 0.42 * Math.exp(-(((t - 0.82) / 0.019) ** 2));
    const alpha = clamp01(envelope * cassini * innerGap * outerGap * (0.34 + broad * 0.46 + detail * 0.34) * ringlet);
    const color = sampleRamp(colors, clamp01(0.15 + t * 0.42 + (detail - 0.5) * 0.36 + (broad - 0.5) * 0.25));
    ctx.fillStyle = rgba(color, alpha * 0.96);
    ctx.fillRect(x, 0, 1, height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
