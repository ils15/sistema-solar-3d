# 04 — Briefing do worker `visual-css` (T03)

## Chamada planejada (`pantheon_step_ledger` → `spawn_ephemeral`)

```json
{
  "action": "spawn_ephemeral",
  "stepKey": "solar-visual-css",
  "role": "visual-css",
  "baseAgent": "aphrodite",
  "workstream": "Design system CSS, responsivo e acessível",
  "ownedFiles": ["sistema-solar-3d/src/styles/**"],
  "forbiddenFiles": [
    "sistema-solar-3d/index.html",
    "sistema-solar-3d/package.json",
    "sistema-solar-3d/package-lock.json",
    "sistema-solar-3d/CONTRACT.md",
    "sistema-solar-3d/src/data/**",
    "sistema-solar-3d/src/scene/**",
    "sistema-solar-3d/src/main.js",
    "sistema-solar-3d/src/ui/**",
    "sistema-solar-3d/scripts/**",
    "sistema-solar-3d/README.md"
  ],
  "maxTurns": 16,
  "wallClockMs": 900000,
  "autoVerify": false,
  "threadId": "solar-system-3d",
  "goal": "Sistema Solar 3D",
  "replyToSeq": 124
}
```

> Resultado real: `delegation_denied` (`caller=build`, `target=aphrodite`). Briefing usado como
> especificação por Zeus no worktree `solar-visual-css` (branch `pantheon/eph/solar-visual-css`).

## Briefing detalhado

Você é o worker `visual-css` da fatia T03 do projeto Sistema Solar 3D (Órbita).

**Raiz do worktree:** `D:\teste\.pantheon-worktrees\solar-visual-css`
**App:** `...\sistema-solar-3d`

**Objetivo**
Implementar todo o CSS do site em `src/styles/**`, criando um visual moderno, premium e coerente
para o tema "observatório cósmico": fundo azul-noite profundo, glassmorphism, gradientes sutis,
tipografia forte (Space Grotesk + Inter já importadas em `main.js`), acentos violeta/ciano/dourado,
generoso espaçamento e microinterações elegantes. Ler `sistema-solar-3d/CONTRACT.md` inteiro
(especialmente seções 5, 6, 7, 9 e 10), `index.html` inteiro e `src/data/solar-system.js`.
Estilizar TODOS os IDs, classes, estados e templates de markup gerado descritos no contrato.

**Escopo / arquivos que pode editar**
- Somente `...\sistema-solar-3d\src\styles\**`.
- Pode editar `tokens.css` e `main.css` (manter `@import './tokens.css';` e adicionar novos
  arquivos CSS importados por `main.css`, ex.: `base.css`, `layout.css`, `components.css`,
  `sections.css`, `animations.css`, `responsive.css`). Não importar fontes no CSS (já são
  importadas em `src/main.js`).
- Não editar `index.html`, JS, dados, `package.json`, `CONTRACT.md` nem qualquer outro arquivo.
  Não tocar em `D:\teste` nem em outros worktrees. Não rodar git commit/checkout/reset.

**Requisitos essenciais (detalhes completos no CONTRACT.md, seção 7)**
- `[hidden] { display: none !important; }`; `.skip-link` acessível; `:focus-visible` evidente em
  todos os controles; `::selection`; `scroll-behavior: smooth` com `scroll-margin-top` nas seções;
  `html, body` sem overflow horizontal; tipografia e cores via tokens; fallback para
  `backdrop-filter`.
- Loader overlay fixo (z-index máximo) com animação de órbitas/Sol, barra de progresso e estado
  `.is-hidden` com fade; não bloquear cliques depois.
- Header fixo glass/blur: brand com mark CSS, nav de links, CTA, botão hambúrguer (visível no
  mobile), `.site-header.is-open .site-nav` como dropdown mobile, `.site-header.is-scrolled`
  mais opaco/sombra.
- Hero `#inicio` full-viewport (`100svh`), cena full-bleed, camada de gradiente para legibilidade,
  conteúdo editorial à esquerda com título grande em gradiente, CTAs e estatísticas;
  `.hero.is-focused .hero__content` oculto com transição; `.hero.is-exploring` mostra
  `.scene-hint`; estados `.is-touring` e `.has-selection`; `.scroll-cue`.
