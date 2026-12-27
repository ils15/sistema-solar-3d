# CONTRACT — Sistema Solar 3D (Órbita)

Este arquivo é o contrato de interfaces entre as fatias paralelas do projeto.
Leia-o inteiro antes de editar. Ele é a fonte de verdade para nomes de arquivos,
API da cena, IDs/classes do DOM, estados e critérios de aceite.

## 1. Objetivo do produto

Site single-page em português do Brasil, com Vite + Three.js, sobre o Sistema Solar:

- Hero em tela cheia com cena 3D animada (Sol, 8 planetas, órbitas, cinturão de asteroides, anéis, luas, estrelas).
- Controles de câmera (arrastar/zoom) e simulação (pausar, velocidade, órbitas, rótulos, reset).
- Dock de astros + painel de informações + viagem guiada (9 paradas: Sol → Netuno).
- Catálogo filtrável, gráficos comparativos (diâmetro e distância) e curiosidades.
- Layout moderno, responsivo, acessível e com QA automatizado.

Fora de escopo: backend, login, deploy, push remoto, precisão científica das escalas da cena.

## 2. Propriedade de arquivos (fatias disjuntas)

| Tarefa | Worker / papel | Pode editar somente |
|---|---|---|
| T01 | Zeus (já concluído) | scaffold, `index.html`, `CONTRACT.md`, `src/data/**`, `src/styles/tokens.css`, `src/styles/main.css`, stubs |
| T02 | `scene-3d` (baseAgent `aphrodite`) | `src/scene/**` |
| T03 | `visual-css` (baseAgent `aphrodite`) | `src/styles/**` |
| T04 | `ui-orchestration` (baseAgent `brontes`) | `src/main.js`, `src/ui/**` |
| T05 | `qa-docs` (baseAgent `brontes`) | `scripts/**`, `README.md` |

Não edite `package.json`, `package-lock.json`, `vite.config.js`, `index.html`, `CONTRACT.md` nem arquivos de outra fatia.
Todos os workers partem do mesmo commit baseline; os branches são integrados sem mover `HEAD` até o merge final.

## 3. Dados (`src/data/solar-system.js`)

Exportações:

- `SUN` — objeto do Sol.
- `PLANETS` — array com 8 planetas na ordem de distância do Sol: `mercurio`, `venus`, `terra`, `marte`, `jupiter`, `saturno`, `urano`, `netuno`.
- `BODIES` — `[SUN, ...PLANETS]` (9 astros, nesta ordem).
- `TOUR_IDS` — ids na ordem da viagem (`['sol', 'mercurio', ..., 'netuno']`).
- `HERO_STATS`, `CATEGORIES`, `STAT_LABELS`, `FACTS` (7 curiosidades; a primeira tem `featured: true`).
- `getBody(id)` — retorna o astro ou `undefined`.

Formato de cada astro:

```js
{
  id, name, kind, kindLabel, tagline, description,
  color, accent,                 // cores CSS do astro (hex)
  stats: { diameter, distance, orbitPeriod, rotationPeriod, moons, temperature }, // strings prontas pt-BR
  metrics: { diameterKm, distanceMkm, orbitDays, moons, avgTempC },               // números para gráficos
  quickFact,                     // string
  scene: {
    radius,                      // raio visual em unidades de cena
    orbitRadius,                 // raio da órbita em unidades de cena (0 no Sol)
    orbitSpeed,                  // rad/s a 1× de velocidade (0 no Sol)
    rotationSpeed,               // rad/s a 1×; pode ser negativo (rotação retrógrada)
    axialTilt,                   // radianos
    phase,                       // ângulo orbital inicial em radianos
    textureType,                 // 'sun' | 'rocky' | 'cloudy' | 'earth' | 'mars' | 'bands' | 'ice'
    palette,                     // array de hex para gerar a textura procedural
    glow,                        // (somente Sol) array de hex para o brilho
    moons: [{ name, radius, orbitRadius, speed, phase, color }],
                                 // radius e orbitRadius são MÚLTIPLOS do raio do planeta pai
                                 // speed em rad/s a 1×; phase em radianos
    rings: null | { inner, outer, opacity, palette },
                                 // inner/outer são MÚLTIPLOS do raio do planeta pai
                                 // opacity 0..1; palette array de hex
  }
}
```

## 4. API da cena 3D (`src/scene/solar-system.js`)

O worker T02 implementa `createSolarSystem(options)` (pode usar `src/scene/textures.js` e outros módulos dentro de `src/scene/`).

