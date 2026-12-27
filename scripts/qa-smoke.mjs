#!/usr/bin/env node
/**
 * QA smoke automatizado do Sistema Solar 3D (Órbita).
 *
 * Fluxo: npm run build -> vite preview em porta livre -> Playwright (Chrome)
 * em desktop 1440×900 e mobile 390×844 -> verificações de conteúdo, cena 3D,
 * interações, console/rede, overflow horizontal e screenshots em qa-artifacts/.
 *
 * Uso: npm run qa
 * Variáveis opcionais: CHROME_PATH (caminho do Chrome/Edge), QA_CHANNEL (ex.: chrome, msedge).
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { createServer } from 'node:net';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const APP_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ARTIFACTS_DIR = join(APP_ROOT, 'qa-artifacts');
const NPM_CMD = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const BASE_ARGS = [
  '--enable-webgl',
  '--ignore-gpu-blocklist',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--disable-extensions',
  '--disable-component-extensions-with-background-pages',
  '--no-first-run',
  '--no-default-browser-check',
];

const results = [];
let previewProcess = null;
let previewLogs = '';

function pass(label) {
  results.push({ ok: true, label });
  console.log(`[QA] PASS ${label}`);
}

function fail(label, detail = '') {
  results.push({ ok: false, label, detail });
  console.error(`[QA] FAIL ${label}${detail ? ` — ${detail}` : ''}`);
}

function check(condition, label, detail = '') {
  if (condition) pass(label);
  else fail(label, detail);
  return Boolean(condition);
}

function logSection(title) {
  console.log(`\n[QA] ── ${title} ──`);
}

function isIgnorableNoise(text, url = '') {
  const haystack = `${text} ${url}`.toLowerCase();
  if (haystack.includes('local.adguard.org') || haystack.includes('adguard')) return true;
  if (url.startsWith('chrome-extension://') || url.startsWith('edge-extension://') || url.startsWith('moz-extension://')) return true;
  return false;
}

function attachDiagnostics(page, label, errors) {
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const text = message.text();
    const location = message.location?.()?.url || '';
    if (isIgnorableNoise(text, location)) return;
    errors.push(`${label} console.error: ${text}${location ? ` (${location})` : ''}`);
  });
  page.on('pageerror', (error) => {
    errors.push(`${label} pageerror: ${error.message}`);
  });
  page.on('requestfailed', (request) => {
    const url = request.url();
    const reason = request.failure()?.errorText || 'unknown';
    if (isIgnorableNoise(reason, url)) return;
    errors.push(`${label} requestfailed: ${url} (${reason})`);
  });
  page.on('response', (response) => {
    if (response.status() < 400) return;
    const url = response.url();
    if (isIgnorableNoise('', url)) return;
    errors.push(`${label} HTTP ${response.status()}: ${url}`);
  });
}

function runBuild() {
  logSection('Build de produção');
  const isWindows = process.platform === 'win32';
  // No Windows, npm é um .cmd: chamamos via cmd.exe sem shell:true para evitar
  // o aviso de depreciação DEP0190 e manter os argumentos fixos e seguros.
  const command = isWindows ? process.env.ComSpec || 'cmd.exe' : NPM_CMD;
  const args = isWindows ? ['/d', '/s', '/c', 'npm run build'] : ['run', 'build'];
  const build = spawnSync(command, args, {
    cwd: APP_ROOT,
    stdio: 'inherit',
  });
  if (build.status !== 0) {
    fail('build de produção (npm run build)', `exit ${build.status ?? 'desconhecido'}`);
    return false;
  }
  pass('build de produção (npm run build)');
  return true;
}

function getFreePort() {
  return new Promise((resolvePort, reject) => {
    const server = createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : 0;
      server.close((error) => (error ? reject(error) : resolvePort(port)));
    });
  });
}

async function waitForServer(url, { timeoutMs = 30000, isAlive } = {}) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (isAlive && !isAlive()) throw new Error(`O servidor de preview encerrou antes de responder.${previewLogs ? `\n${previewLogs}` : ''}`);
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(1500) });
      if (response.ok) return response;
    } catch {
      /* tenta novamente */
    }
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 250));
  }
  throw new Error(`Timeout aguardando ${url}.${previewLogs ? `\n${previewLogs}` : ''}`);
}