- Overlay da cena: `.scene-overlay` com `pointer-events: none` e filhos interativos;
  `.scene-label` (pill glass; NÃO definir `transform` na base pois a cena usa `style.transform`
  inline; apenas cores/opacidade/transições; `.is-hidden` invisível; `.is-active` destacado);
  `.scene-controls` (barra glass; desktop no topo direito abaixo do header, sem cobrir o
  conteúdo; mobile compacta/rolável); `.icon-btn`, `.chip-btn`, `.speed-control`; ícones
  pause/play alternam via `#toggle-play[aria-pressed]`; `.webgl-fallback`.
- Dock `.planet-dock` central na base do hero, glass pill, scroll horizontal com scrollbar oculta,
  `.dock-btn` com dot colorido (`var(--dot)`), `[aria-pressed="true"]` destacado; alvos de toque
  confortáveis.
- Painel `.info-panel` glass forte à direita no desktop (largura ~380 px, topo abaixo dos
  controles, max-height com scroll interno), destaque com `--body-color`/`--body-accent`, close,
  kind, name, tagline, description, stats em grid (`.info-stat`), fact box, nav; no mobile vira
  bottom sheet acima do dock com scroll.
- Tour `.tour-bar` glass central acima do dock, meta/passo/título, progresso com `.tour-dot`
  (`.is-active`, `.is-done`), ações e botão desabilitado.
- Catálogo: filtros `.filter-btn` (ativo), grid 4→2→1 colunas, `.planet-card` com visual de
  planeta em CSS puro (`.planet-card__orb` + `.planet-card__halo` usando
  `--planet-color`/`--planet-accent`; anéis opcionais para Saturno/Urano via `[data-planet]`),
  hover, tipografia, `dl.planet-card__meta`, CTA; `.sun-spotlight` em destaque dourado com glow.
- Comparativo: `.compare-grid` 2→1, `.compare-card`, `.bar-chart` com `.bar-row` (label, track,
  fill com `width: var(--bar-value)`, value tabular), `.compare-note` em 3 colunas.
- Curiosidades em bento: `.facts-grid` 12 colunas; `.fact-card` 3 colunas; `.fact-card--featured`
  8 colunas × 2 linhas; 2º e 3º cards com 4 colunas ao lado do destaque; tablet 6 colunas; mobile
  1 coluna. `.fact-card` com `--fact-accent`, stat grande em gradiente.
- Rodapé completo; breakpoints ~1100, ~900, ~680, ~460 px. Validar mentalmente 1440×900 e
  390×844: hero com conteúdo e dock sem sobreposição destrutiva, painel/tour/controles
  posicionados, nenhum overflow horizontal, textos não cortados, boa hierarquia.
- `@media (prefers-reduced-motion: reduce)`: desligar animações/transições longas e rolagem
  suave; nada pode ficar invisível. Animações de entrada podem usar `body.is-ready` ou keyframes
  simples, sem esconder conteúdo permanentemente se o JS falhar.

**Verificação obrigatória (no worktree)**
1. `npm install --no-audit --no-fund` em `...\sistema-solar-3d` (se necessário).
2. `npm run build` — deve passar.
3. Revisar seu CSS cobrindo cada classe/ID do contrato (checagem própria com grep pelos seletores
   principais).

**Critério de pronto**
- Apenas `sistema-solar-3d/src/styles/**` alterado; build passa; todos os componentes/estados/
  templates estilizados; responsivo e acessível. Entregar CSS completo (sem TODOs).

**Relatório final (formato obrigatório)**
```text
Result: done | partial | blocked
Changed: <arquivos e o que mudou, uma linha cada>
Checked: <cada verificação com comando e resultado>
Not checked: <o que não conseguiu provar>, ou "nothing"
decisions_needed: <pergunta, opções e sua escolha>, ou "none"
```

## O que foi realmente executado

- Worktree/branch: `solar-visual-css` → `pantheon/eph/solar-visual-css`.
- Commits: `186b64d` (7 arquivos CSS, 3.199 linhas), `a2d42d0` (estilos de botões desabilitados
  apontados pela revisão).
- Revisões: `@themis` #129 (APPROVE_WITH_NOTES), #131 (APPROVE).
- Ajustes posteriores de polish (`f9dfdb7`): rótulos ocultos enquanto o hero editorial está
  visível, shade mobile mais forte/claro ao focar, bottom sheet e tour mais baixos, menu mobile
  opaco, `html { overflow-x: clip }`, alvos de toque maiores.
- QA final: 70/70, sem overflow horizontal em desktop/mobile, `prefers-reduced-motion` coberto.
