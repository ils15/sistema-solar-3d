/**
 * Cena 3D animada do Sistema Solar — Three.js.
 * API e comportamento definidos em CONTRACT.md (seção 4).
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  BODY_TEXTURE_URLS,
  EARTH_CLOUDS_TEXTURE_URL,
  MOON_TEXTURE_URL,
  SATURN_RING_TEXTURE_URL,
  createBodyTexture,
  createGlowTexture,
  createMoonTexture,
  createNebulaTexture,
  createRingTexture,
  createStarTexture,
  hashSeed,
  mulberry32,
} from './textures.js';

const TAU = Math.PI * 2;
const DEFAULT_CAMERA_FOV = 48;
const OVERVIEW_TILT_Y = 0.42;
const OVERVIEW_TILT_Z = 0.91;
const ORBIT_FOCUS = Object.freeze({ radial: -0.82, tangent: 0.42, vertical: 0.46 });
const ORBIT_FOCUS_LENGTH = Math.hypot(ORBIT_FOCUS.radial, ORBIT_FOCUS.tangent, ORBIT_FOCUS.vertical);
const WORLD_UP = new THREE.Vector3(0, 1, 0);

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function createEmptyController() {
  const noop = () => {};
  return {
    focusBody: noop,
    setPaused: noop,
    setSpeed: noop,
    setOrbitsVisible: noop,
    setLabelsVisible: noop,
    resetView: noop,
    resize: noop,
    dispose: noop,
    getSelection: () => null,
  };
}

export function createSolarSystem(options = {}) {
  const {
    container,
    labelsContainer,
    bodies = [],
    reducedMotion = false,
    startPaused = false,
    onSelect,
    onProgress,
    onReady,
    onError,
  } = options || {};

  const reportError = (error) => {
    try {
      onError?.(error instanceof Error ? error : new Error(String(error)));
    } catch {
      /* um callback de erro nunca deve derrubar a cena */
    }
  };
  const reportProgress = (fraction) => {
    try {
      onProgress?.(clamp(fraction, 0, 1));
    } catch {
      /* ignora callbacks de progresso com defeito */
    }
  };

  let renderer;
  try {
    if (!container || !(container instanceof HTMLElement)) {
      throw new Error('Contêiner da cena 3D não encontrado.');
    }
    if (!labelsContainer || !(labelsContainer instanceof HTMLElement)) {
      throw new Error('Contêiner de rótulos da cena 3D não encontrado.');
    }
    if (!Array.isArray(bodies) || bodies.length === 0) {
      throw new Error('Dados dos astros não foram fornecidos à cena 3D.');
    }
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      stencil: false,
    });
  } catch (error) {
    reportError(error);
    return createEmptyController();
  }

  let disposed = false;
  let readyNotified = false;
  let firstFrameRendered = false;
  let textureJobsSettled = false;
  let pendingTextureJobs = 0;
  let totalTextureJobs = 0;
  let assetsTimeout = 0;
  let paused = Boolean(startPaused);
  let speed = 1;
  let elapsed = 0;
  let orbitsVisible = true;
  let labelsVisible = true;
  let focusId = null;
  let cameraTween = null;
  let followingId = null;
  let hasUserInteracted = false;
  let contextLostReported = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(DEFAULT_CAMERA_FOV, 1, 0.1, 1800);
  let lastFrameTime = performance.now();
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const tmpVec = new THREE.Vector3();
  const tmpVecB = new THREE.Vector3();
  const lastAnchorPos = new THREE.Vector3();
  const lastRadial = new THREE.Vector3(1, 0, 0);
  const lastTangent = new THREE.Vector3(0, 0, 1);

  const orbitGroup = new THREE.Group();
  const systemGroup = new THREE.Group();
  const starGroup = new THREE.Group();
  scene.add(starGroup);
  scene.add(systemGroup);
  scene.add(orbitGroup);

  const bodyEntries = new Map();
  const labels = new Map();
  const pickTargets = [];
  const planets = [];
  const orbitLines = [];
  let sunEntry = null;
  let beltMesh = null;
  let beltGroup = null;
  let overviewFitCircles = [];

  const size = { width: 1, height: 1 };
  let resizeObserver = null;
  let contextLostHandler = null;
  let pointerDown = null;
  const activePointers = new Set();

  const disposeTextures = new Set();
  const textureLoader = new THREE.TextureLoader();

  function applyProgress(fraction) {
    reportProgress(fraction);
  }

  // ---------------------------------------------------------------------------
  // Mapas planetários reais (assíncronos) com fallback procedural
  // ---------------------------------------------------------------------------
  function configureRealTexture(texture, { clamp = false } = {}) {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
    return texture;
  }

  function decrementPendingTextureJobs() {
    pendingTextureJobs = Math.max(0, pendingTextureJobs - 1);
  }

  function maybeNotifyReady() {
    if (disposed || readyNotified || !firstFrameRendered || !textureJobsSettled) return;
    readyNotified = true;
    applyProgress(1);
    try {
      onReady?.();
    } catch {
      /* callback do app */
    }
  }

  function finishTextureJobsIfDone() {
    if (pendingTextureJobs > 0 || textureJobsSettled) return;
    textureJobsSettled = true;
    window.clearTimeout(assetsTimeout);
    assetsTimeout = 0;
    applyProgress(0.99);
    maybeNotifyReady();
  }

  /**
   * Carrega um mapa real local e aplica via callback. Enquanto carrega (ou se
   * falhar), a textura procedural criada em buildSun/buildPlanet permanece.
   */
  function queueRealTexture(url, apply, { clamp = false } = {}) {
    if (!url) return;
    totalTextureJobs += 1;
    pendingTextureJobs += 1;
    textureLoader.load(
      url,
      (texture) => {
        decrementPendingTextureJobs();
        if (disposed) {
          texture.dispose();
          finishTextureJobsIfDone();
          return;
        }
        configureRealTexture(texture, { clamp });
        disposeTextures.add(texture);
        try {
          apply(texture);
          if (!textureJobsSettled) {
            const completed = totalTextureJobs - pendingTextureJobs;
            applyProgress(0.93 + (completed / Math.max(1, totalTextureJobs)) * 0.05);
          }
        } catch {
          disposeTextures.delete(texture);
          texture.dispose();
        }
        finishTextureJobsIfDone();
      },
      undefined,
      () => {
        // Mantém o fallback procedural deste mapa; não bloqueia o restante da cena.
        decrementPendingTextureJobs();
        finishTextureJobsIfDone();
      }
    );
  }

  function swapMaterialTexture(material, realTexture, previousTexture = material.map) {
    material.map = realTexture;
    material.needsUpdate = true;
    if (previousTexture && previousTexture !== realTexture) {
      disposeTextures.delete(previousTexture);
      previousTexture.dispose();
    }
  }

  function startTextureLoadingWatchdog() {
    if (textureJobsSettled) return;
    if (pendingTextureJobs <= 0) {
      textureJobsSettled = true;
      applyProgress(0.99);
      return;
    }
    // Segurança: se algum asset local demorar/falhar, libera a cena com os
    // fallbacks procedurais em vez de prender o loader.
    assetsTimeout = window.setTimeout(() => {
      if (textureJobsSettled || disposed) return;
      pendingTextureJobs = 0;
      finishTextureJobsIfDone();
    }, 6000);
  }

  // ---------------------------------------------------------------------------
  // Renderer
  // ---------------------------------------------------------------------------
  renderer.domElement.className = 'scene-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.querySelectorAll('.scene-canvas').forEach((node) => node.remove());
  container.appendChild(renderer.domElement);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x03040a, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.rotateSpeed = 0.55;
  controls.zoomSpeed = 0.82;
  controls.minDistance = 1.25;
  controls.maxDistance = 150;

  // ---------------------------------------------------------------------------
  // Luzes
  // ---------------------------------------------------------------------------
  scene.add(new THREE.AmbientLight(0xa8b4e8, 0.42));
  scene.add(new THREE.HemisphereLight(0xb8c6ff, 0x0b0d1d, 0.38));
  const sunLight = new THREE.PointLight(0xfff0d6, 4, 0, 0);
  scene.add(sunLight);

  // ---------------------------------------------------------------------------
  // Céu: estrelas,Via Láctea estilizada e nebulosas
  // ---------------------------------------------------------------------------
  function buildStarfield() {
    const starTexture = createStarTexture();
    disposeTextures.add(starTexture);
    const rng = mulberry32(90210);
    const bandNormal = new THREE.Vector3(0.42, 0.72, 0.55).normalize();
    const bandU = new THREE.Vector3(1, 0, 0).cross(bandNormal).normalize();
    const bandV = bandNormal.clone().cross(bandU).normalize();

    const layers = [
      {
        count: 2600,
        minRadius: 300,
        maxRadius: 560,
        size: 1.0,
        opacity: 0.92,
        bandShare: 0.38,
        colors: ['#ffffff', '#dbe7ff', '#bcd2ff', '#ffe9c4', '#ffd2a6', '#c7f2ff'],
      },
      {
        count: 520,
        minRadius: 290,
        maxRadius: 520,
        size: 1.85,
        opacity: 1,
        bandShare: 0.18,
        colors: ['#ffffff', '#eaf2ff', '#cfe0ff', '#fff2d6', '#b9d4ff'],
      },
    ];

    for (const layer of layers) {
      const positions = new Float32Array(layer.count * 3);
      const colors = new Float32Array(layer.count * 3);
      for (let i = 0; i < layer.count; i += 1) {
        const radius = layer.minRadius + rng() * (layer.maxRadius - layer.minRadius);
        let x;
        let y;
        let z;
        if (rng() < layer.bandShare) {
          const azimuth = rng() * TAU;
          const gaussian = (rng() + rng() + rng() - 1.5) * 0.17;
          const inPlane = tmpVec
            .copy(bandU)
            .multiplyScalar(Math.cos(azimuth))
            .addScaledVector(bandV, Math.sin(azimuth))
            .addScaledVector(bandNormal, gaussian)
            .normalize();
          x = inPlane.x * radius;
          y = inPlane.y * radius;
          z = inPlane.z * radius;
        } else {
          const cosTheta = rng() * 2 - 1;
          const sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta));
          const azimuth = rng() * TAU;
          x = Math.cos(azimuth) * sinTheta * radius;
          y = cosTheta * radius;
          z = Math.sin(azimuth) * sinTheta * radius;
        }
        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
        const color = new THREE.Color(layer.colors[Math.floor(rng() * layer.colors.length)]);
        const brightness = 0.72 + rng() * 0.28;
        colors[i * 3] = color.r * brightness;
        colors[i * 3 + 1] = color.g * brightness;
        colors[i * 3 + 2] = color.b * brightness;
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const material = new THREE.PointsMaterial({
        size: layer.size,
        map: starTexture,
        transparent: true,
        opacity: layer.opacity,
        depthTest: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
        sizeAttenuation: true,
        toneMapped: false,
      });
      const points = new THREE.Points(geometry, material);
      points.frustumCulled = false;
      points.renderOrder = -20;
      starGroup.add(points);
    }

    const nebulaSpecs = [
      { color: '#5b6cff', position: [-330, 160, -430], scale: 430, opacity: 0.22 },
      { color: '#7c3aed', position: [360, -110, -470], scale: 480, opacity: 0.17 },
      { color: '#0ea5e9', position: [250, 250, 420], scale: 370, opacity: 0.13 },
      { color: '#db2777', position: [-420, -190, 310], scale: 400, opacity: 0.12 },
      { color: '#2563eb', position: [0, -350, -170], scale: 520, opacity: 0.12 },
    ];
    for (const spec of nebulaSpecs) {
      const texture = createNebulaTexture(spec.color);
      disposeTextures.add(texture);
      const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        opacity: spec.opacity,
        depthTest: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      });
      const sprite = new THREE.Sprite(material);
      sprite.position.set(...spec.position);
      sprite.scale.setScalar(spec.scale);
      sprite.renderOrder = -25;
      starGroup.add(sprite);
    }
  }

  // ---------------------------------------------------------------------------
  // Sol
  // ---------------------------------------------------------------------------
  function buildSun(body) {
    const config = body.scene || {};
    const radius = Number(config.radius) || 2.5;
    const group = new THREE.Group();
    group.name = `body-${body.id}`;
    systemGroup.add(group);

    const texture = createBodyTexture(body);
    disposeTextures.add(texture);
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      color: 0xffffff,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 48), material);
    mesh.userData.bodyId = body.id;
    group.add(mesh);
    pickTargets.push(mesh);
    queueRealTexture(BODY_TEXTURE_URLS[body.id], (realTexture) => swapMaterialTexture(material, realTexture));

    const glowTexture = createGlowTexture(config.glow || ['#fff3b0', '#ff9d2e', '#ff4d00']);
    disposeTextures.add(glowTexture);

    const glowInner = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: 0xffffff,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      })
    );
    glowInner.scale.setScalar(radius * 6.0);
    glowInner.renderOrder = 1;
    group.add(glowInner);

    const glowOuter = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: 0xffc27a,
        transparent: true,
        opacity: 0.32,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      })
    );
    glowOuter.scale.setScalar(radius * 11.5);
    glowOuter.renderOrder = 1;
    group.add(glowOuter);

    const entry = {
      body,
      anchor: group,
      radius,
      isSun: true,
      rotationSpeed: Number(config.rotationSpeed) || 0.045,
      labelLift: radius * 1.35,
      mesh,
      glowInner,
      glowOuter,
      glowBaseInner: radius * 6.0,
      glowBaseOuter: radius * 11.5,
      orbitLine: null,
    };
    bodyEntries.set(body.id, entry);
    sunEntry = entry;
  }

  // ---------------------------------------------------------------------------
  // Planetas, anéis e luas
  // ---------------------------------------------------------------------------
  function buildMoons(body, tiltGroup, radius, seed) {
    const definitions = Array.isArray(body.scene?.moons) ? body.scene.moons : [];
    const moons = [];
    definitions.forEach((moon, index) => {
      const moonRadius = Math.max(0.018, (Number(moon.radius) || 0.1) * radius);
      const orbitDistance = Math.max(moonRadius * 1.8, (Number(moon.orbitRadius) || 2) * radius);
      const geometry = new THREE.SphereGeometry(moonRadius, moonRadius < 0.07 ? 14 : 22, moonRadius < 0.07 ? 10 : 16);
      const texture = createMoonTexture(moon.color || '#cbd5e1', seed + index * 13);
      disposeTextures.add(texture);
      const material = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.92,
        metalness: 0.02,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = `moon-${moon.name || index}`;
      tiltGroup.add(mesh);
      if (moon.name === 'Lua') {
        queueRealTexture(MOON_TEXTURE_URL, (realTexture) => swapMaterialTexture(material, realTexture), { clamp: true });
      }
      moons.push({
        mesh,
        orbitDistance,
        speed: Number(moon.speed) || 1,
        phase: Number(moon.phase) || 0,
        spin: 0.25 + index * 0.07,
      });
    });
    return moons;
  }

  function buildRing(body, tiltGroup, radius, seed) {
    const config = body.scene?.rings;
    if (!config) return null;
    const inner = Math.max(radius * 1.05, radius * (Number(config.inner) || 1.4));
    const outer = Math.max(inner + radius * 0.1, radius * (Number(config.outer) || 2.4));
    const geometry = new THREE.RingGeometry(inner, outer, 160, 1);
    const position = geometry.attributes.position;
    const uv = geometry.attributes.uv;
    for (let i = 0; i < position.count; i += 1) {
      const r = Math.hypot(position.getX(i), position.getY(i));
      const t = clamp((r - inner) / (outer - inner), 0, 1);
      uv.setXY(i, t, 0.5);
    }
    uv.needsUpdate = true;

    const texture = createRingTexture(config.palette, seed + 71);
    disposeTextures.add(texture);
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: Number.isFinite(config.opacity) ? config.opacity : 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });
    const ring = new THREE.Mesh(geometry, material);
    ring.rotation.x = -Math.PI / 2;
    ring.renderOrder = 0;
    ring.name = `rings-${body.id}`;
    tiltGroup.add(ring);
    if (body.id === 'saturno') {
      // Anéis reais de Saturno (faixa radial com alpha); Urano mantém o anel procedural.
      queueRealTexture(
        SATURN_RING_TEXTURE_URL,
        (realTexture) => swapMaterialTexture(material, realTexture),
        { clamp: true }
      );
    }
    return ring;
  }

  function buildEarthClouds(body, tiltGroup, radius) {
    if (body.id !== 'terra') return null;
    const material = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      roughness: 1,
      metalness: 0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.012, 64, 48), material);
    mesh.name = 'earth-clouds';
    mesh.visible = false;
    mesh.renderOrder = 2;
    tiltGroup.add(mesh);
    queueRealTexture(EARTH_CLOUDS_TEXTURE_URL, (cloudTexture) => {
      material.map = cloudTexture;
      material.needsUpdate = true;
      mesh.visible = true;
    });
    return mesh;
  }

  function buildAtmosphere(body, tiltGroup, radius) {
    if (body.id !== 'terra') return null;
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color('#63d8ff') },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vView = normalize(-mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 3.2);
          gl_FragColor = vec4(uColor * rim * 1.15, rim * 0.72);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.045, 48, 32), material);
    mesh.renderOrder = 1;
    tiltGroup.add(mesh);
    return mesh;
  }

  function buildPlanet(body, index) {
    const config = body.scene || {};
    const radius = Number(config.radius) || 0.5;
    const orbitRadius = Number(config.orbitRadius) || 10;
    const orbitSpeed = Number(config.orbitSpeed) || 0.1;
    const rotationSpeed = Number(config.rotationSpeed) || 0.1;
    const axialTilt = Number(config.axialTilt) || 0;
    const phase = Number(config.phase) || 0;
    const seed = hashSeed(body.id);

    const pivot = new THREE.Group();
    pivot.name = `orbit-${body.id}`;
    systemGroup.add(pivot);

    const tiltGroup = new THREE.Group();
    tiltGroup.rotation.z = axialTilt;
    pivot.add(tiltGroup);

    const texture = createBodyTexture(body);
    disposeTextures.add(texture);
    const geometry = new THREE.SphereGeometry(radius, 64, 48);
    const isEarth = body.id === 'terra';
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: isEarth ? 0.8 : 0.9,
      metalness: isEarth ? 0.02 : 0.03,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.userData.bodyId = body.id;
    mesh.name = `planet-${body.id}`;
    tiltGroup.add(mesh);
    pickTargets.push(mesh);
    queueRealTexture(BODY_TEXTURE_URLS[body.id], (realTexture) => swapMaterialTexture(material, realTexture));

    const cloudMesh = buildEarthClouds(body, tiltGroup, radius);
    const ring = buildRing(body, tiltGroup, radius, seed);
    const atmosphere = buildAtmosphere(body, tiltGroup, radius);
    const moons = buildMoons(body, tiltGroup, radius, seed);

    // Órbita
    const points = [];
    const segments = 220;
    for (let i = 0; i < segments; i += 1) {
      const angle = (i / segments) * TAU;
      points.push(new THREE.Vector3(Math.cos(angle) * orbitRadius, 0, Math.sin(angle) * orbitRadius));
    }
    const orbitGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const defaultOrbitOpacity = 0.24 + (index / Math.max(1, planets.length + 1)) * 0.12;
    const orbitMaterial = new THREE.LineBasicMaterial({
      color: new THREE.Color(body.color || '#8ea2ff'),
      transparent: true,
      opacity: defaultOrbitOpacity,
      depthWrite: false,
      toneMapped: false,
    });
    const orbitLine = new THREE.LineLoop(orbitGeometry, orbitMaterial);
    orbitLine.name = `orbit-line-${body.id}`;
    orbitLine.renderOrder = -1;
    orbitGroup.add(orbitLine);
    orbitLines.push(orbitLine);

    const entry = {
      body,
      anchor: pivot,
      pivot,
      tiltGroup,
      mesh,
      radius,
      isSun: false,
      orbitRadius,
      orbitSpeed,
      rotationSpeed,
      phase,
      labelLift: radius * (config.rings ? 2.0 : 1.35) + 0.25,
      orbitLine,
      defaultOrbitOpacity,
      cloudMesh,
      ring,
      atmosphere,
      moons,
    };
    bodyEntries.set(body.id, entry);
    planets.push(entry);
    return entry;
  }

  // ---------------------------------------------------------------------------
  // Cinturão de asteroides
  // ---------------------------------------------------------------------------
  function buildAsteroidBelt() {
    const count = 720;
    const rng = mulberry32(1337);
    const geometry = new THREE.IcosahedronGeometry(0.042, 0);
    const material = new THREE.MeshStandardMaterial({
      color: 0x9b8d83,
      roughness: 1,
      metalness: 0.04,
    });
    const rocks = new THREE.InstancedMesh(geometry, material, count);
    rocks.name = 'asteroid-belt';
    const dummy = new THREE.Object3D();
    const baseColor = new THREE.Color();
    const inner = 10.75;
    const outer = 12.9;

    for (let i = 0; i < count; i += 1) {
      const angle = rng() * TAU;
      const radius = inner + rng() * (outer - inner);
      const y = (rng() - 0.5) * 0.62 + (rng() - 0.5) * 0.25;
      const scale = 0.42 + rng() * rng() * 1.9;
      dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      dummy.rotation.set(rng() * TAU, rng() * TAU, rng() * TAU);
      dummy.scale.set(scale * (0.75 + rng() * 0.5), scale * (0.75 + rng() * 0.5), scale * (0.75 + rng() * 0.5));
      dummy.updateMatrix();
      rocks.setMatrixAt(i, dummy.matrix);
      const shade = 0.62 + rng() * 0.45;
      const warm = rng();
      baseColor.setRGB(0.56 * shade, (0.47 + warm * 0.08) * shade, (0.4 + warm * 0.04) * shade);
      rocks.setColorAt(i, baseColor);
    }
    rocks.instanceMatrix.needsUpdate = true;
    if (rocks.instanceColor) rocks.instanceColor.needsUpdate = true;
    rocks.frustumCulled = false;
    beltGroup = new THREE.Group();
    beltGroup.name = 'asteroid-belt-group';
    beltGroup.add(rocks);
    systemGroup.add(beltGroup);
    beltMesh = rocks;
  }

  // ---------------------------------------------------------------------------
  // Rótulos HTML
  // ---------------------------------------------------------------------------
  function buildLabels() {
    labelsContainer.querySelectorAll('.scene-label').forEach((node) => node.remove());
    for (const body of bodies) {
      const label = document.createElement('div');
      label.className = 'scene-label';
      label.dataset.body = body.id;

      const dot = document.createElement('span');
      dot.className = 'scene-label__dot';
      dot.style.setProperty('--label-color', body.color || '#ffffff');
      dot.setAttribute('aria-hidden', 'true');

      const text = document.createElement('span');
      text.className = 'scene-label__text';
      text.textContent = body.name || body.id;

      label.append(dot, text);
      label.addEventListener('click', (event) => {
        event.stopPropagation();
        if (disposed) return;
        try {
          onSelect?.(body.id);
        } catch {
          /* callback do app */
        }
      });
      labelsContainer.appendChild(label);
      labels.set(body.id, label);
    }
  }

  // ---------------------------------------------------------------------------
  // Construção
  // ---------------------------------------------------------------------------
  try {
    applyProgress(0.05);
    buildStarfield();
    applyProgress(0.22);

    const sunBody = bodies.find((body) => body.kind === 'star') || bodies[0];
    const planetBodies = bodies.filter((body) => body !== sunBody);
    buildSun(sunBody);
    applyProgress(0.34);

    planetBodies.forEach((body, index) => {
      buildPlanet(body, index);
      applyProgress(0.34 + ((index + 1) / Math.max(1, planetBodies.length)) * 0.5);
    });

    buildAsteroidBelt();
    buildLabels();
    overviewFitCircles = buildOverviewFitCircles();
    applyProgress(0.93);
  } catch (error) {
    reportError(error);
    try {
      renderer.dispose();
    } catch {
      /* ignora */
    }
    renderer.domElement.remove();
    return createEmptyController();
  }

  // Todos os mapas reais já foram enfileirados durante a construção.
  startTextureLoadingWatchdog();

  // ---------------------------------------------------------------------------
  // Câmera: visão geral, foco e acompanhamento
  // ---------------------------------------------------------------------------
  /**
   * Círculos que precisam caber na visão geral para qualquer ângulo orbital:
   * centro e extensão radial de cada planeta (planeta/anéis/luas) e o topo dos rótulos.
   */
  function buildOverviewFitCircles() {
    const margin = 0.7;
    const circles = [];
    for (const body of bodies) {
      const config = body.scene || {};
      const radius = Number(config.radius) || 0.5;
      const orbit = Number(config.orbitRadius) || 0;
      if (body.kind === 'star' || orbit <= 0) {
        circles.push({ r: radius + margin, y: 0 });
        circles.push({ r: margin, y: radius * 1.35 });
        continue;
      }
      const ringOuter = Math.max(1, Number(config.rings?.outer) || 1);
      const moonOuter = Array.isArray(config.moons) && config.moons.length > 0
        ? Math.max(1, ...config.moons.map((moon) => Number(moon.orbitRadius) || 1))
        : 1;
      const radialExtent = radius * Math.max(ringOuter, moonOuter);
      const lift = radius * (config.rings ? 2.0 : 1.35) + 0.25;
      circles.push({ r: orbit + margin, y: 0 });
      circles.push({ r: orbit + radialExtent + margin, y: 0 });
      circles.push({ r: orbit + margin, y: lift });
    }
    return circles;
  }

  /**
   * Encontra a menor distância de câmera em que todos os círculos do sistema
   * (incluindo o rótulo de cada astro) ficam dentro de 90% do quadro, para
   * qualquer fase orbital. Resolve horizontal e verticalmente — não corta Netuno.
   */
  function getOverviewPose() {
    const aspect = Math.max(0.3, camera.aspect || 1);
    const fovRad = THREE.MathUtils.degToRad(camera.fov);
    const tanV = Math.tan(fovRad / 2);
    const tanH = tanV * aspect;
    const tiltLength = Math.hypot(OVERVIEW_TILT_Y, OVERVIEW_TILT_Z);
    const sinE = OVERVIEW_TILT_Y / tiltLength;
    const cosE = OVERVIEW_TILT_Z / tiltLength;
    const frameLimit = 0.9;

    const fitsAt = (distance) => {
      for (const circle of overviewFitCircles) {
        const baseDepth = distance - circle.y * sinE;
        for (let step = 0; step < 72; step += 1) {
          const angle = (step / 72) * TAU;
          const sinA = Math.sin(angle);
          const cosA = Math.cos(angle);
          const depth = baseDepth - circle.r * sinA * cosE;
          if (depth <= 0.5) return false;
          const xCam = circle.r * cosA;
          const yCam = circle.y * cosE - circle.r * sinA * sinE;
          if (Math.abs(xCam) > depth * tanH * frameLimit) return false;
          if (Math.abs(yCam) > depth * tanV * frameLimit) return false;
        }
      }
      return true;
    };

    let low = 18;
    let high = 320;
    if (fitsAt(high)) {
      for (let step = 0; step < 24; step += 1) {
        const mid = (low + high) / 2;
        if (fitsAt(mid)) high = mid;
        else low = mid;
      }
    }
    const distance = clamp(high, 44, 320);
    return {
      position: new THREE.Vector3(0, distance * sinE, distance * cosE),
      target: new THREE.Vector3(0, 0, 0),
      distance,
    };
  }

  /** Base local de um planeta em órbita: radial (Sol → planeta) e tangente (sentido do movimento). */
  function getOrbitalBasis(anchorPos, radial = new THREE.Vector3(), tangent = new THREE.Vector3()) {
    radial.set(anchorPos.x, 0, anchorPos.z);
    if (radial.lengthSq() < 1e-6) radial.set(1, 0, 0);
    else radial.normalize();
    tangent.set(-radial.z, 0, radial.x);
    return { radial, tangent };
  }

  /** Offset de foco (em componentes radial/tangente/vertical) girado junto com a órbita. */
  function computeFollowTarget(anchorPos, frameOffset, target = new THREE.Vector3()) {
    const basis = getOrbitalBasis(anchorPos);
    return target
      .copy(anchorPos)
      .addScaledVector(basis.radial, frameOffset.radial)
      .addScaledVector(basis.tangent, frameOffset.tangent)
      .addScaledVector(WORLD_UP, frameOffset.vertical);
  }

  /**
   * Em viewports compactos (<= 900px), o painel de informações vira bottom sheet.
   * Ao focar um astro, desloca a lente para cima (view offset) para que o planeta
   * apareça na metade superior, acima do painel. No desktop não há deslocamento.
   */
  function updateViewOffset() {
    const compactViewport = size.width <= 900;
    if (focusId !== null && compactViewport) {
      const fraction = size.height > size.width ? 0.14 : 0.1;
      camera.setViewOffset(camera.aspect, 1, 0, fraction, camera.aspect, 1);
    } else {
      camera.clearViewOffset();
    }
  }

  function applyOverviewImmediate() {
    const pose = getOverviewPose();
    camera.position.copy(pose.position);
    controls.target.copy(pose.target);
    controls.maxDistance = Math.max(pose.distance * 1.3, 75);
    controls.update();
  }

  function anchorWorldPosition(id, target = tmpVec) {
    const entry = bodyEntries.get(id);
    if (!entry) return target.set(0, 0, 0);
    return entry.anchor.getWorldPosition(target);
  }

  function updateOrbitHighlight() {
    const focusEntry = focusId ? bodyEntries.get(focusId) : null;
    for (const entry of planets) {
      const material = entry.orbitLine.material;
      if (!focusEntry) {
        material.opacity = entry.defaultOrbitOpacity;
      } else if (focusEntry === entry) {
        material.opacity = 0.86;
      } else if (focusEntry.isSun) {
        material.opacity = entry.defaultOrbitOpacity * 0.55;
      } else {
        material.opacity = 0.12;
      }
    }
  }

  function focusBody(id) {
    if (disposed) return;
    const targetId = id === null || id === undefined ? null : String(id);
    if (targetId !== null && !bodyEntries.has(targetId)) return;

    focusId = targetId;
    updateOrbitHighlight();
    updateViewOffset();

    const durationBase = reducedMotion ? 0.35 : 1.25;

    if (targetId === null) {
      const pose = getOverviewPose();
      cameraTween = {
        fromPos: camera.position.clone(),
        fromTarget: controls.target.clone(),
        toPos: pose.position.clone(),
        toTarget: pose.target.clone(),
        t: 0,
        duration: durationBase * 1.05,
        followId: null,
        offset: null,
        frameOffset: null,
      };
      followingId = null;
      return;
    }

    const entry = bodyEntries.get(targetId);
    const anchorPos = anchorWorldPosition(targetId, new THREE.Vector3());

    if (entry.isSun) {
      const offset = new THREE.Vector3(0.6, 0.36, 0.86).normalize().multiplyScalar(entry.radius * 5.4);
      cameraTween = {
        fromPos: camera.position.clone(),
        fromTarget: controls.target.clone(),
        toPos: anchorPos.clone().add(offset),
        toTarget: anchorPos.clone(),
        offset,
        frameOffset: null,
        t: 0,
        duration: durationBase,
        followId: targetId,
      };
      followingId = null;
      return;
    }

    // Câmera do lado voltado para o Sol (lado iluminado), com leve deslocamento
    // tangencial e superior. O offset é guardado na base orbital do planeta para
    // girar junto com ele e manter o lado iluminado visível durante toda a órbita.
    let distance = Math.max(2.15, entry.radius * 5.7 + (entry.ring ? entry.radius * 0.7 : 0));
    if (entry.body.id === 'terra') distance += 0.35;
    const frameOffset = {
      radial: (ORBIT_FOCUS.radial / ORBIT_FOCUS_LENGTH) * distance,
      tangent: (ORBIT_FOCUS.tangent / ORBIT_FOCUS_LENGTH) * distance,
      vertical: (ORBIT_FOCUS.vertical / ORBIT_FOCUS_LENGTH) * distance,
    };
    const offset = computeFollowTarget(anchorPos, frameOffset, new THREE.Vector3()).sub(anchorPos);
    cameraTween = {
      fromPos: camera.position.clone(),
      fromTarget: controls.target.clone(),
      toPos: anchorPos.clone().add(offset),
      toTarget: anchorPos.clone(),
      offset,
      frameOffset,
      t: 0,
      duration: durationBase,
      followId: targetId,
    };
    followingId = null;
  }

  function updateCamera(dt) {
    if (cameraTween) {
      cameraTween.t = Math.min(1, cameraTween.t + dt / Math.max(0.01, cameraTween.duration));
      const eased = easeInOutCubic(cameraTween.t);

      if (cameraTween.followId) {
        const anchorPos = anchorWorldPosition(cameraTween.followId, tmpVecB);
        if (cameraTween.frameOffset) computeFollowTarget(anchorPos, cameraTween.frameOffset, tmpVec);
        else tmpVec.copy(anchorPos).add(cameraTween.offset);
        camera.position.lerpVectors(cameraTween.fromPos, tmpVec, eased);
        controls.target.lerpVectors(cameraTween.fromTarget, anchorPos, eased);
      } else {
        camera.position.lerpVectors(cameraTween.fromPos, cameraTween.toPos, eased);
        controls.target.lerpVectors(cameraTween.fromTarget, cameraTween.toTarget, eased);
      }

      if (cameraTween.t >= 1) {
        const completedFollowId = cameraTween.followId;
        cameraTween = null;
        if (completedFollowId) {
          const completedEntry = bodyEntries.get(completedFollowId);
          if (completedEntry && !completedEntry.isSun) {
            followingId = completedFollowId;
            const anchorPos = anchorWorldPosition(completedFollowId, lastAnchorPos);
            const basis = getOrbitalBasis(anchorPos);
            lastRadial.copy(basis.radial);
            lastTangent.copy(basis.tangent);
          } else {
            followingId = null;
          }
        }
      }
      return;
    }

    if (followingId && bodyEntries.has(followingId)) {
      // Reexpressa o offset atual (incluindo ajustes do usuário) na base orbital
      // anterior e aplica na nova base: a câmera acompanha e gira junto com o planeta.
      const anchorPos = anchorWorldPosition(followingId, tmpVecB);
      tmpVec.copy(camera.position).sub(lastAnchorPos);
      const radialComponent = tmpVec.dot(lastRadial);
      const tangentComponent = tmpVec.dot(lastTangent);
      const verticalComponent = tmpVec.y;

      const basis = getOrbitalBasis(anchorPos);
      camera.position.copy(anchorPos).addScaledVector(basis.radial, radialComponent).addScaledVector(basis.tangent, tangentComponent);
      camera.position.y += verticalComponent;
      controls.target.copy(anchorPos);

      lastAnchorPos.copy(anchorPos);
      lastRadial.copy(basis.radial);
      lastTangent.copy(basis.tangent);
    }
  }

  // ---------------------------------------------------------------------------
  // Animação dos corpos
  // ---------------------------------------------------------------------------
  function updateBodies() {
    if (sunEntry) {
      sunEntry.mesh.rotation.y = elapsed * sunEntry.rotationSpeed;
      const pulse = 1 + 0.028 * Math.sin(elapsed * 1.65);
      const pulse2 = 1 + 0.045 * Math.sin(elapsed * 1.1 + 1.2);
      sunEntry.glowInner.scale.setScalar(sunEntry.glowBaseInner * pulse);
      sunEntry.glowOuter.scale.setScalar(sunEntry.glowBaseOuter * pulse2);
    }

    for (const entry of planets) {
      const angle = entry.phase + elapsed * entry.orbitSpeed;
      entry.pivot.position.set(Math.cos(angle) * entry.orbitRadius, 0, Math.sin(angle) * entry.orbitRadius);
      entry.mesh.rotation.y = elapsed * entry.rotationSpeed;
      if (entry.cloudMesh) {
        entry.cloudMesh.rotation.y = elapsed * entry.rotationSpeed * 1.12 + 0.6;
      }

      for (const moon of entry.moons) {
        const moonAngle = moon.phase + elapsed * moon.speed;
        moon.mesh.position.set(Math.cos(moonAngle) * moon.orbitDistance, 0, Math.sin(moonAngle) * moon.orbitDistance);
        moon.mesh.rotation.y = elapsed * moon.spin;
      }
    }

    if (beltGroup) {
      beltGroup.rotation.y = elapsed * 0.022;
    }
    starGroup.rotation.y = elapsed * 0.0028;
    starGroup.rotation.x = Math.sin(elapsed * 0.02) * 0.015;
  }

  // ---------------------------------------------------------------------------
  // Rótulos: projeção + anti-sobreposição simples
  // ---------------------------------------------------------------------------
  function updateLabels() {
    const width = size.width;
    const height = size.height;

    if (!labelsVisible) {
      for (const el of labels.values()) {
        el.classList.add('is-hidden');
        el.classList.remove('is-active');
      }
      return;
    }

    const entries = [];
    for (const body of bodies) {
      const el = labels.get(body.id);
      const record = bodyEntries.get(body.id);
      if (!el || !record) continue;

      // Em viewports compactos, com um astro em foco, mostramos apenas o rótulo
      // do astro ativo (evita rótulos secundários sob o header/controles).
      const active = focusId === body.id;
      if (focusId !== null && width <= 900 && !active) {
        el.classList.add('is-hidden');
        el.classList.remove('is-active');
        continue;
      }

      const worldPos = record.anchor.getWorldPosition(tmpVec);
      const distanceToCamera = camera.position.distanceTo(worldPos);
      const top = tmpVecB.copy(worldPos);
      top.y += record.labelLift;
      top.project(camera);

      const onScreen =
        top.z > -1 &&
        top.z < 1 &&
        top.x > -1.06 &&
        top.x < 1.06 &&
        top.y > -1.08 &&
        top.y < 1.08 &&
        distanceToCamera < 280;

      if (!onScreen) {
        el.classList.add('is-hidden');
        el.classList.remove('is-active');
        continue;
      }

      const x = (top.x * 0.5 + 0.5) * width;
      let y = (-top.y * 0.5 + 0.5) * height;
      // Em viewports compactos o rótulo ativo não pode subir para trás do header
      // ou dos controles: limitamos sua âncora a uma faixa segura abaixo deles.
      if (active && width <= 900) {
        y = Math.max(y, 172);
      }
      entries.push({
        el,
        name: body.name || body.id,
        x,
        y,
        active,
        distanceToCamera,
        widthPx: Math.max(54, (body.name || body.id).length * 7.4 + 34),
        heightPx: 27,
      });
    }

    entries.sort((a, b) => Number(b.active) - Number(a.active) || a.distanceToCamera - b.distanceToCamera);
    const placed = [];

    for (const entry of entries) {
      // O ativo fica sempre na âncora. Os demais tentam a posição original e,
      // se houver colisão (comum no mobile), sobem/descem em pequenos degraus.
      const offsets = entry.active ? [0] : [0, -27, 27, -54, 54, -81, 81];
      let chosen = null;
      for (const offsetY of offsets) {
        const rect = {
          left: entry.x - entry.widthPx / 2 - 4,
          right: entry.x + entry.widthPx / 2 + 4,
          top: entry.y + offsetY - entry.heightPx - 5,
          bottom: entry.y + offsetY + 5,
        };
        if (rect.top < 6 || rect.bottom > height - 6) continue;
        const overlaps = placed.some(
          (other) => !(rect.right < other.left || rect.left > other.right || rect.bottom < other.top || rect.top > other.bottom)
        );
        if (!overlaps) {
          chosen = { rect, offsetY };
          break;
        }
      }
      if (!chosen) {
        entry.el.classList.add('is-hidden');
        entry.el.classList.remove('is-active');
        continue;
      }
      placed.push(chosen.rect);
      entry.el.style.transform = `translate3d(${entry.x.toFixed(1)}px, ${(entry.y + chosen.offsetY).toFixed(1)}px, 0) translate(-50%, -100%)`;
      entry.el.classList.remove('is-hidden');
      entry.el.classList.toggle('is-active', entry.active);
    }
  }

  // ---------------------------------------------------------------------------
  // Loop principal
  // ---------------------------------------------------------------------------
  function animate() {
    if (disposed) return;
    const now = performance.now();
    const rawSeconds = Math.max((now - lastFrameTime) / 1000, 0);
    lastFrameTime = now;
    // A simulação usa passos limitados (estabilidade em quedas de FPS);
    // o voo de câmera usa o tempo real limitado a 0,12 s para durar ~1,25 s
    // mesmo em dispositivos lentos ou em renderização por software.
    const dt = Math.min(rawSeconds, 0.05);
    const cameraDt = Math.min(rawSeconds, 0.12);
    if (!paused) elapsed += dt * speed;

    updateBodies();
    updateCamera(cameraDt);
    controls.update();
    // O céu acompanha a câmera (esfera infinita): as estrelas ficam sempre ao fundo,
    // nunca entre a câmera e os planetas, e o teste de profundidade continua valendo.
    starGroup.position.copy(camera.position);
    renderer.render(scene, camera);
    updateLabels();

    firstFrameRendered = true;
    maybeNotifyReady();
  }

  // ---------------------------------------------------------------------------
  // Tamanho / responsividade
  // ---------------------------------------------------------------------------
  function resize() {
    if (disposed) return;
    const width = Math.max(1, Math.round(container.clientWidth || window.innerWidth || 1));
    const height = Math.max(1, Math.round(container.clientHeight || window.innerHeight || 1));
    size.width = width;
    size.height = height;

    const coarse = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
    const maxDpr = coarse ? 1.75 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(width, height, false);

    camera.aspect = width / height;
    updateViewOffset();

    const overviewPose = getOverviewPose();
    controls.maxDistance = Math.max(overviewPose.distance * 1.3, 75);

    if (!focusId && !cameraTween && !hasUserInteracted) {
      applyOverviewImmediate();
    }
  }

  controls.addEventListener('start', () => {
    hasUserInteracted = true;
    if (!cameraTween) return;
    const interruptedFollowId = cameraTween.followId;
    cameraTween = null;
    if (interruptedFollowId) {
      const entry = bodyEntries.get(interruptedFollowId);
      if (entry && !entry.isSun) {
        followingId = interruptedFollowId;
        const anchorPos = anchorWorldPosition(interruptedFollowId, lastAnchorPos);
        const basis = getOrbitalBasis(anchorPos);
        lastRadial.copy(basis.radial);
        lastTangent.copy(basis.tangent);
        controls.target.copy(anchorPos);
      } else {
        followingId = null;
      }
    }
  });

  // ---------------------------------------------------------------------------
  // Cliques na cena (raycast) — ignora arrastes e pinças
  // ---------------------------------------------------------------------------
  function handlePointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    activePointers.add(event.pointerId);
    if (activePointers.size > 1) {
      pointerDown = null;
      return;
    }
    pointerDown = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function handlePointerUp(event) {
    activePointers.delete(event.pointerId);
    if (!pointerDown || pointerDown.id !== event.pointerId) {
      pointerDown = null;
      return;
    }
    const dx = event.clientX - pointerDown.x;
    const dy = event.clientY - pointerDown.y;
    pointerDown = null;
    if (Math.hypot(dx, dy) > 6) return;

    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointerNdc.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(pickTargets, false);
    if (hits.length === 0) return;
    const id = hits[0].object?.userData?.bodyId;
    if (!id) return;
    try {
      onSelect?.(id);
    } catch {
      /* callback do app */
    }
  }

  function handlePointerCancel(event) {
    activePointers.delete(event.pointerId);
    if (pointerDown && pointerDown.id === event.pointerId) pointerDown = null;
  }

  renderer.domElement.addEventListener('pointerdown', handlePointerDown);
  renderer.domElement.addEventListener('pointerup', handlePointerUp);
  renderer.domElement.addEventListener('pointercancel', handlePointerCancel);
  renderer.domElement.addEventListener('pointerleave', handlePointerCancel);

  // Contexto WebGL perdido -> avisa o app e congela
  contextLostHandler = (event) => {
    if (disposed || contextLostReported) return;
    contextLostReported = true;
    event.preventDefault();
    paused = true;
    reportError(new Error('O contexto WebGL da cena 3D foi perdido.'));
  };
  renderer.domElement.addEventListener('webglcontextlost', contextLostHandler, false);

  // ---------------------------------------------------------------------------
  // Inicialização
  // ---------------------------------------------------------------------------
  resize();
  applyOverviewImmediate();
  updateBodies();

  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(container);
  }
  window.addEventListener('resize', resize, { passive: true });

  lastFrameTime = performance.now();
  renderer.setAnimationLoop(animate);

  // ---------------------------------------------------------------------------
  // Controller público
  // ---------------------------------------------------------------------------
  const controller = {
    focusBody,
    setPaused(value) {
      if (disposed) return;
      paused = Boolean(value);
    },
    setSpeed(multiplier) {
      if (disposed) return;
      const numeric = Number(multiplier);
      speed = Number.isFinite(numeric) ? clamp(numeric, 0, 3) : 1;
    },
    setOrbitsVisible(visible) {
      if (disposed) return;
      orbitsVisible = Boolean(visible);
      orbitGroup.visible = orbitsVisible;
    },
    setLabelsVisible(visible) {
      if (disposed) return;
      labelsVisible = Boolean(visible);
      if (!labelsVisible) {
        for (const el of labels.values()) {
          el.classList.add('is-hidden');
          el.classList.remove('is-active');
        }
      }
    },
    resetView() {
      focusBody(null);
    },
    resize,
    dispose() {
      if (disposed) return;
      disposed = true;
      window.clearTimeout(assetsTimeout);
      assetsTimeout = 0;
      pendingTextureJobs = 0;
      renderer.setAnimationLoop(null);
      window.removeEventListener('resize', resize);
      resizeObserver?.disconnect();
      resizeObserver = null;
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointercancel', handlePointerCancel);
      renderer.domElement.removeEventListener('pointerleave', handlePointerCancel);
      if (contextLostHandler) {
        renderer.domElement.removeEventListener('webglcontextlost', contextLostHandler);
      }
      controls.dispose();

      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : object.material ? [object.material] : [];
        for (const material of materials) {
          for (const key of ['map', 'alphaMap', 'emissiveMap']) {
            const texture = material[key];
            if (texture && typeof texture.dispose === 'function' && !disposeTextures.has(texture)) {
              disposeTextures.add(texture);
            }
          }
          material.dispose();
        }
      });
      for (const texture of disposeTextures) {
        try {
          texture.dispose();
        } catch {
          /* ignora */
        }
      }
      disposeTextures.clear();
      labels.clear();
      bodyEntries.clear();
      labelsContainer.replaceChildren();
      try {
        renderer.dispose();
      } catch {
        /* ignora */
      }
      renderer.domElement.remove();
    },
    getSelection() {
      return focusId;
    },
  };

  return controller;
}