```js
export function createSolarSystem({
  container,        // HTMLElement #scene-container (canvas full-bleed)
  labelsContainer,  // HTMLElement #scene-labels (overlay para rótulos HTML)
  bodies,           // BODIES (9 astros)
  reducedMotion,    // boolean (opcional, default false)
  startPaused,      // boolean (opcional, default false)
  onSelect,         // (bodyId: string) => void — clique em planeta/Sol ou rótulo
  onProgress,       // (fraction: number 0..1) => void — opcional
  onReady,          // () => void — chamado após o primeiro frame renderizado
  onError,          // (error: Error) => void — chamado se WebGL falhar/perder contexto
} = {}) => controller
```

`controller` retorna exatamente:

```js
{
  focusBody(id | null),        // id de astro => voa e acompanha o astro; null => visão geral
  setPaused(paused),           // boolean
  setSpeed(multiplier),        // número 0..3 (default 1)
  setOrbitsVisible(visible),   // boolean (default true)
  setLabelsVisible(visible),   // boolean (default true)
  resetView(),                 // equivale a focusBody(null)
  resize(),                    // recalcula tamanho; também deve ser automático via ResizeObserver/window
  dispose(),                   // cancela loop, remove listeners, libera GPU e remove canvas/rótulos
  getSelection(),              // id em foco ou null
}
```

Regras obrigatórias:

- **Nunca lançar exceção para fora de `createSolarSystem`**: capturar falhas de WebGL/renderer, chamar `onError(error)` e retornar um controller no-op seguro. Se o contexto WebGL for perdido (`webglcontextlost`), chamar `onError`.
- **Sem rede em runtime**: nenhuma textura, fonte, HDR ou script externo é buscado de CDNs; os mapas planetários reais ficam embutidos localmente em `src/assets/textures/` (WebP, Solar System Scope/CC BY 4.0) e são carregados pelo Vite. As funções procedurais de `src/scene/textures.js` continuam como fallback imediato (e para brilho, estrelas, nebulosas, anéis de Urano e luas secundárias). Sem dependências novas além de `three`.
- **Canvas**: criar `<canvas class="scene-canvas">` dentro de `container`, ocupando 100% (CSS da cena fica com T03; o canvas deve ter `display:block; width:100%; height:100%` via classe).
- **Cena mínima**:
  - Sol no centro: esfera com mapa real do Sol (fallback procedural) girando, material brilhante, glow aditivo (sprites ou shader), luz pontual no centro iluminando os planetas + luz ambiente suave.
  - 8 planetas: esferas com mapas reais equirretangulares (Mercúrio, Vênus atmosférico, Terra diurna + camada de nuvens com alpha + brilho atmosférico, Marte, Júpiter, Saturno, Urano e Netuno), aplicados de forma assíncrona sobre o fallback procedural; se um mapa falhar, o fallback permanece. Usar `scene.palette`, `scene.textureType` e `scene.radius`.
  - Órbitas: linhas circulares finas e translúcidas em volta do Sol, na cor do planeta, no raio `scene.orbitRadius`; agrupadas para `setOrbitsVisible`.
  - Cinturão de asteroides: entre Marte (10.0) e Júpiter (13.4), p.ex. `InstancedMesh` com 400–900 rochas pequenas, rotação lenta.
  - Anéis: Saturno com mapa radial real (`saturn_ring.webp`, alpha) e Urano com textura procedural em anel, ambos com transparência, `DoubleSide` e inclinados junto com o planeta.
  - Luas: para cada `scene.moons`, esfera pequena orbitando o planeta pai (usar `radius * pai.scene.radius` e `orbitRadius * pai.scene.radius`), com cor `color`; podem ser `MeshStandardMaterial`/`MeshBasicMaterial`.
  - Estrelas: campo estelar com pelo menos ~2.000 pontos (cores levemente variadas), mais uma camada suave de poeira/nebulosa opcional; nada de imagens externas.
  - Rótulos HTML: criar um `div.scene-label` por astro dentro de `labelsContainer`, com `data-body="<id>"` e texto `name`; projetar a posição 3D do astro para pixels a cada frame (`style.transform = translate3d(...) translate(-50%, -50%)`); alternar classes `is-active` (astro em foco) e `is-hidden` (atrás da câmera, fora da tela, ou rótulos desligados). Clique no rótulo chama `onSelect(id)`. Os rótulos devem ser visually elegantes e legíveis sobre a cena.
