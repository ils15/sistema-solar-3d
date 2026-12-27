# Deepwork: Sistema Solar 3D — site interativo moderno

> **ID do Plano:** `sistema-solar-3d`  
> **Criado em:** 2026-12-27T09:39:57.108Z · **Atualizado em:** 2026-12-27T10:56:57.182Z

## 1. Intenção & Objetivos
Criar em D:\teste\sistema-solar-3d um site completo, moderno e responsivo em português sobre o Sistema Solar: cena 3D animada em Three.js (Sol, 8 planetas, órbitas, cinturão de asteroides, anéis, luas e estrelas), controles de câmera e simulação, painel de informações, viagem guiada, catálogo filtrável, comparativo de tamanhos e distâncias, curiosidades, acessibilidade e QA automatizado com Playwright. O trabalho será dividido em fatias disjuntas (scaffold/dados, cena 3D, CSS, UI, QA/docs), executadas por workers efêmeros em worktrees isolados, revisadas por @themis e integradas via merge_ephemeral. Fora de escopo: backend, autenticação, deploy público, push remoto e precisão científica de escalas (a visualização usa escalas artísticas comprimidas).

## 2. Critérios de Conclusão (Done When)
- [x] **G1** A pasta sistema-solar-3d contém um projeto Vite/Three.js instalável e `npm run build` conclui sem erros. *(coberto por T01, T07)*
- [x] **G2** A cena 3D renderiza e anima Sol, 8 planetas, órbitas, cinturão de asteroides, anéis de Saturno, luas e campo estelar, com foco por astro e controles de pausa, velocidade, órbitas, rótulos e reset. *(coberto por T02, T07)*
- [x] **G3** O site oferece conteúdo completo em português: hero, painel de informações dos 9 astros, viagem guiada, catálogo filtrável, comparativo de tamanho/distância, curiosidades, navegação e rodapé. *(coberto por T01, T04, T07)*
- [x] **G4** O layout é moderno, responsivo (desktop 1440×900 e mobile 390×844, sem overflow horizontal) e acessível (foco visível, ARIA, teclado e prefers-reduced-motion). *(coberto por T03, T07)*
- [x] **G5** O QA automatizado (`npm run qa`) passa em desktop e mobile sem erros de console, e cada branch de worker recebe veredito independente APPROVE antes do merge. *(coberto por T05, T06, T07)*

## 4. Grafo de Dependências (DAG)
```mermaid
flowchart LR
  T01["T01 Scaffold, contrato de interfaces e dados do Sistema Solar"]
  T02["T02 Cena 3D animada e texturas procedurais (worker: cena-3d)"]
  T03["T03 Sistema visual moderno, responsivo e acessível (worker: css)"]
  T04["T04 Orquestração da UI e interações (worker: ui)"]
  T05["T05 QA automatizado e documentação (worker: qa-docs)"]
  T06["T06 Revisão independente e merges dos workers"]
  T07["T07 QA final, polish visual e aceite"]
  T01 --> T02
  T01 --> T03
  T01 --> T04
  T01 --> T05
  T02 --> T06
  T03 --> T06
  T04 --> T06
  T05 --> T06
  T06 --> T07
  classDef done fill:#22c55e,stroke:#15803d,color:#ffffff;
  classDef in_progress fill:#3b82f6,stroke:#1d4ed8,color:#ffffff;
  classDef blocked fill:#eab308,stroke:#a16207,color:#000000;
  classDef failed fill:#ef4444,stroke:#b91c1c,color:#ffffff;
  classDef ready fill:#64748b,stroke:#334155,color:#ffffff;
  class T01,T02,T03,T04,T05,T06,T07 done;
```

## 5. Tarefas & Critérios de Aceite
### ✅ [T01] Scaffold, contrato de interfaces e dados do Sistema Solar
- **Fase:** 1 | **Agente Responsável:** @zeus | **Estado:** `done`
- **Cobre:** G1, G3
- **Descrição:** Zeus cria diretamente a base compartilhada em sistema-solar-3d: package.json + lockfile, vite.config.js, .gitignore, index.html com contrato de DOM/IDs, CONTRACT.md, favicon, dados completos em src/data/solar-system.js, tokens.css, main.css e stubs de src/main.js e src/scene/solar-system.js. Instala dependências e valida o build base antes dos workers.
- **Critérios de Aceite (Fail-First):**
  - [x] `file`: Existem em sistema-solar-3d: package.json, package-lock.json, vite.config.js, index.html, CONTRACT.md, src/data/solar-system.js, src/styles/tokens.css, src/main.js e src/scene/solar-system.js *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T09:44:20.583Z):* `Arquivos presentes em D:\teste\sistema-solar-3d: package.json, package-lock.json, vite.config.js, .gitignore, index.html, CONTRACT.md, public/favicon.svg, src/data/solar-system.js, src/styles/tokens.css, src/styles/main.css, src/main.js, src/scene/solar-system.js.`
  - [x] `command`: cd sistema-solar-3d && npm run build *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T09:44:20.591Z):* `cd sistema-solar-3d && npm run build → exit 0` · `npm run build (vite v8.4.6) concluiu em 175ms; dist gerado com index.html, CSS e JS; baseline com stubs compila.`
  - [x] `manual`: src/data/solar-system.js exporta SUN, PLANETS (8), BODIES (9), FACTS (>=6), TOUR_IDS, getBody e dados de cena/estatísticas para todos os astros *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T09:44:20.597Z):* `node import de src/data/solar-system.js: bodies=9, planets=8, facts=7, tour='sol,mercurio,venus,terra,marte,jupiter,saturno,urano,netuno'; SUN/PLANETS/BODIES/FACTS/TOUR_IDS/getBody/STAT_LABELS/HERO_STATS/CATEGORIES exportados.`
