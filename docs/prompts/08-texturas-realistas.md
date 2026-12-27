# 08 — Pedido pós-entrega: texturas mais realistas

## Pedido do usuário

Mensagem recebida depois da entrega do site e da explicação sobre os workers bloqueados:

```text
melhjore pr amim as testuras dos planetas pra coisas mais realistas
```

Interpretação: melhorar a aparência dos planetas na cena 3D para algo mais realista do que as
texturas procedurais originais (que eram coloridas e estilizadas).

## Abordagem escolhida

Em vez de continuar ajustando ruído/faixas procedurais (que dificilmente chegariam a um
resultado fotorrealista), a cena passou a usar **mapas planetários reais** equirretangulares,
embutidos localmente:

- **Fonte:** Solar System Scope (<https://www.solarsystemscope.com/textures/>), licença
  **CC BY 4.0**, mapas baseados em dados NASA (MESSENGER, Viking, Cassini, Hubble, Blue Marble).
- **Aquisição:** o site oficial respondia com desafio anti-bot; os mesmos arquivos originais
  foram obtidos da categoria *Solar System Scope* do Wikimedia Commons.
- **Otimização:** script com `sharp` (Lanczos + WebP) reduziu os originais 2k/4k/8k para
  ~2 MB no total:
  - Sol, Mercúrio, Vênus, Terra, Marte, Júpiter, Saturno, Urano e Netuno: 2048×1024 (Lua:
    1024×512);
  - `earth_clouds.webp`: 1024×512 com **canal alpha derivado da luminância** (nuvens brancas
    opacas, fundo preto transparente);
  - `saturn_ring.webp`: faixa radial 1024×64, WebP sem perdas com alpha preservado.
- **Integração no código (`src/scene/textures.js` + `solar-system.js`):**
  - URLs importadas pelo Vite (`src/assets/textures/*.webp`), sem requisições externas em
    runtime;
  - a cena continua sendo construída sincronamente com as texturas procedurais como fallback;
  - `queueRealTexture()` carrega os 12 mapas em paralelo com `THREE.TextureLoader`, configura
    `SRGBColorSpace`, `RepeatWrapping`/`ClampToEdgeWrapping` e anisotropia (até 8×), e troca o
    `material.map` com `swapMaterialTexture()`, descartando a textura procedural antiga;
  - a Terra ganhou uma segunda esfera (`earth-clouds`, raio × 1,012) com material transparente
    e rotação 12% mais rápida que a superfície; o planeta também recebeu rugosidade menor
    (0,8) para dar leve brilho oceânico;
  - Saturno usa o mapa real de anéis; Urano mantém o anel procedural; a Lua terrestre usa o
    mapa real `moon.webp`; as demais luas continuam procedurais;
  - `onReady` e o loader agora aguardam todos os mapas assentarem (com progresso 0,93→0,99 e um
    watchdog de 6 s que libera a cena com os fallbacks se algo falhar);
  - o `dispose()` limpa texturas reais e proceduralis e cancela o watchdog.
- **Atribuição:** rodapé do site atualizado com link para a Solar System Scope (CC BY 4.0),
  `src/assets/textures/CREDITS.md`, README e `CONTRACT.md`; o script de preparo foi versionado
  em `scripts/prepare-textures.mjs` para reprodutibilidade.

## Resultado

- Antes/depois: [`docs/evidence/texturas/antes-depois.webp`](../evidence/texturas/antes-depois.webp)
- Montagem dos nove astros: [`docs/evidence/texturas/planetas-montagem.webp`](../evidence/texturas/planetas-montagem.webp)
- Close-ups: [`terra.webp`](../evidence/texturas/terra.webp),
  [`jupiter.webp`](../evidence/texturas/jupiter.webp),
  [`saturno.webp`](../evidence/texturas/saturno.webp),
  [`sol.webp`](../evidence/texturas/sol.webp)
- **Commit:** `dda8d62` — `feat(solar-system): use realistic planet texture maps with procedural fallback`
- **QA:** `npm run qa` → **70/70 PASS**, exit 0, sem erros de console/rede; screenshots
  regenerados em `qa-artifacts/` (cópias otimizadas em `docs/evidence/screenshots/`).
- **Build:** 26 módulos; JS 644,49 kB (gzip 165,45 kB), CSS 59,60 kB (gzip 13,49 kB); os 12
  WebP entram como assets com hash.

## Por que não usar as imagens diretamente no card do catálogo?

Os cards do catálogo continuam com ilustrações CSS estilizadas (`.planet-card__orb`), coerentes
com a identidade visual da grade. A melhoria de realismo foi aplicada à cena 3D — onde a
textura é vista em esfera, com iluminação, nuvens e anéis.

## Limitações e notas

- Os mapas da Solar System Scope são composições artísticas baseadas em dados NASA, com cores
  levemente saturadas e preenchimento ficcional em áreas não mapeadas; não são dados científicos
  brutos.
- Vênus em luz visível é quase sem feições; o mapa de atmosfera é suave de propósito.
- O fallback procedural não foi exercitado por falha real de asset no QA; ele permanece no
  código e pode ser testado renomeando temporariamente um `.webp`.
