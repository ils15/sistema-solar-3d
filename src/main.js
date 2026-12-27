import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/inter';
import './styles/main.css';
import { BODIES, FACTS, PLANETS, STAT_LABELS, TOUR_IDS, getBody } from './data/solar-system.js';
import { createSolarSystem } from './scene/solar-system.js';
import {
  renderBarChart,
  renderFacts,
  renderInfo,
  renderPlanetCards,
  renderTourDots,
} from './ui/render.js';

const byId = (id) => document.getElementById(id);
const closestFromEvent = (event, selector) =>
  event.target instanceof Element ? event.target.closest(selector) : null;

const reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
const prefersReducedMotion = Boolean(reducedMotionQuery?.matches);
const scrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';

// -----------------------------------------------------------------------------
// Referências do DOM (contrato em CONTRACT.md, seção 5)
// -----------------------------------------------------------------------------
const loader = byId('loader');
const loaderProgress = byId('loader-progress');
const siteHeader = byId('site-header');
const siteNav = byId('site-nav');
const menuToggle = byId('menu-toggle');
const startTourHeader = byId('start-tour-header');

const hero = byId('inicio');
const sceneContainer = byId('scene-container');
const sceneLabels = byId('scene-labels');
const exploreCta = byId('explore-cta');
const tourCta = byId('tour-cta');

const togglePlay = byId('toggle-play');
const speedRange = byId('speed-range');
const speedOutput = byId('speed-output');
const toggleOrbits = byId('toggle-orbits');
const toggleLabels = byId('toggle-labels');
const resetView = byId('reset-view');

const infoPanel = byId('info-panel');
const infoClose = byId('info-close');
const infoKind = byId('info-kind');
const infoName = byId('info-name');
const infoTagline = byId('info-tagline');
const infoDescription = byId('info-description');
const infoStats = byId('info-stats');
const infoFact = byId('info-fact');
const infoPrev = byId('info-prev');
const infoNext = byId('info-next');

const tourBar = byId('tour-bar');
const tourStep = byId('tour-step');
const tourTitle = byId('tour-title');
const tourProgress = byId('tour-progress');
const tourPrev = byId('tour-prev');
const tourNext = byId('tour-next');
const tourExit = byId('tour-exit');

const webglFallback = byId('webgl-fallback');
const planetDock = byId('planet-dock');
const planetFilters = byId('planet-filters');
const planetGrid = byId('planet-grid');
const sizeChart = byId('size-chart');
const distanceChart = byId('distance-chart');
const factsGrid = byId('facts-grid');
const year = byId('year');

// -----------------------------------------------------------------------------
// Estado da aplicação
// -----------------------------------------------------------------------------
const state = {
  selectedId: null,
  exploreMode: false,
  tourActive: false,
  tourIndex: 0,
  paused: prefersReducedMotion,
  speed: 1,
  orbitsVisible: true,
  labelsVisible: true,
  filter: 'all',
  menuOpen: false,
  sceneReady: false,
  sceneFailed: false,
};

let scene = null;
let safetyTimer = 0;
let loaderHideTimer = 0;

// -----------------------------------------------------------------------------
// Helpers de estado
// -----------------------------------------------------------------------------
const formatSpeed = (value) => `${value.toFixed(1).replace('.', ',')}×`;

function scrollToHero() {
  hero.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
}

function hideLoader(immediate = false) {
  if (loader.hidden || loader.classList.contains('is-hidden')) return;
  loader.classList.add('is-hidden');
  window.clearTimeout(loaderHideTimer);
  if (immediate) {
    loader.hidden = true;
    return;
  }
  loaderHideTimer = window.setTimeout(() => {
    loader.hidden = true;
  }, 540);
}

function markAppReady() {
  document.body.classList.add('is-ready');
}

function syncPlayButton() {
  togglePlay.setAttribute('aria-pressed', String(!state.paused));
  const label = state.paused ? 'Retomar animação' : 'Pausar animação';
  togglePlay.setAttribute('aria-label', label);
  togglePlay.setAttribute('title', label);
}

function syncToggle(button, pressed) {
  button.setAttribute('aria-pressed', String(Boolean(pressed)));
}

function updateDock(activeId) {
  const active = activeId || 'visao-geral';
  let activeButton = null;
  for (const button of planetDock.querySelectorAll('.dock-btn')) {
    const isActive = button.dataset.body === active;
    button.setAttribute('aria-pressed', String(isActive));
    if (isActive) activeButton = button;
  }
  if (activeButton && planetDock.scrollWidth > planetDock.clientWidth + 2) {
    const targetLeft = activeButton.offsetLeft - planetDock.clientWidth / 2 + activeButton.offsetWidth / 2;
    planetDock.scrollTo({ left: Math.max(0, targetLeft), behavior: scrollBehavior });
  }
}

