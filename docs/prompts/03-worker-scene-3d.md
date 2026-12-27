# 03 — Briefing do worker `scene-3d` (T02)

## Chamada planejada (`pantheon_step_ledger` → `spawn_ephemeral`)

```json
{
  "action": "spawn_ephemeral",
  "stepKey": "solar-scene-3d",
  "role": "scene-3d",
  "baseAgent": "aphrodite",
  "workstream": "Cena 3D e texturas procedurais",
  "ownedFiles": ["sistema-solar-3d/src/scene/**"],
  "forbiddenFiles": [
    "sistema-solar-3d/index.html",
    "sistema-solar-3d/package.json",
    "sistema-solar-3d/package-lock.json",
    "sistema-solar-3d/CONTRACT.md",
    "sistema-solar-3d/src/data/**",
    "sistema-solar-3d/src/styles/**",
    "sistema-solar-3d/src/main.js",
    "sistema-solar-3d/src/ui/**",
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

> Resultado da chamada real: `{"ok":false,"error":"delegation_denied","caller":"build","target":"aphrodite"}`.
> O briefing abaixo foi então usado como especificação de execução por Zeus no worktree
> `D:\teste\.pantheon-worktrees\solar-scene-3d` (branch `pantheon/eph/solar-scene-3d`).

## Briefing detalhado

Você é o worker `scene-3d` da fatia T02 do projeto Sistema Solar 3D (Órbita).

**Raiz do worktree:** `D:\teste\.pantheon-worktrees\solar-scene-3d`
**App:** `...\sistema-solar-3d`

**Objetivo**
Implementar a cena 3D animada completa do Sistema Solar em `src/scene/textures.js` e
`src/scene/solar-system.js` (podendo criar outros módulos dentro de `src/scene/`), substituindo
o stub, conforme o contrato detalhado em `sistema-solar-3d/CONTRACT.md` (seções 3, 4, 9 e 10) e
os dados em `src/data/solar-system.js`.

**Escopo / arquivos que pode editar**
- Somente `...\sistema-solar-3d\src\scene\**`.
- Não editar `index.html`, CSS, `main.js`, dados, `package.json`, `CONTRACT.md` nem qualquer
  outro arquivo. Não tocar em `D:\teste` (workspace principal) nem em outros worktrees.
- Não rodar `git commit/checkout/reset`; deixar as mudanças no working tree do worktree.
- Não adicionar dependências novas; usar apenas `three` e APIs do navegador.

**Entregável técnico (resumo do CONTRACT.md)**
- `export function createSolarSystem({ container, labelsContainer, bodies, reducedMotion,
  startPaused, onSelect, onProgress, onReady, onError } = {})` retornando o controller com
  `focusBody`, `setPaused`, `setSpeed`, `setOrbitsVisible`, `setLabelsVisible`, `resetView`,
  `resize`, `dispose`, `getSelection`.
- Nunca deixar exceção escapar: capturar falha de WebGL/renderer, chamar `onError(error)` e
  retornar controller no-op seguro; tratar `webglcontextlost`.
- Cena visual rica e polida: Sol com shader/material emissivo animado + glow aditivo + luz no
  centro; 8 planetas com texturas procedurais distintas e reconhecíveis (Mercúrio craterado,
  Vênus com nuvens douradas, Terra com oceanos/continentes/nuvens/gelo, Marte vermelho com
  calotas, Júpiter com faixas e Grande Mancha Vermelha, Saturno dourado, Urano ciano, Netuno
  azul-profundo) geradas em canvas (preferencialmente com ruído/fbm ou técnicas caprichadas);
  órbitas finas translúcidas; cinturão de asteroides entre Marte e Júpiter (`InstancedMesh`);
  anéis de Saturno e Urano com textura procedural em anel; luas conforme dados; campo estelar
  com 2.000+ pontos e camada suave de nebulosa/poeira; rótulos HTML `.scene-label[data-body]`
  projetados a cada frame com classes `is-active`/`is-hidden` e clique chamando `onSelect`.
- Câmera: `PerspectiveCamera` + `OrbitControls` (`three/addons/controls/OrbitControls.js`) com
  damping, rotação e zoom, sem pan. Visão geral enquadra todo o sistema em desktop e mobile
  (ajustar por aspect; não cortar Netuno). `focusBody(id)` voa suavemente até o astro e o
  acompanha enquanto orbita, mostrando o lado iluminado pelo Sol; `focusBody(null)`/`resetView()`
  volta à visão geral. `getSelection()` reflete o foco atual.
- Raycast com distinção clique vs arraste (≤6 px), sem bloquear cliques dos controles/overlay.
- Animação: órbitas, rotações (respeitando sinal de `rotationSpeed`), luas, cinturão e rotação
  do Sol avançam com tempo simulado × speed; `setPaused(true)` congela a simulação; câmera e
  controles continuam funcionando. `startPaused` define o estado inicial. Chamar
  `onProgress(0..1)` durante a construção e `onReady()` após o primeiro frame renderizado
  (mesmo se `startPaused`).
- Performance: antialias, `pixelRatio` limitado a 2, sem post-processing pesado obrigatório,
  sem erros/warnings no console, `dispose()` completo, `ResizeObserver` + resize. Em mobile
  retrato, a visão geral pode ficar mais alta/distante para caber o sistema.
- Sem assets externos, sem rede em runtime, sem imports de CDN.

**Verificação obrigatória (no worktree)**
1. `npm install --no-audit --no-fund` em `...\sistema-solar-3d` (se `node_modules` não existir).
2. `npm run build` no mesmo diretório — deve passar.
3. Se possível, verificação rápida em navegador headless (ex.: `vite preview` + script
   temporário fora do repo com `playwright-core`/Chrome em
   `C:\Program Files\Google\Chrome\Application\chrome.exe`, args `--enable-webgl
   --ignore-gpu-blocklist --use-angle=swiftshader --enable-unsafe-swiftshader`) para confirmar
   que a cena inicializa sem erros de console e que `onReady` é chamado. Não deixar arquivos
   temporários no worktree.

**Critério de pronto**
- Apenas `sistema-solar-3d/src/scene/**` alterado; build passa; API completa; cena e interações
  conforme o contrato. Trabalhar com eficiência e entregar código completo e funcional (sem TODOs).

**Relatório final (formato obrigatório)**
```text
Result: done | partial | blocked
Changed: <arquivos e o que mudou, uma linha cada>
Checked: <cada verificação com comando e resultado>
Not checked: <o que não conseguiu provar>, ou "nothing"
decisions_needed: <pergunta, opções e sua escolha>, ou "none"
```

## O que foi realmente executado

- Worktree/branch: `solar-scene-3d` → `pantheon/eph/solar-scene-3d`.
- Commits: `f2d43aa` (implementação), `4c871e8` (céu ancorado na câmera com depth test),
  `dfa8acd` (enquadramento da visão geral e offset orbital no foco).
- Verificações: build no worktree; harness Playwright próprio em 1440×900, 1920×1080 e 390×844
  (9 rótulos dentro do quadro após ~14 s simulados; foco em Terra/Mercúrio mantendo o lado
  iluminado após mais de uma órbita; `onReady=1`, sem erros); QA integrado 70/70.
- Revisões: `@themis` #126 (APPROVE_WITH_NOTES), #130 (BLOCK: Netuno cortado e lado noturno),
  #133 (APPROVE após correções).
- Evolução posterior: mapas reais em `dda8d62` (ver `08-texturas-realistas.md`).