async function startPreview(port) {
  const viteBin = join(APP_ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  if (!existsSync(viteBin)) throw new Error(`Vite não encontrado em ${viteBin}. Rode npm install.`);
  previewLogs = '';
  previewProcess = spawn(
    process.execPath,
    [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
    {
      cwd: APP_ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, BROWSER: 'none' },
    }
  );
  const capture = (chunk) => {
    previewLogs = `${previewLogs}${chunk.toString()}`.slice(-4000);
  };
  previewProcess.stdout?.on('data', capture);
  previewProcess.stderr?.on('data', capture);
  await waitForServer(`http://127.0.0.1:${port}/`, {
    isAlive: () => previewProcess && previewProcess.exitCode === null,
  });
}

async function stopPreview() {
  const child = previewProcess;
  previewProcess = null;
  if (!child || child.exitCode !== null) return;
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    child.kill('SIGTERM');
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 400));
    if (child.exitCode === null) child.kill('SIGKILL');
  }
}

async function launchBrowser() {
  const args = [...BASE_ARGS];
  const candidates = [];
  if (process.env.QA_CHANNEL) candidates.push({ channel: process.env.QA_CHANNEL });
  if (process.env.CHROME_PATH) candidates.push({ executablePath: process.env.CHROME_PATH });
  if (!process.env.QA_CHANNEL) candidates.push({ channel: 'chrome' });
  candidates.push(
    { executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' },
    { executablePath: 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe' },
    { executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe' },
    { channel: 'msedge' }
  );

  let lastError;
  for (const candidate of candidates) {
    if (candidate.executablePath && !existsSync(candidate.executablePath)) continue;
    try {
      return await chromium.launch({ headless: true, args, ...candidate });
    } catch (error) {
      lastError = error;
    }
  }
  throw new Error(`Não foi possível iniciar o Chrome/Edge para o QA. ${lastError ? lastError.message : ''}`);
}

async function waitForLoaderGone(page) {
  await page.waitForFunction(
    () => {
      const loader = document.getElementById('loader');
      if (!loader) return true;
      const style = getComputedStyle(loader);
      return loader.hidden || style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0;
    },
    null,
    { timeout: 12000 }
  );
  // Dá tempo para o fade do loader e para o primeiro ciclo de animação da cena.
  await page.waitForTimeout(1650);
}

async function readOverflow(page) {
  return page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    inner: window.innerWidth,
    scrollY: window.scrollY,
  }));
}

async function checkNoOverflow(page, label) {
  const overflow = await readOverflow(page);
  check(
    overflow.doc <= overflow.inner + 1 && overflow.body <= overflow.inner + 1,
    `${label}: sem overflow horizontal`,
    JSON.stringify(overflow)
  );
  return overflow;
}

async function takeScreenshot(page, name, options = {}) {
  const target = join(ARTIFACTS_DIR, name);
  // Renderização por software (SwiftShader) pode ser lenta em páginas longas.
  await page.screenshot({ path: target, timeout: 60000, ...options });
  const size = statSync(target).size;
  check(size > 20000, `screenshot ${name} gerado (${Math.round(size / 1024)} KB)`);
}

async function scrollToTop(page) {
  // 'instant' ignora o scroll-behavior: smooth do CSS e evita cliques no meio da rolagem.
  await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' }));
  await page.waitForTimeout(200);
}