- **Câmera e controles**: `PerspectiveCamera` + `OrbitControls` (`three/addons/controls/OrbitControls.js`) com damping, rotação por arrastar e zoom por scroll/pinça. Sem pan (ou pan desabilitado). A visão geral enquadra o sistema todo em desktop e mobile (ajustar distância/FOV conforme `aspect`; não cortar Netuno). `focusBody(id)` faz voo suave até o astro e passa a acompanhá-lo enquanto orbita; o ângulo deve mostrar o lado iluminado pelo Sol. `focusBody(null)`/`resetView()` volta suavemente à visão geral. `getSelection()` reflete o último foco solicitado (id ou null).
- **Interação**: raycast nos meshes dos astros; distinguir clique de arraste (ex.: deslocamento do ponteiro ≤ 6 px entre `pointerdown` e `pointerup`). Clique válido chama `onSelect(bodyId)`. Não capturar cliques nos controles/overlay (os listeners ficam no canvas/container).
- **Animação**: órbitas, rotações (respeitando sinal de `rotationSpeed`), luas, cinturão e rotação do Sol avançam com o tempo simulado × `speed`; `setPaused(true)` congela a simulação (câmera e controles continuam funcionando). `startPaused` define o estado inicial. `prefers-reduced-motion` não pode quebrar a cena (o UI já inicia pausado; a cena pode reduzir movimento de câmera).
- **Progresso/ready**: chamar `onProgress` algumas vezes durante a construção (0 → 0.9) e `onReady()` após o primeiro frame; se `startPaused`, ainda renderizar um frame inicial e chamar `onReady`.
- **Performance**: `antialias: true`, `pixelRatio` limitado a 2, sem post-processing pesado obrigatório (bloom via sprites/glow é suficiente). Não deixar erros nem warnings de console. `dispose()` limpo.
- **Responsividade**: `ResizeObserver` no container + `window.resize`; atualizar câmera/renderer. Em mobile retrato, a visão geral pode usar câmera mais alta/distante para caber o sistema; foco em astro deve continuar funcionando.

## 5. Contrato do DOM (`index.html` — não editar)

IDs usados pelo JS (todos existem no HTML):

- Loader: `#loader`, `#loader-progress`
- Header/nav: `#site-header`, `#menu-toggle`, `#site-nav`, `#start-tour-header`
- Hero: `#inicio`, `#scene-container`, `#hero-content`, `#hero-title`, `#explore-cta`, `#tour-cta`
- Overlay da cena: `#scene-overlay`, `#scene-labels`, `#scene-controls`, `#toggle-play`, `#speed-range`, `#speed-output`, `#toggle-orbits`, `#toggle-labels`, `#reset-view`
- Dock: `#planet-dock` com botões `.dock-btn[data-body]` — `data-body="visao-geral"` e ids dos 9 astros; `aria-pressed` indica o selecionado (na visão geral, somente `visao-geral` é `true`; com astro selecionado, somente o botão do astro).
- Painel: `#info-panel`, `#info-close`, `#info-kind`, `#info-name`, `#info-tagline`, `#info-description`, `#info-stats`, `#info-fact`, `#info-prev`, `#info-next`
- Tour: `#tour-bar`, `#tour-step`, `#tour-title`, `#tour-progress`, `#tour-prev`, `#tour-next`, `#tour-exit`
- Fallback: `#webgl-fallback`
- Catálogo: `#planet-filters` (botões `.filter-btn[data-filter]`, `aria-selected`), `#planet-grid`
- Comparativo: `#size-chart`, `#distance-chart`
- Curiosidades: `#facts-grid`
- Rodapé: `#year`
- Botões `[data-explore]` (cards e spotlight do Sol) abrem o astro correspondente.

### Classes de estado no `#inicio` (hero)

- `.is-focused` — conteúdo editorial (`.hero__content`) oculto; cena em uso (exploração, astro selecionado ou tour).
- `.is-exploring` — modo exploração sem astro selecionado (mostra `.scene-hint`).
- `.is-touring` — viagem guiada ativa (barra `#tour-bar` visível).
- `.has-selection` — um astro está selecionado e o painel está aberto.
- Variáveis CSS `--body-color` e `--body-accent` definidas em `#inicio` quando há astro selecionado (cor e acento do astro), removidas na visão geral.

Outras classes de estado:

- `#site-header.is-scrolled` (após rolar > 24 px), `#site-header.is-open` (menu mobile aberto), `#menu-toggle[aria-expanded]`.
- `#loader.is-hidden` + `hidden` após o fade.
- `.scene-label.is-active`, `.scene-label.is-hidden` (controladas pela cena).
- `.scene-label` é posicionado pela cena via `style.transform`; o CSS não deve sobrescrever `transform` dessa classe.
- `#toggle-play[aria-pressed="true"]` = animação rodando (mostra ícone pausar); `"false"` = pausado (mostra ícone play).
- `#toggle-orbits[aria-pressed]`, `#toggle-labels[aria-pressed]` refletem o estado.
- `.filter-btn.is-active` + `aria-selected="true"` no filtro atual.
- `#info-panel[hidden]`, `#tour-bar[hidden]`, `#webgl-fallback[hidden]` controlam visibilidade.