function applyHeroState() {
  const hasSelection = Boolean(state.selectedId);
  const focused = hasSelection || state.tourActive || state.exploreMode;
  const exploring = state.exploreMode && !hasSelection && !state.tourActive;

  hero.classList.toggle('is-focused', focused);
  hero.classList.toggle('is-exploring', exploring);
  hero.classList.toggle('is-touring', state.tourActive);
  hero.classList.toggle('has-selection', hasSelection);

  if (!hasSelection) {
    hero.style.removeProperty('--body-color');
    hero.style.removeProperty('--body-accent');
  }
}

// -----------------------------------------------------------------------------
// Cena 3D
// -----------------------------------------------------------------------------
function sceneCall(method, ...args) {
  if (!scene || !state.sceneReady || typeof scene[method] !== 'function') return;
  try {
    scene[method](...args);
  } catch (error) {
    handleSceneError(error);
  }
}

function handleSceneProgress(fraction) {
  const numeric = Number(fraction);
  const clamped = Number.isFinite(numeric) ? Math.min(1, Math.max(0, numeric)) : 0;
  if (loaderProgress) loaderProgress.style.width = `${Math.max(6, Math.round(clamped * 100))}%`;
}

function handleSceneReady() {
  if (state.sceneReady || state.sceneFailed) return;
  state.sceneReady = true;
  window.clearTimeout(safetyTimer);
  sceneCall('setPaused', state.paused);
  sceneCall('setSpeed', state.speed);
  sceneCall('setOrbitsVisible', state.orbitsVisible);
  sceneCall('setLabelsVisible', state.labelsVisible);
  if (state.selectedId) sceneCall('focusBody', state.selectedId);
  markAppReady();
  hideLoader();
}

function handleSceneError() {
  if (state.sceneFailed) return;
  state.sceneFailed = true;
  state.sceneReady = false;
  window.clearTimeout(safetyTimer);
  markAppReady();
  webglFallback.hidden = false;
  hideLoader(true);
  for (const control of [togglePlay, speedRange, toggleOrbits, toggleLabels, resetView]) {
    control.disabled = true;
  }
}

function initScene() {
  try {
    scene = createSolarSystem({
      container: sceneContainer,
      labelsContainer: sceneLabels,
      bodies: BODIES,
      reducedMotion: prefersReducedMotion,
      startPaused: state.paused,
      onSelect: handleSceneSelect,
      onProgress: handleSceneProgress,
      onReady: handleSceneReady,
      onError: handleSceneError,
    });
    if (!state.sceneFailed) {
      safetyTimer = window.setTimeout(() => {
        if (!state.sceneReady && !state.sceneFailed) {
          handleSceneError(new Error('Tempo esgotado ao iniciar a cena 3D.'));
        }
      }, 8000);
    }
  } catch (error) {
    handleSceneError(error);
  }
}

function handleSceneSelect(id) {
  if (!getBody(id)) return;
  openBody(id, { source: 'scene' });
}

// -----------------------------------------------------------------------------
// Navegação entre estados (visão geral, exploração, astro, tour)
// -----------------------------------------------------------------------------
function renderInfoPanel(body) {
  renderInfo(
    {
      kind: infoKind,
      name: infoName,
      tagline: infoTagline,
      description: infoDescription,
      stats: infoStats,
      fact: infoFact,
    },
    body,
    STAT_LABELS
  );

  hero.style.setProperty('--body-color', body.color);
  hero.style.setProperty('--body-accent', body.accent);

  const isLastTourStep = state.tourActive && state.tourIndex === TOUR_IDS.length - 1;
  infoPrev.disabled = state.tourActive && state.tourIndex === 0;
  infoNext.disabled = false;
  infoPrev.textContent = '← Anterior';
  infoNext.textContent = isLastTourStep ? 'Finalizar' : 'Próximo →';
}

function updateTourUI() {
  const total = TOUR_IDS.length;
  const index = Math.max(0, Math.min(total - 1, state.tourIndex));
  const body = getBody(TOUR_IDS[index]);

  tourStep.textContent = `${index + 1} / ${total}`;
  tourTitle.textContent = body?.name ?? '';
  tourPrev.disabled = index === 0;
  tourNext.textContent = index === total - 1 ? 'Finalizar' : 'Próximo';

  const dots = tourProgress.querySelectorAll('.tour-dot');
  dots.forEach((dot, dotIndex) => {
    dot.classList.toggle('is-done', dotIndex < index);
    dot.classList.toggle('is-active', dotIndex === index);
  });

  infoPrev.disabled = index === 0;
  infoNext.disabled = false;
  infoNext.textContent = index === total - 1 ? 'Finalizar' : 'Próximo →';
}

