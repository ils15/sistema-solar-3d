# 05 — Briefing do worker `ui-orchestration` (T04)

## Chamada planejada (`pantheon_step_ledger` → `spawn_ephemeral`)

```json
{
  "action": "spawn_ephemeral",
  "stepKey": "solar-ui-orchestration",
  "role": "ui-orchestration",
  "baseAgent": "brontes",
  "workstream": "UI, estados, tour e renderização dinâmica",
  "ownedFiles": ["sistema-solar-3d/src/main.js", "sistema-solar-3d/src/ui/**"],
  "forbiddenFiles": [
    "sistema-solar-3d/index.html",
    "sistema-solar-3d/package.json",
    "sistema-solar-3d/package-lock.json",
    "sistema-solar-3d/CONTRACT.md",
    "sistema-solar-3d/src/data/**",
    "sistema-solar-3d/src/scene/**",
    "sistema-solar-3d/src/styles/**",
    "sistema-solar-3d/scripts/**",
    "sistema-solar-3d/README.md"
  ],
  "maxTurns": 18,
  "wallClockMs": 900000,
  "autoVerify": false,
  "threadId": "solar-system-3d",
  "goal": "Sistema Solar 3D",
  "replyToSeq": 124
}
```

> Resultado real: `delegation_denied` (`caller=build`, `target=brontes`). Briefing usado como
> especificação por Zeus no worktree `solar-ui-orchestration` (branch
> `pantheon/eph/solar-ui-orchestration`).

## Briefing detalhado

Você é o worker `ui-orchestration` da fatia T04 do projeto Sistema Solar 3D (Órbita).

**Raiz do worktree:** `D:\teste\.pantheon-worktrees\solar-ui-orchestration`
**App:** `...\sistema-solar-3d`

**Objetivo**
Implementar a orquestração completa da UI em `src/main.js` (e, se quiser organizar, módulos em
`src/ui/**`) substituindo o stub, seguindo `sistema-solar-3d/CONTRACT.md` (seções 3, 5, 6, 9 e
10), `index.html` e `src/data/solar-system.js`.

**Escopo / arquivos que pode editar**
- Somente `...\sistema-solar-3d\src\main.js` e `...\sistema-solar-3d\src\ui\**`.
- Não editar `index.html`, CSS, cena, dados, `package.json`, scripts, README ou `CONTRACT.md`.
  Não tocar em `D:\teste` nem em outros worktrees. Não rodar git commit/checkout/reset.

**Entregável (resumo do CONTRACT.md)**
- Imports no topo de `src/main.js`: `@fontsource-variable/space-grotesk`,
  `@fontsource-variable/inter`, `./styles/main.css`, dados de `./data/solar-system.js` e
  `createSolarSystem` de `./scene/solar-system.js`.
- Criar a cena via `createSolarSystem({ container, labelsContainer, bodies: BODIES, reducedMotion,
  startPaused, onSelect, onProgress, onReady, onError })` em try/catch; loader/fallback WebGL
  robustos (incluindo timer de segurança ~8 s); se `prefers-reduced-motion`, iniciar pausado e
  atualizar `#toggle-play`.
- Renderizar com os templates EXATOS do contrato: cards de planeta (`#planet-grid`), linhas dos
  gráficos (`#size-chart`, `#distance-chart` com `--bar-color`, `--bar-value`, formatação pt-BR),
  curiosidades (`#facts-grid`, primeira com `fact-card--featured`), estatísticas do painel
  (`.info-stat`) e dots do tour (`#tour-progress`).
- Máquina de estados completa: visão geral, `enterExplore()` (`#explore-cta`), `openBody(id)`,
  `startTour()`, `goTourStep(index)`, `showOverview()`, tour (9 passos, Sol→Netuno; `#tour-prev`
  desabilitado no primeiro; `#tour-next` vira "Finalizar" e volta à visão geral no último;
  `#tour-exit`/`#info-close`/`#reset-view` voltam à visão geral), info prev/next (tour vs. ciclo
  em BODIES), dock (`.dock-btn[data-body]`, incluindo `visao-geral`), clique na cena
  (`onSelect`), botões `[data-explore]` com scroll para `#inicio`.
- Atualizar corretamente classes do hero (`.is-focused`, `.is-exploring`, `.is-touring`,
  `.has-selection`), variáveis `--body-color`/`--body-accent`, `aria-pressed`, `aria-selected`,
  `hidden`, `disabled`, `aria-label`/`title`.
- Controles: `#toggle-play`, `#speed-range` + `#speed-output` (formato `1,0×`),
  `#toggle-orbits`, `#toggle-labels`; se a cena não estiver pronta, ignorar chamadas sem erro.
- Filtros `#planet-filters` (`.filter-btn[data-filter]`; mostrar/ocultar cards com `hidden`).
- Menu mobile (`#menu-toggle`, `#site-header.is-open`, `aria-expanded`, fecha ao clicar em link,
  fora ou Escape; fecha em resize >900 px), header `.is-scrolled` em scroll >24 px, `Escape`
  global, `#year`, rolagem suave respeitando reduced motion.
- Sem erros no console em condições normais ou com WebGL indisponível; código organizado,
  legível, sem TODOs. O stub de cena em `src/scene/solar-system.js` já tem a API correta e chama
  `onError`; seu código deve funcionar com a cena real depois da integração.

**Verificação obrigatória (no worktree)**
1. `npm install --no-audit --no-fund` em `...\sistema-solar-3d` (se necessário).
2. `npm run build` — deve passar.
3. Se possível, verificação headless rápida (ex.: `vite preview` + script temporário fora do repo
   com `playwright-core`/Chrome em `C:\Program Files\Google\Chrome\Application\chrome.exe`) para
   confirmar que o DOM é preenchido (8 cards, gráficos, 7 fatos), que os handlers de
   overview/dock/tour/filtros funcionam mesmo com o fallback do stub e que não há erros de JS.
   Não deixar arquivos temporários no worktree.

**Critério de pronto**
- Apenas `src/main.js` e `src/ui/**` alterados; build passa; todos os fluxos do contrato
  implementados sem erros. Entregar código completo e funcional.

**Relatório final (formato obrigatório)**
```text
Result: done | partial | blocked
Changed: <arquivos e o que mudou, uma linha cada>
Checked: <cada verificação com comando e resultado>
Not checked: <o que não conseguiu provar>, ou "nothing"
decisions_needed: <pergunta, opções e sua escolha>, ou "none"
```

## O que foi realmente executado

- Worktree/branch: `solar-ui-orchestration` → `pantheon/eph/solar-ui-orchestration`.
- Commits: `dc47ddc` (`src/main.js` + `src/ui/render.js`), `e89345e` (correções da revisão:
  clique na cena durante o tour mantém o tour ativo e move o índice; `[data-explore]` do
  spotlight sempre rola até o hero; `handleSceneReady` reaplica `focusBody` se já havia seleção;
  fallback do loader esconde imediatamente em erro).
- Revisões: `@themis` #128 (BLOCK com os dois achados acima), #132 (APPROVE).
- QA final: 70/70 cobrindo painel, prev/next, play/pause, órbitas, rótulos, velocidade, reset,
  tour (início/avanço/saída), filtros, CTA de card, menu mobile e ausência de erros.
