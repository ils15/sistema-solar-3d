# 06 — Briefing do worker `qa-docs` (T05)

## Chamada planejada (`pantheon_step_ledger` → `spawn_ephemeral`)

```json
{
  "action": "spawn_ephemeral",
  "stepKey": "solar-qa-docs",
  "role": "qa-docs",
  "baseAgent": "brontes",
  "workstream": "QA Playwright e documentação",
  "ownedFiles": ["sistema-solar-3d/scripts/**", "sistema-solar-3d/README.md"],
  "forbiddenFiles": [
    "sistema-solar-3d/index.html",
    "sistema-solar-3d/package.json",
    "sistema-solar-3d/package-lock.json",
    "sistema-solar-3d/CONTRACT.md",
    "sistema-solar-3d/src/**"
  ],
  "maxTurns": 14,
  "wallClockMs": 900000,
  "autoVerify": false,
  "threadId": "solar-system-3d",
  "goal": "Sistema Solar 3D",
  "replyToSeq": 124
}
```

> Resultado real: `delegation_denied` (`caller=build`, `target=brontes`). Briefing usado como
> especificação por Zeus no worktree `solar-qa-docs` (branch `pantheon/eph/solar-qa-docs`).

## Briefing detalhado

Você é o worker `qa-docs` da fatia T05 do projeto Sistema Solar 3D (Órbita).

**Raiz do worktree:** `D:\teste\.pantheon-worktrees\solar-qa-docs`
**App:** `...\sistema-solar-3d`

**Objetivo**
Criar o QA automatizado em `scripts/qa-smoke.mjs` e o `README.md` em português, seguindo
`sistema-solar-3d/CONTRACT.md` (seções 5, 6, 8, 9 e 10), `index.html`, `package.json` e
`src/data/solar-system.js`.

**Escopo / arquivos que pode editar**
- Somente `...\sistema-solar-3d\scripts\**` e `...\sistema-solar-3d\README.md`.
- Não editar código do app, `package.json`, `index.html`, `CONTRACT.md` nem qualquer outro
  arquivo. Não tocar em `D:\teste` nem em outros worktrees. Não rodar git commit/checkout/reset.

**Entregável 1 — `scripts/qa-smoke.mjs` (`npm run qa` já aponta para ele no `package.json`)**
- Executa `npm run build` (spawnSync/execFileSync; no Windows use `npm.cmd`, em outros SO `npm`)
  e falha com saída clara se o build falhar.
- Sobe `vite preview` em porta livre (`--strictPort`) usando o Vite local
  (`node_modules/vite/bin/vite.js` via `process.execPath`), espera HTTP 200 e encerra o servidor
  no `finally` (matar o processo filho de forma confiável no Windows também).
- Usa `playwright-core` (`chromium`) com Chrome instalado: tenta `channel: 'chrome'`; se falhar,
  fallback para `process.env.CHROME_PATH` e caminhos conhecidos
  (`C:\Program Files\Google\Chrome\Application\chrome.exe`, Edge etc.). Para WebGL headless, usar
  args como `--enable-webgl`, `--ignore-gpu-blocklist`, `--use-angle=swiftshader`,
  `--enable-unsafe-swiftshader` (ou equivalentes que funcionem). Permitir override opcional por
  env `QA_CHANNEL`/`CHROME_PATH`.
- Coleta erros de console (`msg.type() === 'error'`), `pageerror`, `requestfailed` e respostas
  HTTP ≥ 400; qualquer um reprova. Não ser excessivamente frágil a avisos inofensivos (ex.:
  warnings de WebGL/SwiftShader que não sejam `console.error`), mas capturar erros reais.
- **Desktop 1440×900** e **mobile 390×844** (contexto mobile com viewport, isMobile, hasTouch),
  validando em cada um:
  - `document.title` contém "Sistema Solar"; `html[lang="pt-BR"]`.
  - `#loader` fica oculto (`hidden` ou não visível) em até ~10 s.
  - Canvas em `#scene-container` existe com width/height > 0; `#webgl-fallback` não visível
    (ambiente com WebGL).
  - Conteúdo: `#hero-title` visível; 8 `.planet-card` em `#planet-grid`; 8 `.bar-row` em
    `#size-chart`; 8 em `#distance-chart`; ≥ 6 `.fact-card` em `#facts-grid`; 10 botões
    `.dock-btn` (visão geral + 9 astros).
  - Interações: clicar `[data-body="terra"]` → `#info-panel` visível e `#info-name` = "Terra";
    `#info-next` muda o nome; `#toggle-play` alterna `aria-pressed`; `#toggle-orbits` alterna
    `aria-pressed`; `#toggle-labels` alterna `aria-pressed`; `#reset-view` volta à visão geral
    (`#info-panel` oculto e `[data-body="visao-geral"]` com `aria-pressed="true"`); `#tour-cta`
    (ou `#start-tour-header`) inicia o tour (`#tour-bar` visível, `#tour-step` "1 / 9",
    `#tour-title` "Sol"), `#tour-next` avança para "Mercúrio", `#tour-exit` encerra e oculta a
    barra; filtro `[data-filter="rocky"]` deixa 4 cards visíveis e `[data-filter="all"]` volta a
    8; `#speed-range` (preencher como 2.5 / evento input) altera `#speed-output` para "2,5×"; no
    mobile, `#menu-toggle` abre o menu (`aria-expanded="true"` e `#site-nav` visível) e
    Escape/clique em link fecha.
  - Sem overflow horizontal: `document.documentElement.scrollWidth <= window.innerWidth + 1`
    (avaliar no topo e após interações; se necessário, também `body.scrollWidth`).
  - Screenshots em `qa-artifacts/` (criar diretório): `desktop-hero.png`, `desktop-full.png`,
    `mobile-hero.png`, `mobile-full.png` após loader oculto + ~1,5 s de espera para a cena
    renderizar. Para `*-full.png`, usar `fullPage: true`.