function openBody(id, { source = 'manual', scroll = false } = {}) {
  const body = getBody(id);
  if (!body) return;

  // Durante o tour, cliques na cena (source 'scene') mantêm a viagem ativa e
  // apenas movem o índice para o astro clicado; só a seleção manual encerra o tour.
  if (source === 'manual' && state.tourActive) {
    state.tourActive = false;
    tourBar.hidden = true;
  }
  if (source === 'manual') state.exploreMode = false;

  state.selectedId = body.id;
  if (state.tourActive) {
    const index = TOUR_IDS.indexOf(body.id);
    state.tourIndex = index >= 0 ? index : 0;
  }

  renderInfoPanel(body);
  infoPanel.hidden = false;
  updateDock(body.id);
  applyHeroState();
  sceneCall('focusBody', body.id);

  if (state.tourActive) {
    updateTourUI();
  } else {
    tourPrev.disabled = false;
    tourNext.textContent = 'Próximo';
  }

  if (scroll) scrollToHero();
}

function showOverview() {
  state.selectedId = null;
  state.exploreMode = false;
  state.tourActive = false;
  state.tourIndex = 0;

  infoPanel.hidden = true;
  tourBar.hidden = true;
  hero.style.removeProperty('--body-color');
  hero.style.removeProperty('--body-accent');

  tourPrev.disabled = false;
  tourNext.textContent = 'Próximo';
  infoPrev.disabled = false;
  infoNext.disabled = false;
  infoPrev.textContent = '← Anterior';
  infoNext.textContent = 'Próximo →';

  updateDock(null);
  applyHeroState();
  sceneCall('focusBody', null);
}

function enterExplore() {
  state.selectedId = null;
  state.exploreMode = true;
  state.tourActive = false;
  state.tourIndex = 0;

  infoPanel.hidden = true;
  tourBar.hidden = true;
  hero.style.removeProperty('--body-color');
  hero.style.removeProperty('--body-accent');

  tourPrev.disabled = false;
  tourNext.textContent = 'Próximo';
  infoPrev.disabled = false;
  infoNext.disabled = false;
  infoPrev.textContent = '← Anterior';
  infoNext.textContent = 'Próximo →';

  updateDock(null);
  applyHeroState();
  sceneCall('focusBody', null);
  scrollToHero();
}

function goTourStep(index) {
  if (!state.tourActive) return;
  const clamped = Math.max(0, Math.min(TOUR_IDS.length - 1, index));
  state.tourIndex = clamped;
  openBody(TOUR_IDS[clamped], { source: 'tour' });
}

function startTour() {
  setMenuOpen(false);
  state.tourActive = true;
  state.exploreMode = false;
  state.tourIndex = 0;
  tourBar.hidden = false;
  scrollToHero();
  goTourStep(0);
}

function finishOrAdvanceTour() {
  if (!state.tourActive) return;
  if (state.tourIndex >= TOUR_IDS.length - 1) {
    showOverview();
  } else {
    goTourStep(state.tourIndex + 1);
  }
}

function retreatTour() {
  if (!state.tourActive) return;
  if (state.tourIndex > 0) goTourStep(state.tourIndex - 1);
}

function stepInfo(delta) {
  if (state.tourActive) {
    if (delta > 0) finishOrAdvanceTour();
    else retreatTour();
    return;
  }
  const currentIndex = state.selectedId ? BODIES.findIndex((body) => body.id === state.selectedId) : -1;
  const nextIndex = (currentIndex + delta + BODIES.length) % BODIES.length;
  openBody(BODIES[nextIndex].id, { source: 'manual' });
}

// -----------------------------------------------------------------------------
// Menu mobile, header e teclado
// -----------------------------------------------------------------------------
function setMenuOpen(open) {
  state.menuOpen = Boolean(open);
  siteHeader.classList.toggle('is-open', state.menuOpen);
  menuToggle.setAttribute('aria-expanded', String(state.menuOpen));
  menuToggle.setAttribute('aria-label', state.menuOpen ? 'Fechar menu' : 'Abrir menu');
}

function handleScroll() {
  siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
}

function handleKeydown(event) {
  if (event.key !== 'Escape') return;
  if (state.menuOpen) {
    setMenuOpen(false);
    menuToggle.focus({ preventScroll: true });
    return;
  }
  if (state.tourActive || state.selectedId || state.exploreMode) {
    showOverview();
  }
}