async function readCommonContent(page, label) {
  const meta = await page.evaluate(() => ({
    title: document.title,
    lang: document.documentElement.lang,
    heroTitle: document.getElementById('hero-title')?.textContent?.replace(/\s+/g, ' ').trim() || '',
    counts: {
      cards: document.querySelectorAll('#planet-grid .planet-card').length,
      sizeRows: document.querySelectorAll('#size-chart .bar-row').length,
      distanceRows: document.querySelectorAll('#distance-chart .bar-row').length,
      facts: document.querySelectorAll('#facts-grid .fact-card').length,
      dock: document.querySelectorAll('#planet-dock .dock-btn').length,
    },
    canvas: (() => {
      const canvas = document.querySelector('#scene-container canvas');
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      return { width: canvas.width, height: canvas.height, cssWidth: rect.width, cssHeight: rect.height };
    })(),
    fallbackHidden: (() => {
      const fallback = document.getElementById('webgl-fallback');
      if (!fallback) return true;
      const style = getComputedStyle(fallback);
      return fallback.hidden || style.display === 'none' || style.visibility === 'hidden';
    })(),
  }));

  check(meta.title.includes('Sistema Solar'), `${label}: título contém "Sistema Solar"`, meta.title);
  check(meta.lang === 'pt-BR', `${label}: documento em pt-BR`, meta.lang);
  check(meta.heroTitle.includes('Sistema Solar'), `${label}: hero presente`, meta.heroTitle);
  check(meta.counts.cards === 8, `${label}: 8 cards de planetas`, JSON.stringify(meta.counts));
  check(meta.counts.sizeRows === 8, `${label}: 8 barras no gráfico de diâmetro`, JSON.stringify(meta.counts));
  check(meta.counts.distanceRows === 8, `${label}: 8 barras no gráfico de distância`, JSON.stringify(meta.counts));
  check(meta.counts.facts >= 6, `${label}: pelo menos 6 curiosidades`, JSON.stringify(meta.counts));
  check(meta.counts.dock === 10, `${label}: dock com visão geral + 9 astros`, JSON.stringify(meta.counts));
  check(
    Boolean(meta.canvas && meta.canvas.width > 0 && meta.canvas.height > 0 && meta.canvas.cssWidth > 0 && meta.canvas.cssHeight > 0),
    `${label}: canvas da cena 3D presente e dimensionado`,
    JSON.stringify(meta.canvas)
  );
  check(meta.fallbackHidden, `${label}: fallback WebGL oculto (cena 3D ativa)`);
  return meta;
}

async function readInfoName(page) {
  return (await page.locator('#info-name').textContent())?.trim() || '';
}

async function resetToOverview(page) {
  await page.evaluate(() => document.getElementById('reset-view')?.click());
  await page.waitForFunction(() => {
    const panel = document.getElementById('info-panel');
    const overview = document.querySelector('.dock-btn[data-body="visao-geral"]');
    return Boolean(panel?.hidden && overview?.getAttribute('aria-pressed') === 'true');
  });
  await page.waitForTimeout(250);
}

