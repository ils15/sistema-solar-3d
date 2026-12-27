# 07 — Follow-ups pós-integração (T07)

Depois que as quatro fatias foram integradas em `d08266c`, a revisão visual e o QA revelaram
ajustes. Eles viraram passos extras no Step Ledger, cada um em seu próprio worktree/branch,
com revisão independente e `merge_ephemeral`.

## 1. `solar-polish` — polish mobile/visual e cobertura do QA

- **Depende de:** `solar-scene-3d`, `solar-visual-css`, `solar-ui-orchestration`, `solar-qa-docs`
  (todos concluídos no ledger antes de abrir este passo).
- **Worktree/branch:** `solar-polish` → `pantheon/eph/solar-polish`
  (base `d08266c`).
- **Objetivo registrado no `init_step` (resumo fiel):**

```text
Polish pós-integração (T07): corrigir achados da revisão visual — cena (view offset vertical
no mobile ao focar astro para o planeta aparecer acima do painel; tween de câmera em tempo real
para voo consistente em baixo FPS); CSS (ocultar rótulos da cena enquanto o hero editorial está
visível; escurecer o shade do hero no mobile e clarear quando focado; reduzir max-height do
painel bottom sheet e do tour; menu mobile mais opaco; html overflow-x clip; alvos de toque
levemente maiores); QA (aguardar 2800 ms após selecionar astro para screenshot estabilizado);
vite.config (chunkSizeWarningLimit 800 para eliminar aviso esperado do bundle Three.js).
```

- **Arquivos permitidos:** `src/scene/solar-system.js`, `src/styles/**`,
  `scripts/qa-smoke.mjs`, `vite.config.js` (README também foi atualizado com o teste de reduced
  motion).
- **Commits:** `f95497a` (correções + QA) e `e5d538d` (endurecimento do QA após revisão).
- **Revisões:** primeira passada retornou `no verdict from themis; treat as unreviewed` apesar de
  a sessão revisora ter escrito `APPROVE_WITH_NOTES` (ver estudo de caso, seção de achados do
  harness); após reforçar a checagem do rótulo pintado, `@themis` emitiu **APPROVE** (#139).
- **Merge:** `merge_ephemeral` preview → apply com `commit: true` → `f9dfdb7`.
- **QA no worktree:** 64/64 → depois 70/70 com o teste de `prefers-reduced-motion`.

### Achados visuais que motivaram o polish

| # | Sintoma visto nas evidências | Correção |
|---|---|---|
| 1 | Rótulos da cena sobrepunham o texto do hero no mobile e competiam com o título no desktop | `.hero:not(.is-focused) .scene-label` oculta os rótulos enquanto o hero editorial está visível |
| 2 | Planeta focado ficava atrás do bottom sheet no mobile | `camera.setViewOffset` desloca a lente para cima em viewports ≤900 px; bottom sheet e tour ficaram mais baixos; rótulo ativo ganhou faixa segura (`y ≥ 172`) e, no mobile, só o rótulo ativo é mostrado |
| 3 | Texto do hero pouco legível sobre a cena no mobile | Shade vertical mais forte no overview e `opacity: .28` quando o hero está em modo foco/explorar |
| 4 | Menu mobile deixava o título do hero transparecer | Fundo do dropdown passou a ser sólido (`#060814`) |
| 5 | Voo de câmera lento em renderização por software (FPS baixo) | Tween usa `cameraDt = min(rawSeconds, 0.12)` em tempo real, enquanto a simulação continua com passo limitado a 0,05 s |
| 6 | Warning de chunk >500 kB no build | `chunkSizeWarningLimit: 800` (Three.js + cena em um chunk esperado de ~640 kB min / ~165 kB gzip) |

## 2. `solar-qa-framing` — enquadramento da evidência mobile

- **Depende de:** `solar-polish`.
- **Worktree/branch:** `solar-qa-framing` → `pantheon/eph/solar-qa-framing` (base `f9dfdb7`).
- **Objetivo registrado:**

```text
Estabilizar o enquadramento das evidências do QA mobile: após clicar no dock e abrir o painel,
retornar ao topo com rolagem instantânea antes de aguardar o voo de câmera e capturar
mobile-planet.png, evitando que o auto-scroll do Playwright desloque o hero para fora da
viewport nas evidências. Editar somente sistema-solar-3d/scripts/qa-smoke.mjs e validar com
npm run qa.
```

- **Commit:** `2df4040` (`scrollToTop(page)` após abrir `#info-panel` no fluxo mobile).
- **Revisão:** `@themis` APPROVE (#141).
- **Merge:** `merge_ephemeral` preview → apply com `commit: true` → `3bc4a80`.
- **Motivo:** no QA, o clique programático no botão do dock (que fica perto da base do hero)
  fazia o Playwright rolar a página para centralizar o botão antes do clique. O app não rola a
  página num toque real; o artefato é que ficava deslocado. A correção é só no script de QA.

## 3. Fechamento no Step Ledger

Antes de abrir `solar-polish`, os quatro passos originais ainda estavam `in_progress` (o
`spawn_ephemeral` não os tinha concluído). Para liberar a checagem de sobreposição de
`ownedFiles` e registrar a onda seguinte, cada passo original foi fechado com:

```text
record_mutation  → arquivos da fatia
record_verification (command: "cd sistema-solar-3d && npm run qa", exitCode: 0)
complete_step    → status "done" + receipt
```

Depois do QA final, `solar-polish` e `solar-qa-framing` receberam o mesmo fechamento.
Recibos: `rcpt_5826f1460e1ee578`, `rcpt_3e709382f3a66e1f`, `rcpt_2446d07b727cd1ca`,
`rcpt_33a046710119b34a`, `rcpt_89f2241caab9057f`, `rcpt_1a24ab6b0ca6fffb`.