function handleFilterClick(event) {
  const button = closestFromEvent(event, '.filter-btn');
  if (!button || !planetFilters.contains(button)) return;

  const filter = button.dataset.filter || 'all';
  state.filter = filter;

  for (const candidate of planetFilters.querySelectorAll('.filter-btn')) {
    const active = candidate === button;
    candidate.classList.toggle('is-active', active);
    candidate.setAttribute('aria-selected', String(active));
  }

  for (const card of planetGrid.querySelectorAll('.planet-card')) {
    const show = filter === 'all' || card.dataset.kind === filter;
    card.hidden = !show;
  }
}

function handleDocumentClick(event) {
  if (state.menuOpen && !siteHeader.contains(event.target)) {
    setMenuOpen(false);
  }
  const exploreTrigger = closestFromEvent(event, '[data-explore]');
  if (!exploreTrigger) return;
  const id = exploreTrigger.dataset.explore;
  if (!id || !getBody(id)) return;
  // Cards do catálogo e destaque do Sol ficam fora do hero: sempre rolam até a cena.
  openBody(id, { source: 'manual', scroll: true });
}

// -----------------------------------------------------------------------------
// Eventos
// -----------------------------------------------------------------------------
function bindEvents() {
  // Header / navegação
  menuToggle.addEventListener('click', () => setMenuOpen(!state.menuOpen));
  siteNav.addEventListener('click', (event) => {
    if (closestFromEvent(event, 'a')) setMenuOpen(false);
  });
  document.addEventListener('click', handleDocumentClick);
  document.addEventListener('keydown', handleKeydown);
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener(
    'resize',
    () => {
      if (window.innerWidth > 900 && state.menuOpen) setMenuOpen(false);
    },
    { passive: true }
  );

  // Hero
  exploreCta.addEventListener('click', enterExplore);
  tourCta.addEventListener('click', startTour);
  startTourHeader.addEventListener('click', startTour);

  // Controles da cena
  togglePlay.addEventListener('click', () => {
    state.paused = !state.paused;
    syncPlayButton();
    sceneCall('setPaused', state.paused);
  });

  speedRange.addEventListener('input', () => {
    const value = Number(speedRange.value);
    state.speed = Number.isFinite(value) ? Math.min(3, Math.max(0, value)) : 1;
    speedOutput.textContent = formatSpeed(state.speed);
    sceneCall('setSpeed', state.speed);
  });

  toggleOrbits.addEventListener('click', () => {
    state.orbitsVisible = !state.orbitsVisible;
    syncToggle(toggleOrbits, state.orbitsVisible);
    sceneCall('setOrbitsVisible', state.orbitsVisible);
  });

  toggleLabels.addEventListener('click', () => {
    state.labelsVisible = !state.labelsVisible;
    syncToggle(toggleLabels, state.labelsVisible);
    sceneCall('setLabelsVisible', state.labelsVisible);
  });

  resetView.addEventListener('click', showOverview);

  // Dock de astros
  planetDock.addEventListener('click', (event) => {
    const button = closestFromEvent(event, '.dock-btn');
    if (!button || !planetDock.contains(button)) return;
    const id = button.dataset.body;
    if (id === 'visao-geral') showOverview();
    else openBody(id, { source: 'manual' });
  });

  // Painel de informações
  infoClose.addEventListener('click', showOverview);
  infoPrev.addEventListener('click', () => stepInfo(-1));
  infoNext.addEventListener('click', () => stepInfo(1));

  // Viagem guiada
  tourPrev.addEventListener('click', retreatTour);
  tourNext.addEventListener('click', finishOrAdvanceTour);
  tourExit.addEventListener('click', showOverview);

  // Catálogo
  planetFilters.addEventListener('click', handleFilterClick);
}

// -----------------------------------------------------------------------------
// Inicialização
// -----------------------------------------------------------------------------
function init() {
  if (year) year.textContent = String(new Date().getFullYear());

  renderPlanetCards(planetGrid, PLANETS);
  renderBarChart(sizeChart, PLANETS, { metric: 'diameterKm' });
  renderBarChart(distanceChart, PLANETS, { metric: 'distanceMkm' });
  renderFacts(factsGrid, FACTS);
  renderTourDots(tourProgress, TOUR_IDS.length);

  state.paused = prefersReducedMotion;
  state.speed = 1;
  state.orbitsVisible = true;
  state.labelsVisible = true;

  speedRange.value = String(state.speed);
  speedOutput.textContent = formatSpeed(state.speed);
  syncPlayButton();
  syncToggle(toggleOrbits, state.orbitsVisible);
  syncToggle(toggleLabels, state.labelsVisible);

  infoPanel.hidden = true;
  tourBar.hidden = true;
  updateDock(null);
  applyHeroState();
  handleScroll();

  bindEvents();
  initScene();
}

init();