- Saída clara: `[QA] PASS ...` por verificação, resumo final `[QA] APROVADO` / `[QA] REPROVADO`,
  exit code 0/1, timeouts generosos (total ~120 s) e cleanup garantido em `finally`. Sem
  dependências além de `playwright-core` e módulos nativos do Node.
- O script será executado por Zeus APÓS a integração das fatias; no worktree os stubs de UI/cena
  ainda existem, então o QA completo NÃO deve passar agora. Validar sintaxe e build e revisar o
  script com cuidado. Não deixar `qa-artifacts/` no worktree.

**Entregável 2 — `README.md` (português do Brasil, bem escrito e completo)**
- Título e proposta do projeto; destaques (cena 3D, tour, catálogo, comparativo, curiosidades,
  acessibilidade, responsividade).
- Stack (Vite 8, Three.js 0.188, JavaScript ESM, CSS moderno, Fontsource, Playwright-core).
- Como rodar: `npm install`, `npm run dev`, `npm run build`, `npm run preview`, `npm run qa`;
  requisitos (Node 20.19+/22.12+ ou superior; Chrome instalado para QA).
- Estrutura de pastas (`src/scene`, `src/styles`, `src/data`, `src/ui`, `scripts`, `qa-artifacts`).
- Controles da cena e da viagem guiada; filtros e gráficos; atalhos/teclado (Escape, Tab, botões
  nativos).
- Acessibilidade e performance (foco visível, ARIA, `prefers-reduced-motion`, pixelRatio
  limitado, texturas procedurais).
- Notas: escalas artísticas comprimidas, dados aproximados baseados em fontes públicas (NASA),
  sem backend.
- Créditos (Three.js, Vite, Fontsource, Playwright, dados públicos).

**Verificação obrigatória (no worktree)**
1. `npm install --no-audit --no-fund` em `...\sistema-solar-3d` (se necessário).
2. `node --check scripts/qa-smoke.mjs` — deve passar.
3. `npm run build` — deve passar.
4. (Opcional, fora do repo) validar o fallback de launch do Chrome com uma página HTML mínima;
   não executar `npm run qa` completo esperando sucesso, pois o app no worktree tem stubs.

**Critério de pronto**
- Apenas `sistema-solar-3d/scripts/**` e `sistema-solar-3d/README.md` alterados; sintaxe e build
  passam; script cobre a seção 8 do contrato; README completo. Entregar arquivos completos.

**Relatório final (formato obrigatório)**
```text
Result: done | partial | blocked
Changed: <arquivos e o que mudou, uma linha cada>
Checked: <cada verificação com comando e resultado>
Not checked: <o que não conseguiu provar>, ou "nothing"
decisions_needed: <pergunta, opções e sua escolha>, ou "none"
```

## O que foi realmente executado

- Worktree/branch: `solar-qa-docs` → `pantheon/eph/solar-qa-docs`.
- Commit: `90d199a` (`README.md` + `scripts/qa-smoke.mjs`).
- Evolução posterior do QA:
  - `f95497a` (polish): build sem depreciação `DEP0190` no Windows, espera maior para o voo de
    câmera, checagem do rótulo ativo acima do painel no mobile, teste extra de
    `prefers-reduced-motion`, timeout de screenshots e `chunkSizeWarningLimit`.
  - `e5d538d`: rolagem instantânea para evitar cliques no meio do scroll suave, `scrollToTop`,
    timeout de 60–90 s nos screenshots e verificação de que o rótulo ativo está realmente
    pintado (`visibility`/`opacity`).
  - `2df4040` (QA framing): `scrollToTop` após abrir o painel no mobile para o screenshot
    `mobile-planet.png` não sair deslocado pelo auto-scroll do Playwright.
- Resultado final: **70/70 verificações**, exit 0, em desktop, mobile e reduced-motion.