## 6. UI (`src/main.js`, `src/ui/**`) — T04

Imports obrigatórios no topo de `src/main.js`:

```js
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/inter';
import './styles/main.css';
import { BODIES, PLANETS, FACTS, TOUR_IDS, STAT_LABELS, getBody } from './data/solar-system.js';
import { createSolarSystem } from './scene/solar-system.js';
```

Comportamento obrigatório:

1. **Inicialização**
   - Definir `#year` com o ano atual.
   - `const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches`.
   - Renderizar cards de planetas, gráficos, fatos e dots do tour (templates abaixo).
   - Criar a cena com `createSolarSystem({ container, labelsContainer, bodies: BODIES, reducedMotion: prefersReducedMotion, startPaused: prefersReducedMotion, onSelect, onProgress, onReady, onError })` dentro de `try/catch`.
   - `onProgress`: atualizar largura de `#loader-progress` (`0–100%`).
   - `onReady`: `loader.classList.add('is-hidden')`; após ~450 ms `loader.hidden = true`; marcar `sceneReady = true`.
   - `onError`/catch: `loader.classList.add('is-hidden')` e `loader.hidden = true`; `#webgl-fallback.hidden = false`; manter site utilizável (controles podem ser desabilitados via `disabled` ou ignorados sem erro); não lançar exceção.
   - Segurança: timer de ~8 s para esconder o loader e mostrar fallback se `onReady` nunca vier.
   - Se `prefersReducedMotion`: iniciar pausado (`paused = true`; `scene.setPaused(true)`; `#toggle-play` com `aria-pressed="false"` e `aria-label="Retomar animação"`).

2. **Estados e navegação**
   - Estado inicial: visão geral; `#info-panel.hidden = true`; `#tour-bar.hidden = true`; hero sem classes de estado; dock com `aria-pressed="true"` só em `visao-geral`; pausa false (ou true se reduced motion).
   - `showOverview()`: limpa seleção/tour/exploração; `scene.focusBody(null)`; esconde painel e tour; remove classes `is-focused is-exploring is-touring has-selection` e variáveis `--body-color/--body-accent`; dock volta para `visao-geral`.
   - `enterExplore()` (botão `#explore-cta`): visão geral + classe `is-focused is-exploring` no hero; esconde painel/tour; cena em visão geral; rola para o topo (`#inicio`).
   - `openBody(id, { scroll = false, fromTour = false } = {})`: valida com `getBody`; se não `fromTour`, encerra tour (`tourActive=false`, `#tour-bar.hidden=true`); define seleção; `scene.focusBody(id)`; preenche painel; `#info-panel.hidden = false`; hero com `is-focused` + `has-selection` (e `is-touring` somente se tour ativo); remove `is-exploring`; atualiza dock e variáveis de cor; se `scroll`, rola `#inicio` para o topo.
   - `startTour()`: encerra menu mobile; `tourActive = true`; `tourIndex = 0`; rola para `#inicio`; mostra `#tour-bar`; chama `goTourStep(0)`.
   - `goTourStep(index)`: `tourIndex` limitado a `0..TOUR_IDS.length-1`; `openBody(TOUR_IDS[index], { fromTour: true })`; atualiza `#tour-step` (`"${i+1} / 9"`), `#tour-title` (nome do astro), `#tour-progress` (dots `.is-done`, `.is-active`), `#tour-prev.disabled = index === 0`, texto de `#tour-next` = `'Finalizar'` no último passo, senão `'Próximo'`.
   - `#tour-next`: se último passo → `showOverview()`; senão `goTourStep(tourIndex + 1)`.
   - `#tour-prev`: se `tourIndex > 0` → `goTourStep(tourIndex - 1)`.
   - `#tour-exit` → `showOverview()`.
   - `#info-close` → `showOverview()`.
   - `#info-prev` / `#info-next`: se `tourActive`, chamam `goTourStep(tourIndex ∓ 1)` (limites: prev desabilitado no primeiro; next finaliza no último via `#tour-next`); se não, abrem o astro anterior/próximo em `BODIES` com wrap circular.
   - `#reset-view` → `showOverview()`.
   - `#info-panel` deve ser preenchido com: `#info-kind` = `kindLabel`, `#info-name` = `name`, `#info-tagline` = `tagline`, `#info-description` = `description`, `#info-fact` = `quickFact`, e `#info-stats` com um `.info-stat` por chave de `stats` (usar `STAT_LABELS`).
   - `onSelect(id)` da cena: se `tourActive`, ajustar `tourIndex` para o índice do astro e atualizar a barra do tour; abrir o astro sem rolar a página.
   - Cliques em `.dock-btn`: `visao-geral` → `showOverview()`; id de astro → `openBody(id)` (manual).
   - Cliques em `[data-explore]` (delegação em `#planet-grid` e no documento para o spotlight): `openBody(id, { scroll: true })`.
   - `#start-tour-header` e `#tour-cta` → `startTour()`.
   - `#explore-cta` → `enterExplore()`.
   - `Escape`: fecha menu mobile se aberto; senão, se painel/tour/explore ativo → `showOverview()`.
   - Menu mobile: `#menu-toggle` alterna `#site-header.is-open`, `aria-expanded`, `aria-label` ("Abrir menu"/"Fechar menu"); clique em link do `.site-nav`, clique fora do header ou `Escape` fecha; em `resize` para largura > 900 px, fechar.
   - Scroll: adicionar `is-scrolled` ao header quando `window.scrollY > 24` (listener passivo).
   - Rolagem suave via JS deve usar `behavior: prefersReducedMotion ? 'auto' : 'smooth'`.