- **Resultado:** Scaffold Vite 8 + Three.js 0.188 + Fontsource + Playwright-core, index.html com contrato de DOM, CONTRACT.md detalhado, dados dos 9 astros/7 curiosidades, tokens CSS e stubs; npm run build baseline OK.

### ✅ [T02] Cena 3D animada e texturas procedurais (worker: cena-3d)
- **Fase:** 2 | **Agente Responsável:** @aphrodite | **Estado:** `done`
- **Depende de:** `T01`
- **Cobre:** G2
- **Execução Paralela:** Isolado em worktree (`parallel_safe: true`)
- **Descrição:** spawn_ephemeral baseAgent=aphrodite role=scene-3d, ownedFiles=sistema-solar-3d/src/scene/**. Implementar src/scene/textures.js e src/scene/solar-system.js seguindo a API e os dados do CONTRACT.md: Sol com brilho, 8 planetas com texturas procedurais, órbitas, cinturão de asteroides, anéis, luas, estrelas, rótulos HTML, raycast, foco suave de câmera com acompanhamento, pausa, velocidade, órbitas, rótulos, reset e fallback de erro. Sem assets externos/CDN e sem editar arquivos fora de src/scene/**.
- **Critérios de Aceite (Fail-First):**
  - [x] `command`: cd sistema-solar-3d && npm run build *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.107Z):* `cd sistema-solar-3d && npm run build → exit 0` · `Branch pantheon/eph/solar-scene-3d@dfa8acd (aprovado por @themis, board #133). Build no worktree e build integrado passam (Vite 8.4.6, 14 módulos). QA final: 70/70 PASS.`
  - [x] `file`: Somente arquivos em sistema-solar-3d/src/scene/** foram alterados no branch do worker *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.114Z):* `git diff --stat HEAD..dfa8acd: somente sistema-solar-3d/src/scene/solar-system.js (+1272/-7) e sistema-solar-3d/src/scene/textures.js (+659). Nenhum arquivo fora de src/scene/**.`
  - [x] `manual`: A API createSolarSystem do CONTRACT.md está completa e a cena inclui Sol, 8 planetas, órbitas, cinturão de asteroides, anéis de Saturno/Urano, luas, estrelas e rótulos *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.120Z):* `Harness Playwright da cena: onReady=1, errors=[], 9 rótulos dentro do quadro em 1440x900 e 1920x1080 após ~14s simulados; foco em Terra/Mercúrio mantém lado iluminado após >1 órbita; console limpo. QA integrado cobre canvas, rótulos, foco, pausa, velocidade, órbitas e reset.`
- **Resultado:** Worker cena-3d iniciado em worktree isolado (ownedFiles: src/scene/**).

### ✅ [T03] Sistema visual moderno, responsivo e acessível (worker: css)
- **Fase:** 2 | **Agente Responsável:** @aphrodite | **Estado:** `done`
- **Depende de:** `T01`
- **Cobre:** G4
- **Execução Paralela:** Isolado em worktree (`parallel_safe: true`)
- **Descrição:** spawn_ephemeral baseAgent=aphrodite role=visual-css, ownedFiles=sistema-solar-3d/src/styles/**. Implementar todo o CSS (mantendo a estrutura de imports definida no CONTRACT.md) para todos os componentes, estados e markup gerado descritos no CONTRACT.md: tema cósmico glassmorphism, hero, header, dock de planetas, painel de informações, barra da viagem, controles, loader, catálogo, filtros, gráficos de barras, curiosidades, rodapé, menu mobile, breakpoints, foco visível, prefers-reduced-motion e [hidden]. Sem editar HTML/JS.
- **Critérios de Aceite (Fail-First):**
  - [x] `command`: cd sistema-solar-3d && npm run build *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.125Z):* `cd sistema-solar-3d && npm run build → exit 0` · `Branch pantheon/eph/solar-visual-css@a2d42d0 (aprovado por @themis, board #131). CSS integrado compila (index CSS 59,39 kB / gzip 13,46 kB); QA final 70/70 PASS.`
  - [x] `file`: Somente arquivos em sistema-solar-3d/src/styles/** foram alterados no branch do worker *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.129Z):* `git diff --stat 478ff8e..a2d42d0: somente src/styles/main.css, base.css, layout.css, components.css, sections.css, animations.css, responsive.css e tokens.css do baseline.`
  - [x] `manual`: O CSS cobre todos os IDs, classes e estados do CONTRACT.md, sem overflow horizontal em 1440×900 e 390×844, com foco visível e reduced motion *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.133Z):* `QA final: sem overflow horizontal em desktop 1440x900 e mobile 390x844 (inclusive painel aberto); prefers-reduced-motion testado (cena pausada, hero visível); painel bottom sheet e tour sem sobreposição; screenshots desktop/mobile revisados.`
- **Resultado:** Worker visual-css iniciado em worktree isolado (ownedFiles: src/styles/**).

### ✅ [T04] Orquestração da UI e interações (worker: ui)
- **Fase:** 2 | **Agente Responsável:** @brontes | **Estado:** `done`
- **Depende de:** `T01`
- **Cobre:** G3
- **Execução Paralela:** Isolado em worktree (`parallel_safe: true`)
- **Descrição:** spawn_ephemeral baseAgent=brontes role=ui-orchestration, ownedFiles=sistema-solar-3d/src/main.js e sistema-solar-3d/src/ui/**. Implementar a orquestração completa seguindo o CONTRACT.md: imports de fontes/CSS, criação da cena, loader/fallback, preenchimento do painel, viagem guiada, seleção por dock/cena/cards, controles de simulação, filtros, renderização de cards/gráficos/curiosidades, menu mobile, navegação suave, teclado/Escape e prefers-reduced-motion. Sem editar HTML, CSS, cena, dados ou scripts.
- **Critérios de Aceite (Fail-First):**
  - [x] `command`: cd sistema-solar-3d && npm run build *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.137Z):* `cd sistema-solar-3d && npm run build → exit 0` · `Branch pantheon/eph/solar-ui-orchestration@e89345e (aprovado por @themis, board #132). Build integrado passa; bundle JS 638,85 kB / gzip 163,42 kB.`
  - [x] `file`: Somente sistema-solar-3d/src/main.js e sistema-solar-3d/src/ui/** foram alterados no branch do worker *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.141Z):* `git diff --stat 478ff8e..e89345e: somente sistema-solar-3d/src/main.js (+571) e src/ui/render.js (+156).`
  - [x] `manual`: Todos os fluxos do CONTRACT.md estão ligados sem erros: loader, cena, painel, tour, dock, controles, filtros, gráficos, fatos, menu mobile e fallback *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.144Z):* `QA final 70/70: loader/cena/fallback, painel, Próximo, play/pause, órbitas, rótulos, slider 2,5x/1,0x, reset, tour 1/9 Sol→2/9 Mercúrio→sair, filtros 4/8, CTA do card abre Júpiter, menu mobile abrir/Escape/link, sem erros de console.`
- **Resultado:** Worker ui-orchestration iniciado em worktree isolado (ownedFiles: src/main.js, src/ui/**).

### ✅ [T05] QA automatizado e documentação (worker: qa-docs)
- **Fase:** 2 | **Agente Responsável:** @brontes | **Estado:** `done`
- **Depende de:** `T01`
- **Cobre:** G5
- **Execução Paralela:** Isolado em worktree (`parallel_safe: true`)
- **Descrição:** spawn_ephemeral baseAgent=brontes role=qa-docs, ownedFiles=sistema-solar-3d/scripts/** e sistema-solar-3d/README.md. Criar scripts/qa-smoke.mjs (npm run qa) com playwright-core usando Chrome instalado: executa build, sobe vite preview em porta livre, valida desktop 1440×900 e mobile 390×844, cena/canvas, loader, conteúdo, interações (dock, painel, tour, pausa, órbitas, filtros, menu mobile), ausência de erros de console/requests e overflow horizontal, e salva screenshots em qa-artifacts/. Escrever README em português com instalação, scripts, estrutura, controles, acessibilidade e notas. Sem editar código do app.
- **Critérios de Aceite (Fail-First):**
  - [x] `command`: cd sistema-solar-3d && node --check scripts/qa-smoke.mjs && npm run build *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.149Z):* `cd sistema-solar-3d && node --check scripts/qa-smoke.mjs && npm run build → exit 0` · `Branch pantheon/eph/solar-qa-docs@90d199a (aprovado por @themis, board #127); node --check e build passaram; script final executado com exit 0 e 70/70 verificações.`
  - [x] `file`: Somente sistema-solar-3d/scripts/** e sistema-solar-3d/README.md foram alterados no branch do worker *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.153Z):* `git diff --stat 478ff8e..90d199a: somente sistema-solar-3d/scripts/qa-smoke.mjs (+590) e sistema-solar-3d/README.md (+200).`
  - [x] `manual`: O QA cobre desktop e mobile, cena/canvas, loader, conteúdo, interações, console sem erros, overflow horizontal e screenshots; o README documenta uso e estrutura *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.158Z):* `QA cobre desktop 1440x900, mobile 390x844 e reduced-motion; 6 screenshots em qa-artifacts/; README documenta instalação, scripts, estrutura, controles, acessibilidade e notas.`
- **Resultado:** Worker qa-docs iniciado em worktree isolado (ownedFiles: scripts/**, README.md).

### ✅ [T06] Revisão independente e merges dos workers
- **Fase:** 3 | **Agente Responsável:** @themis | **Estado:** `done`
- **Depende de:** `T02`, `T03`, `T04`, `T05`
- **Cobre:** G5
- **Descrição:** Zeus executa verify_ephemeral nos branches pantheon/eph/* (veredito independente de @themis), corrige bloqueios com o worker responsável e aplica os branches aprovados com merge_ephemeral (preview → apply). Como as fatias são disjuntas e partem do mesmo baseline, os merges são aplicados sem mover HEAD (commit:false, allowDirty:true) e o resultado integrado é commitado uma única vez ao final.
- **Critérios de Aceite (Fail-First):**
  - [x] `manual`: Cada branch pantheon/eph/* recebeu veredito APPROVE de @themis para o SHA atual antes do merge *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.162Z):* `Vereditos @themis: solar-visual-css#131 APPROVE (a2d42d0), solar-ui-orchestration#132 APPROVE (e89345e), solar-scene-3d#133 APPROVE (dfa8acd), solar-qa-docs#127 APPROVE (90d199a); follow-ups solar-polish#139 e solar-qa-framing#141 APPROVE.`
  - [x] `manual`: Os quatro branches foram aplicados via merge_ephemeral (preview → apply) e o workspace contém todas as fatias integradas *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.166Z):* `merge_ephemeral preview→apply ok para solar-scene-3d, solar-visual-css, solar-ui-orchestration e solar-qa-docs (commit:false, allowDirty:true, arquivos disjuntos) e commit de integração d08266c; polish f9dfdb7 e QA framing 3bc4a80.`

### ✅ [T07] QA final, polish visual e aceite
- **Fase:** 4 | **Agente Responsável:** @zeus | **Estado:** `done`
- **Depende de:** `T06`
- **Cobre:** G1, G2, G3, G4, G5
- **Descrição:** Zeus instala dependências, roda build e QA final, inspeciona screenshots desktop/mobile e console, corrige eventuais defeitos com worker + revisão se necessário, verifica todos os critérios de aceite com comandos reais e entrega o relatório final (feito, não feito, não testado).
- **Critérios de Aceite (Fail-First):**
  - [x] `command`: cd sistema-solar-3d && npm run build *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.170Z):* `cd sistema-solar-3d && npm run build → exit 0` · `Build final: Vite 8.4.6, 14 módulos, 690ms na 1ª execução / 164ms na reexecução; JS 638,85 kB (gzip 163,42 kB), CSS 59,39 kB (gzip 13,46 kB); sem warnings.`
  - [x] `command`: cd sistema-solar-3d && npm run qa *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.174Z):* `cd sistema-solar-3d && npm run qa → exit 0` · `QA final: 70/70 verificações PASS, [QA] APROVADO, exit 0; screenshots desktop-hero/planet/full e mobile-hero/planet/full em qa-artifacts/; log em qa-artifacts/final-qa.log.`
  - [x] `manual`: Screenshots desktop e mobile revisados: cena 3D visível, layout sem sobreposição/overflow, informações e interações corretas *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.178Z):* `Screenshots revisados (hero, planeta focado, tour, menu, catálogo, comparativo, curiosidades, rodapé; desktop 1440x900 e mobile 390x844). Corrigidos: labels sobre o texto no hero, view offset do foco no mobile, altura do bottom sheet/tour, menu opaco, tween em tempo real e rótulos secundários no foco mobile.`
  - [x] `manual`: Todos os critérios de aceite das tarefas T01–T06 verificados com evidência e relatório final entregue *(falha antes da implementação)*
    - *Evidência (declarada pelo agente, @build, 2026-12-27T10:56:57.182Z):* `Critérios de T01–T06 verificados com evidências; pendências e limitações de harness registradas no relatório final (spawn_ephemeral negado para caller=build; executado em worktrees/branches manuais com revisão @themis e merge_ephemeral).`