async function runDesktopTests(browser, baseURL) {
  logSection('Desktop 1440×900');
  const label = 'desktop';
  const errors = [];
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  attachDiagnostics(page, label, errors);

  try {
    const response = await page.goto(baseURL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    check(Boolean(response && response.ok()), `${label}: página respondeu 200`, String(response?.status()));
    await waitForLoaderGone(page);
    await readCommonContent(page, label);
    await checkNoOverflow(page, label);

    await takeScreenshot(page, 'desktop-hero.png');
    await takeScreenshot(page, 'desktop-full.png', { fullPage: true, timeout: 90000 });
    await scrollToTop(page);

    // Seleção de astro pelo dock
    await page.locator('#planet-dock [data-body="terra"]').click();
    await page.waitForSelector('#info-panel:not([hidden])');
    check((await readInfoName(page)) === 'Terra', `${label}: dock seleciona Terra e abre o painel`, await readInfoName(page));
    check(
      await page.evaluate(() => {
        const hero = document.getElementById('inicio');
        const button = document.querySelector('#planet-dock [data-body="terra"]');
        return hero.classList.contains('is-focused') && hero.classList.contains('has-selection') && button?.getAttribute('aria-pressed') === 'true';
      }),
      `${label}: estado do hero e do dock sincronizados com a seleção`
    );
    // Em renderização por software o voo de câmera pode levar alguns segundos reais.
    await page.waitForTimeout(2800);
    await takeScreenshot(page, 'desktop-planet.png');

    // Navegação no painel
    await page.locator('#info-next').click();
    await page.waitForTimeout(250);
    const nextName = await readInfoName(page);
    check(nextName !== 'Terra' && nextName.length > 0, `${label}: botão "Próximo" do painel troca o astro`, nextName);

    // Controles da cena
    const play = page.locator('#toggle-play');
    check((await play.getAttribute('aria-pressed')) === 'true', `${label}: animação inicia em execução`);
    await play.click();
    check((await play.getAttribute('aria-pressed')) === 'false', `${label}: pausar alterna aria-pressed para false`);
    await play.click();
    check((await play.getAttribute('aria-pressed')) === 'true', `${label}: retomar alterna aria-pressed para true`);

    const orbits = page.locator('#toggle-orbits');
    await orbits.click();
    check((await orbits.getAttribute('aria-pressed')) === 'false', `${label}: alternar órbitas desliga (aria-pressed=false)`);
    await orbits.click();
    check((await orbits.getAttribute('aria-pressed')) === 'true', `${label}: alternar órbitas religa (aria-pressed=true)`);

    const labels = page.locator('#toggle-labels');
    await labels.click();
    check((await labels.getAttribute('aria-pressed')) === 'false', `${label}: alternar rótulos desliga (aria-pressed=false)`);
    await labels.click();
    check((await labels.getAttribute('aria-pressed')) === 'true', `${label}: alternar rótulos religa (aria-pressed=true)`);

    await page.evaluate(() => {
      const input = document.getElementById('speed-range');
      input.value = '2.5';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    check((await page.locator('#speed-output').textContent())?.trim() === '2,5×', `${label}: slider de velocidade atualiza saída para 2,5×`);
    await page.evaluate(() => {
      const input = document.getElementById('speed-range');
      input.value = '1';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    check((await page.locator('#speed-output').textContent())?.trim() === '1,0×', `${label}: slider de velocidade volta para 1,0×`);

    await resetToOverview(page);
    check(
      await page.evaluate(() => {
        const panel = document.getElementById('info-panel');
        const hero = document.getElementById('inicio');
        return Boolean(panel?.hidden) && !hero.classList.contains('is-focused') && !hero.classList.contains('has-selection');
      }),
      `${label}: reset-view volta à visão geral`
    );

    // Viagem guiada
    await page.locator('#tour-cta').click();
    await page.waitForSelector('#tour-bar:not([hidden])');
    const tourStart = await page.evaluate(() => ({
      step: document.getElementById('tour-step')?.textContent?.trim(),
      title: document.getElementById('tour-title')?.textContent?.trim(),
      info: document.getElementById('info-name')?.textContent?.trim(),
      heroTouring: document.getElementById('inicio')?.classList.contains('is-touring'),
    }));
    check(
      tourStart.step === '1 / 9' && tourStart.title === 'Sol' && tourStart.info === 'Sol' && tourStart.heroTouring,
      `${label}: tour inicia no Sol (1 / 9)`,
      JSON.stringify(tourStart)
    );
    await page.locator('#tour-next').click();
    await page.waitForTimeout(350);
    const tourSecond = await page.evaluate(() => ({
      step: document.getElementById('tour-step')?.textContent?.trim(),
      title: document.getElementById('tour-title')?.textContent?.trim(),
      info: document.getElementById('info-name')?.textContent?.trim(),
    }));
    check(
      tourSecond.step === '2 / 9' && tourSecond.title === 'Mercúrio' && tourSecond.info === 'Mercúrio',
      `${label}: tour avança para Mercúrio (2 / 9)`,
      JSON.stringify(tourSecond)
    );
    await page.locator('#tour-exit').click();
    await page.waitForFunction(() => document.getElementById('tour-bar')?.hidden === true && document.getElementById('info-panel')?.hidden === true);
    check(
      await page.evaluate(() => {
        const overview = document.querySelector('.dock-btn[data-body="visao-geral"]');
        return overview?.getAttribute('aria-pressed') === 'true' && !document.getElementById('inicio')?.classList.contains('is-touring');
      }),
      `${label}: sair do tour volta à visão geral`
    );

    // Filtros do catálogo
    await page.locator('#planet-filters [data-filter="rocky"]').click();
    const rockyVisible = await page.locator('#planet-grid .planet-card:visible').count();
    check(rockyVisible === 4, `${label}: filtro "Rochosos" exibe 4 planetas`, String(rockyVisible));
    await page.locator('#planet-filters [data-filter="all"]').click();
    const allVisible = await page.locator('#planet-grid .planet-card:visible').count();
    check(allVisible === 8, `${label}: filtro "Todos" exibe 8 planetas`, String(allVisible));

    // CTA de card do catálogo
    await page.locator('#planet-grid [data-explore="jupiter"]').scrollIntoViewIfNeeded();
    await page.locator('#planet-grid [data-explore="jupiter"]').click();
    await page.waitForSelector('#info-panel:not([hidden])');
    await page.waitForTimeout(500);
    check((await readInfoName(page)) === 'Júpiter', `${label}: CTA do card abre Júpiter no explorador`, await readInfoName(page));
    await resetToOverview(page);
    await scrollToTop(page);
    await checkNoOverflow(page, `${label} (final)`);
  } catch (error) {
    fail(`${label}: fluxo executado sem exceções`, error.message);
  } finally {
    check(errors.length === 0, `${label}: sem erros de console/rede`, errors.join(' | '));
    await context.close();
  }
}

async function runMobileTests(browser, baseURL) {
  logSection('Mobile 390×844');
  const label = 'mobile';
  const errors = [];
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  attachDiagnostics(page, label, errors);

  try {
    const response = await page.goto(baseURL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    check(Boolean(response && response.ok()), `${label}: página respondeu 200`, String(response?.status()));
    await waitForLoaderGone(page);
    await readCommonContent(page, label);
    await checkNoOverflow(page, label);

    await takeScreenshot(page, 'mobile-hero.png');
    await takeScreenshot(page, 'mobile-full.png', { fullPage: true, timeout: 90000 });
    await scrollToTop(page);

    // Menu mobile: abrir com botão e fechar com Escape
    await page.locator('#menu-toggle').click();
    await page.waitForTimeout(350);
    const menuOpen = await page.evaluate(() => {
      const header = document.getElementById('site-header');
      const nav = document.getElementById('site-nav');
      const toggle = document.getElementById('menu-toggle');
      const style = getComputedStyle(nav);
      return {
        open: header.classList.contains('is-open'),
        expanded: toggle.getAttribute('aria-expanded'),
        visible: style.visibility === 'visible' && Number(style.opacity) > 0.5,
      };
    });
    check(menuOpen.open && menuOpen.expanded === 'true' && menuOpen.visible, `${label}: botão do menu abre a navegação`, JSON.stringify(menuOpen));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    const menuClosed = await page.evaluate(() => {
      const header = document.getElementById('site-header');
      const toggle = document.getElementById('menu-toggle');
      return { open: header.classList.contains('is-open'), expanded: toggle.getAttribute('aria-expanded') };
    });
    check(!menuClosed.open && menuClosed.expanded === 'false', `${label}: Escape fecha o menu mobile`, JSON.stringify(menuClosed));

    // Abrir novamente e fechar clicando em um link
    await page.locator('#menu-toggle').click();
    await page.waitForTimeout(250);
    await page.locator('#site-nav a[href="#planetas"]').click();
    await page.waitForTimeout(350);
    const menuAfterLink = await page.evaluate(() => ({
      open: document.getElementById('site-header').classList.contains('is-open'),
      expanded: document.getElementById('menu-toggle').getAttribute('aria-expanded'),
    }));
    check(!menuAfterLink.open && menuAfterLink.expanded === 'false', `${label}: clicar em link fecha o menu mobile`, JSON.stringify(menuAfterLink));
    await scrollToTop(page);
    await page.waitForTimeout(150);

    // Selecionar a Terra pelo dock
    await page.locator('#planet-dock [data-body="terra"]').click();
    await page.waitForSelector('#info-panel:not([hidden])');
    // O clique automatizado no dock pode rolar a página para centralizar o botão;
    // num toque real isso não ocorre, então voltamos ao topo antes da evidência.
    await scrollToTop(page);
    await page.waitForTimeout(2800);
    check((await readInfoName(page)) === 'Terra', `${label}: dock seleciona Terra no mobile`, await readInfoName(page));
    const panelBox = await page.locator('#info-panel').boundingBox();
    check(
      Boolean(panelBox && panelBox.x >= -1 && panelBox.x + panelBox.width <= 391 && panelBox.y >= -1 && panelBox.y + panelBox.height <= 845),
      `${label}: painel de informações cabe na viewport`,
      JSON.stringify(panelBox)
    );
    const focusLayout = await page.evaluate(() => {
      const labelEl = document.querySelector('.scene-label[data-body="terra"].is-active');
      const labelRect = labelEl?.getBoundingClientRect();
      const labelStyle = labelEl ? getComputedStyle(labelEl) : null;
      const panelEl = document.getElementById('info-panel');
      const panelRect = panelEl?.getBoundingClientRect();
      const controls = document.getElementById('scene-controls')?.getBoundingClientRect();
      return {
        labelTop: labelRect?.top ?? null,
        labelBottom: labelRect?.bottom ?? null,
        labelVisible: Boolean(
          labelEl &&
            labelStyle &&
            !labelEl.classList.contains('is-hidden') &&
            labelStyle.visibility === 'visible' &&
            Number(labelStyle.opacity) > 0.5
        ),
        panelTop: panelRect?.top ?? null,
        controlsBottom: controls?.bottom ?? null,
        innerHeight: window.innerHeight,
      };
    });
    check(
      Boolean(
        focusLayout.labelVisible &&
          focusLayout.labelTop !== null &&
          focusLayout.panelTop !== null &&
          focusLayout.labelTop >= 0 &&
          focusLayout.labelBottom <= focusLayout.panelTop + 1
      ),
      `${label}: rótulo ativo do astro focado fica visível acima do painel`,
      JSON.stringify(focusLayout)
    );
    await checkNoOverflow(page, `${label} (painel aberto)`);
    await takeScreenshot(page, 'mobile-planet.png');

    await page.locator('#info-next').click();
    await page.waitForTimeout(250);
    check((await readInfoName(page)) !== 'Terra', `${label}: "Próximo" do painel funciona no mobile`, await readInfoName(page));
    await page.locator('#info-close').click();
    await page.waitForFunction(() => document.getElementById('info-panel')?.hidden === true);
    pass(`${label}: fechar painel volta à visão geral`);

    // Tour no mobile: barra e painel não devem se sobrepor
    await page.locator('#tour-cta').click();
    await page.waitForSelector('#tour-bar:not([hidden])');
    await page.waitForTimeout(500);
    const tourLayout = await page.evaluate(() => {
      const bar = document.getElementById('tour-bar').getBoundingClientRect();
      const panel = document.getElementById('info-panel').getBoundingClientRect();
      return { barTop: bar.top, barBottom: bar.bottom, panelTop: panel.top, panelBottom: panel.bottom, innerHeight: window.innerHeight };
    });
    check(
      tourLayout.barTop < tourLayout.innerHeight && tourLayout.barBottom <= tourLayout.innerHeight + 1 && tourLayout.panelBottom <= tourLayout.barTop + 1,
      `${label}: barra do tour e painel não se sobrepõem`,
      JSON.stringify(tourLayout)
    );
    await page.locator('#tour-exit').click();
    await page.waitForFunction(() => document.getElementById('tour-bar')?.hidden === true && document.getElementById('info-panel')?.hidden === true);

    await checkNoOverflow(page, `${label} (final)`);
  } catch (error) {
    fail(`${label}: fluxo executado sem exceções`, error.message);
  } finally {
    check(errors.length === 0, `${label}: sem erros de console/rede`, errors.join(' | '));
    await context.close();
  }
}

async function runReducedMotionTest(browser, baseURL) {
  logSection('Movimento reduzido (prefers-reduced-motion)');
  const label = 'reduced-motion';
  const errors = [];
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  attachDiagnostics(page, label, errors);

  try {
    const response = await page.goto(baseURL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    check(Boolean(response && response.ok()), `${label}: página respondeu 200`, String(response?.status()));
    await waitForLoaderGone(page);
    const state = await page.evaluate(() => {
      const play = document.getElementById('toggle-play');
      const heroContent = document.getElementById('hero-content');
      const title = document.getElementById('hero-title');
      const styles = getComputedStyle(heroContent);
      const titleRect = title?.getBoundingClientRect();
      return {
        matches: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        playPressed: play?.getAttribute('aria-pressed'),
        playLabel: play?.getAttribute('aria-label'),
        contentOpacity: styles.opacity,
        contentVisibility: styles.visibility,
        titleVisible: Boolean(titleRect && titleRect.width > 0 && titleRect.height > 0),
      };
    });
    check(state.matches, `${label}: preferência reconhecida pelo navegador`, JSON.stringify(state));
    check(
      state.playPressed === 'false' && state.playLabel === 'Retomar animação',
      `${label}: cena inicia pausada`,
      JSON.stringify(state)
    );
    check(
      state.contentVisibility === 'visible' && Number(state.contentOpacity) > 0.9 && state.titleVisible,
      `${label}: conteúdo do hero visível sem depender de animação`,
      JSON.stringify(state)
    );
    await checkNoOverflow(page, label);
  } catch (error) {
    fail(`${label}: fluxo executado sem exceções`, error.message);
  } finally {
    check(errors.length === 0, `${label}: sem erros de console/rede`, errors.join(' | '));
    await context.close();
  }
}

async function main() {
  console.log('[QA] Sistema Solar 3D — smoke test (desktop + mobile)');
  if (!runBuild()) {
    process.exitCode = 1;
    return;
  }

  mkdirSync(ARTIFACTS_DIR, { recursive: true });
  const port = await getFreePort();
  const baseURL = `http://127.0.0.1:${port}/`;
  let browser;
  try {
    await startPreview(port);
    browser = await launchBrowser();
    await runDesktopTests(browser, baseURL);
    await runMobileTests(browser, baseURL);
    await runReducedMotionTest(browser, baseURL);
  } catch (error) {
    fail('execução geral do QA', error.message);
  } finally {
    if (browser) {
      try {
        await browser.close();
      } catch {
        /* ignora */
      }
    }
    await stopPreview();
  }

  const failed = results.filter((result) => !result.ok);
  const total = results.length;
  console.log('\n[QA] ── Resumo ──');
  console.log(`[QA] ${total - failed.length}/${total} verificações passaram.`);
  if (failed.length > 0) {
    console.error(`[QA] REPROVADO — ${failed.length} falha(s):`);
    for (const item of failed) console.error(`  - ${item.label}${item.detail ? `: ${item.detail}` : ''}`);
    process.exitCode = 1;
  } else {
    console.log('[QA] APROVADO — todos os critérios passaram.');
    console.log(`[QA] Screenshots em ${ARTIFACTS_DIR}`);
    process.exitCode = 0;
  }
}

await main();