3. **Controles da cena**
   - `#toggle-play`: alterna `paused`; chama `scene.setPaused(paused)`; `aria-pressed = String(!paused)`; `aria-label`/`title` = `paused ? 'Retomar animação' : 'Pausar animação'`.
   - `#speed-range` (`input`): `speed = Number(value)`; `scene.setSpeed(speed)`; `#speed-output.textContent = speed.toFixed(1).replace('.', ',') + '×'`.
   - `#toggle-orbits`: alterna `orbitsVisible`; `scene.setOrbitsVisible(...)`; `aria-pressed`.
   - `#toggle-labels`: alterna `labelsVisible`; `scene.setLabelsVisible(...)`; `aria-pressed`.
   - Se a cena não estiver pronta (`sceneReady === false`), os handlers não devem lançar erro (ignorar chamadas à cena).

4. **Filtros do catálogo**
   - `#planet-filters` (delegação): ao clicar em `.filter-btn[data-filter]`, atualizar `is-active` e `aria-selected`, e mostrar somente os cards cujo `data-kind` corresponde (ou todos); usar `card.hidden = !show` (CSS `[hidden]` garante ocultação).

5. **Templates de markup gerado (CSS será estilizado por T03 — siga exatamente as classes)**

Cards de planeta (`#planet-grid`, ordem de `PLANETS`):

```html
<article class="planet-card" data-kind="rocky" data-planet="mercurio"
  style="--planet-color:#b7ada0; --planet-accent:#e2d9cc">
  <div class="planet-card__visual" aria-hidden="true">
    <span class="planet-card__halo"></span>
    <span class="planet-card__orb"></span>
  </div>
  <div class="planet-card__body">
    <div class="planet-card__topline">
      <span class="planet-card__index">01</span>
      <span class="planet-card__type">Planeta rochoso</span>
    </div>
    <h3 class="planet-card__title">Mercúrio</h3>
    <p class="planet-card__tagline">O mensageiro veloz do Sol</p>
    <dl class="planet-card__meta">
      <div><dt>Diâmetro</dt><dd>4.879 km</dd></div>
      <div><dt>Distância do Sol</dt><dd>57,9 mi km</dd></div>
    </dl>
    <button class="planet-card__cta" type="button" data-explore="mercurio">
      Explorar em 3D <span aria-hidden="true">→</span>
    </button>
  </div>
</article>
```

- Índice com 2 dígitos (`01`…`08`).
- `data-kind` = `planet.kind` (`rocky`, `gas-giant`, `ice-giant`).
- `dl.planet-card__meta` usa `stats.diameter` e `stats.distance`.

Gráficos (`#size-chart` e `#distance-chart`): para cada planeta de `PLANETS`:

```html
<div class="bar-row" style="--bar-color:#e07a3f; --bar-value:4.8%">
  <span class="bar-row__label">Marte</span>
  <div class="bar-row__track"><span class="bar-row__fill"></span></div>
  <span class="bar-row__value">6.779 km</span>
</div>
```

- Tamanho: `pct = max(4, round(metrics.diameterKm / maxDiameter * 100))` (máximo = Júpiter 139.820). Valor formatado `Intl.NumberFormat('pt-BR').format(diameterKm) + ' km'`.
- Distância: `pct = max(4, round(metrics.distanceMkm / maxDistance * 100))` (máximo = Netuno 4.495,1). Valor `Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(distanceMkm) + ' mi km'`.
- `--bar-value` em porcentagem com até 1 casa decimal (ex.: `4.8%` ou `100%`).

Curiosidades (`#facts-grid`, ordem de `FACTS`):

```html
<article class="fact-card" data-fact="sol-massa" style="--fact-accent:#ffb347">
  <span class="fact-card__index" aria-hidden="true">01</span>
  <span class="fact-card__stat">99,86%</span>
  <h3 class="fact-card__title">Quase toda a massa está no Sol</h3>
  <p class="fact-card__text">...</p>
</article>
```

- Se `fact.featured`, adicionar classe `fact-card--featured`. Índice com 2 dígitos.

Estatísticas do painel (`#info-stats`):

```html
<div class="info-stat"><dt>Diâmetro</dt><dd>4.879 km</dd></div>
```

Dots do tour (`#tour-progress`): um `<span class="tour-dot"></span>` por id de `TOUR_IDS`; `.is-done` para índices < atual, `.is-active` para o atual.

6. **Acessibilidade e robustez**
   - Não usar `innerHTML` com dados não confiáveis; para os dados locais pode usar template strings, mas prefira criar elementos ou sanitizar. Sem `onclick` inline.
   - Atualizar `aria-pressed`, `aria-selected`, `aria-expanded`, `aria-label`, `disabled` e `hidden` conforme descrito.
   - Nenhum erro no console em condições normais ou com WebGL indisponível.
   - `#speed-range` e `#toggle-play` devem funcionar por teclado (são controles nativos; não interceptar sem necessidade).

## 7. CSS (`src/styles/**`) — T03

- `src/styles/main.css` é o único CSS importado por `src/main.js`. Mantenha `@import './tokens.css';` e adicione seus arquivos (ex.: `base.css`, `layout.css`, `components.css`, `sections.css`, `animations.css`, `responsive.css`). Não importe fontes no CSS (já são importadas em `src/main.js` via `@fontsource-variable/*`).
- Pode editar `tokens.css` e `main.css`; mantenha as variáveis existentes e adicione as que precisar.
- Estilize **todos** os IDs, classes, estados e templates das seções 4–6, incluindo:
  - `[hidden] { display: none !important; }` e `.skip-link` (visível ao focar), `::selection`, foco `:focus-visible` evidente em todos os controles, `scroll-behavior: smooth` com `scroll-margin-top: var(--header-height)` nas seções, `html, body` sem overflow horizontal.
  - `body` com fundo cósmico escuro e tipografia; títulos com `--font-display`; texto com `--font-body`.
  - **Loader**: overlay fixo z-index `--z-loader`, animação de órbitas/Sol, barra `#loader-progress`, estado `.is-hidden` com fade; nunca deve bloquear cliques após escondido.
  - **Header**: fixo, largura total, fundo glass + blur; `.site-header__inner`; `.brand`/`.brand__mark` (ícone CSS de planeta/órbita ou similar), `.brand__name`; `.site-nav` com links; `.header-cta`; `.menu-toggle` (3 linhas) oculto no desktop e visível no mobile; `.site-header.is-open .site-nav` como painel dropdown mobile; `.site-header.is-scrolled` com fundo mais opaco/sombra.
  - **Hero**: `#inicio` com `min-height: 100svh`, `position: relative`, `overflow: hidden`; `.scene` absoluto full-bleed z-index 0; `.scene-canvas` 100%×100% bloco; `.hero__shade` gradiente para legibilidade à esquerda/baixo; `.hero__content` (z-index 2, max-width ~680px, padding considerando header) com transição para `.hero.is-focused .hero__content` oculto (opacity 0, visibility hidden, pointer-events none); `.hero__title` grande com destaque em gradiente; `.hero__actions`; `.hero__stats`/`.hero-stat` (4 colunas, bordas sutis); `.scroll-cue`; `.eyebrow`, `.eyebrow__dot`.
  - **Overlay da cena**: `.scene-overlay` absoluto inset 0 z-index 5, `pointer-events: none`, filhos interativos com `pointer-events: auto`; `.scene-labels`/`.scene-label` (pill glass, dot, hover, `.is-active` com acento, `.is-hidden` invisível; não definir `transform` na base, pois a cena usa `style.transform` inline); `.scene-controls` (barra glass, posição sem cobrir o conteúdo; sugestão: topo direito abaixo do header no desktop); `.icon-btn`, `.chip-btn`, `.speed-control`; `.scene-hint` oculto por padrão e visível em `.hero.is-exploring .scene-hint`; `.webgl-fallback` (glass com aviso, centralizado/visível quando sem `hidden`).
  - **Dock**: `.planet-dock` centralizado na base do hero, glass pill, scroll horizontal com scrollbar oculta; `.dock-btn`, `.dock-btn__dot` (cor `var(--dot)`), `[aria-pressed="true"]`, `.dock-btn__dot--overview`.
  - **Painel**: `.info-panel` glass forte à direita no desktop (topo abaixo dos controles, largura ~380px, `max-height` com scroll interno, `overflow-y: auto`), destaque com `--body-color`/`--body-accent`; `.info-panel__close`, `__kind`, `__name`, `__tagline`, `__description`, `__stats`/`.info-stat`, `__fact`, `__nav`. No mobile vira bottom sheet acima do dock, com `max-height` e scroll.
  - **Tour**: `.tour-bar` glass centralizada acima do dock, `__meta`, `__step`, `__title`, `__progress`/`.tour-dot` (`.is-active`, `.is-done`), `__actions`; botões desabilitados com estilo claro.
  - **Seções**: `.section`, `.container`, `.section__header`, `.section__title` (destaque em gradiente), `.section__lead`, `.eyebrow`; fundos opacos com gradientes radiais sutis (as seções ficam acima do hero no fluxo normal).
  - **Catálogo**: `.filters`, `.filter-btn` (+ `.is-active`/`[aria-selected="true"]`), `.planet-grid` (4 colunas desktop → 2 tablet → 1 mobile), `.planet-card` (glass, hover elevação, `--planet-color`/`--planet-accent`), `.planet-card__visual` (planeta CSS com `.planet-card__orb` e `.planet-card__halo`; pode usar `::after` para anéis em Saturno/Urano via `[data-planet="saturno"]`/`[data-planet="urano"]`), `__topline`, `__index`, `__type`, `__title`, `__tagline`, `__meta` (dl com 2 itens), `__cta`; `.sun-spotlight` (destaque dourado, glow, layout flex, CTA à direita; empilha no mobile).
  - **Comparativo**: `.compare-grid` (2 colunas → 1), `.compare-card`, `__header`, `__index`, `__title`, `__subtitle`, `.bar-chart`, `.bar-row` (label fixo, track com fill `width: var(--bar-value)`, value tabular), `__label`, `__track`, `__fill`, `__value`; `.compare-notes` (3 colunas → 1), `.compare-note`, `__value`, `__text`.
  - **Curiosidades**: `.facts-grid` em bento (12 colunas; `.fact-card` 3 colunas; `.fact-card--featured` 8 colunas × 2 linhas; 2º e 3º cards com 4 colunas ao lado do destaque; quebrar para 6 colunas no tablet e 1 coluna no mobile), `.fact-card` (glass, `--fact-accent`), `__index`, `__stat` (grande, gradiente), `__title`, `__text`; destaque com tratamento visual especial.
  - **Rodapé**: `.site-footer`, `__inner`, `__top`, `__nav`, `__bottom`, `__note`, `__credit`.
  - **Mobile menu**: em `max-width: 900px`, `.site-nav` escondido por padrão e exibido como dropdown quando `.site-header.is-open`; `.menu-toggle` visível; esconder `.header-cta` se necessário para caber (ou manter compacto).
  - **Responsivo**: breakpoints em ~1100px, ~900px, ~680px e ~460px. Validar em 1440×900 e 390×844: sem overflow horizontal; hero e conteúdo legíveis; dock rolável; painel/tour/controles sem sobreposição destrutiva; alvos de toque confortáveis (≥ 40px quando possível); botões e textos não cortados.
  - **Movimento**: transições suaves (respeitando `--ease-out`), animações de entrada (ex.: `.hero__content` fade-up quando `body.is-ready` ou apenas por keyframes), hover de cards, barra do loader. Em `@media (prefers-reduced-motion: reduce)`: desligar animações/transições longas e rolagem suave; nada pode ficar invisível.
  - **Fallback de blur**: `@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))` usar fundos mais opacos.
- Não editar `index.html`, JS ou dados. Pode usar CSS moderno (grid, `clamp()`, `color-mix()`, `backdrop-filter`) com fallbacks razoáveis.

## 8. QA e documentação — T05

- `scripts/qa-smoke.mjs` (rodado por `npm run qa`, a partir de `sistema-solar-3d`):
  - Executa `npm run build` (via `spawnSync`/`execFileSync` com `npm.cmd` no Windows ou `npm` em outros SOs) e falha se o build falhar.
  - Sobe `vite preview` em uma porta livre (`--strictPort`), usando o Vite local (`node_modules/vite/bin/vite.js`), espera responder HTTP 200 e encerra o servidor no `finally` (no Windows, garantir que o processo filho seja morto).
  - Usa `playwright-core` (`chromium`) com Chrome instalado (`channel: 'chrome'`; fallback para `CHROME_PATH`, Edge ou caminhos conhecidos). Args úteis para WebGL headless: `--enable-webgl`, `--ignore-gpu-blocklist`, `--use-angle=swiftshader`, `--enable-unsafe-swiftshader` (ou equivalentes que funcionem).
  - Coleta erros de console (`msg.type() === 'error'`), `pageerror`, `requestfailed` e respostas HTTP ≥ 400; qualquer um reprova (ignorar somente ruído irrelevante de extensões, se houver).
  - **Desktop 1440×900** e **mobile 390×844** (touch/mobile context opcional), cada um validando:
    - `document.title` contém "Sistema Solar"; `lang="pt-BR"`.
    - Loader fica oculto (`#loader` hidden) em até ~10 s.
    - Canvas existe em `#scene-container`, tem dimensões > 0 e a cena não mostra `#webgl-fallback` (em ambiente com WebGL).
    - Conteúdo: título do hero, 8 cards em `#planet-grid`, 8 linhas em `#size-chart`, 8 em `#distance-chart`, ≥ 6 cards em `#facts-grid`, 9 botões de astro no dock + visão geral.
    - Interações: clicar em `[data-body="terra"]` → `#info-panel` visível e `#info-name` = "Terra"; `#info-next` muda o astro; `#toggle-play` alterna `aria-pressed`; `#toggle-orbits` alterna `aria-pressed`; `#toggle-labels` alterna `aria-pressed`; `#reset-view` volta à visão geral (painel oculto, dock `visao-geral` pressionado); `#tour-cta` (ou `#start-tour-header`) inicia o tour (`#tour-bar` visível, passo 1/9, título "Sol"), `#tour-next` avança para Mercúrio, `#tour-exit` encerra; filtro "Rochosos" deixa 4 cards visíveis e "Todos" volta a 8; no mobile, `#menu-toggle` abre o menu (`aria-expanded="true"` e nav visível) e um link/Escape fecha; `#speed-range` altera `#speed-output`.
    - Sem overflow horizontal: `document.documentElement.scrollWidth <= window.innerWidth + 1` (desktop e mobile).
    - Screenshots salvos em `qa-artifacts/`: `desktop-hero.png`, `desktop-full.png`, `mobile-hero.png`, `mobile-full.png` (após esconder o loader e aguardar ~1,5 s para a cena renderizar). Crie o diretório se não existir.
  - Saída clara: linhas `[QA] PASS ...` por verificação, resumo final e exit code 0/1. Em falha, listar os erros coletados.
  - O script deve ser robusto: fechar browser e servidor em `finally`, timeout total generoso (ex.: 120 s), sem dependências além de `playwright-core`.
  - **Nota**: no worktree isolado do worker T05, o app ainda usa stubs (UI/CSS/cena não integrados), então o `npm run qa` completo só é exigido após a integração (T07). No branch T05, valide `node --check scripts/qa-smoke.mjs` e `npm run build`.
- `README.md` em português: visão geral, destaques, stack, como rodar (`npm install`, `npm run dev`, `npm run build`, `npm run preview`, `npm run qa`), estrutura de pastas, controles da cena, viagem guiada, acessibilidade/performance, notas sobre escalas artísticas e dados aproximados, créditos (Three.js, Vite, fontes).

## 9. Comandos e ambiente

- Diretório do app: `sistema-solar-3d/` (na raiz do worktree do worker).
- Worktrees isolados **não** têm `node_modules`: rode `npm install` (ou `npm ci`) no worktree antes de `npm run build`.
- Scripts: `npm run dev` (Vite), `npm run build` (produção em `dist/`), `npm run preview`, `npm run qa`.
- Chrome instalado em `C:\Program Files\Google\Chrome\Application\chrome.exe`; Edge em `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`; Node 26 e npm 11.
- Sem push remoto, sem deploy, sem alterar arquivos fora da sua propriedade.

## 10. Critérios de pronto por fatia

- **T02 (scene-3d)**: `npm run build` passa; `src/scene/solar-system.js` implementa todo o controller e a cena visual completa; apenas `src/scene/**` alterado.
- **T03 (visual-css)**: `npm run build` passa; todos os componentes/estados/templates estilizados; responsivo e acessível; apenas `src/styles/**` alterado.
- **T04 (ui-orchestration)**: `npm run build` passa; todos os fluxos da seção 6 funcionando sem erros; apenas `src/main.js` e `src/ui/**` alterados.
- **T05 (qa-docs)**: `node --check scripts/qa-smoke.mjs` e `npm run build` passam; script cobre a seção 8; README completo; apenas `scripts/**` e `README.md` alterados.
