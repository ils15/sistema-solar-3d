# Órbita — Sistema Solar em 3D

Um site interativo, animado e em 3D sobre o Sistema Solar. A proposta é transformar dados
astronômicos em uma experiência visual: gire a cena, aproxime-se dos planetas, faça uma
viagem guiada do Sol a Netuno e compare tamanhos e distâncias — tudo no navegador, sem
backend e sem assets externos.

## Destaques

- **Cena 3D em tempo real (Three.js/WebGL)**: Sol com brilho e textura animada, oito planetas
  com texturas procedurais próprias, órbitas, cinturão de asteroides, anéis de Saturno e Urano,
  luas, campo estelar e nebulosas.
- **Texturas 100% procedurais**: geradas em `<canvas>` no carregamento, com ruído, faixas,
  crateras, continentes, nuvens e calotas polares. Nada é baixado de CDNs ou serviços externos.
- **Interação direta**: arraste para orbitar, use o scroll/pinça para zoom e clique em um astro
  (ou no rótulo dele) para focar a câmera. O seletor de astros no rodapé do hero também leva
  você a qualquer um dos nove corpos.
- **Viagem guiada**: nove paradas (Sol → Mercúrio → Vênus → Terra → Marte → Júpiter → Saturno →
  Urano → Netuno), com painel de informações, barra de progresso e navegação anterior/próximo.
- **Conteúdo completo em português**: painel com diâmetro, distância, ano orbital, rotação,
  luas, temperatura e curiosidade de cada astro; catálogo filtrável por tipo; gráficos de
  barras comparando diâmetro e distância média do Sol; sete curiosidades em grade bento.
- **Controles de simulação**: pausar/retomar, velocidade de 0× a 3×, exibir/ocultar órbitas e
  rótulos, e voltar à visão geral.
- **Design moderno e responsivo**: tema cósmico escuro, glassmorphism, gradientes e tipografia
  Space Grotesk + Inter (empacotadas localmente via Fontsource). Layout validado em desktop
  (1440×900) e mobile (390×844), sem overflow horizontal.
- **Acessibilidade**: HTML semântico, navegação por teclado, foco visível (`:focus-visible`),
  atributos ARIA nos controles, link “Pular para o conteúdo”, respeito a
  `prefers-reduced-motion` (a cena inicia pausada e animações/transições são reduzidas).
- **QA automatizado**: `npm run qa` compila o projeto, sobe o build de produção e testa a
  aplicação em Chrome headless no desktop e no mobile, com screenshots.

## Stack

- [Vite](https://vite.dev/) 8 (build e servidor de desenvolvimento)
- [Three.js](https://threejs.org/) 0.188 (WebGL, OrbitControls, materiais e geometrias)
- JavaScript ES Modules, sem framework de UI
- CSS moderno (Grid, Flexbox, `clamp()`, `color-mix()`, `backdrop-filter` com fallback)
- [Fontsource](https://fontsource.org/) (Space Grotesk Variable e Inter Variable)
- [Playwright](https://playwright.dev/) (`playwright-core`) para o smoke test com o Chrome instalado
- [Deepwork/Pantheon](../.pantheon/deepwork/sistema-solar-3d/PLAN.md) — plano e trilha de
  verificação usados na construção (fora do pacote publicado)

## Requisitos

- Node.js 20.19+ (recomendado 22.12+ ou mais recente; o ambiente de referência usa Node 26)
- npm 10+
- Para o QA (`npm run qa`): Google Chrome instalado (ou Edge). O script procura o Chrome
  automaticamente e aceita `CHROME_PATH` ou `QA_CHANNEL` como alternativa.

## Como rodar

```bash
# dentro da pasta sistema-solar-3d
npm install

# desenvolvimento com hot reload
npm run dev

# build de produção em dist/
npm run build

# pré-visualizar o build
npm run preview

# QA automatizado (build + preview + Playwright em desktop e mobile)
npm run qa
```

O `npm run dev` sobe o Vite em `http://localhost:5173` (ou na próxima porta livre).
O `npm run qa` grava screenshots em `qa-artifacts/` (`desktop-hero.png`, `desktop-full.png`,
`desktop-planet.png`, `mobile-hero.png`, `mobile-full.png`, `mobile-planet.png`).

## Estrutura de pastas

```text
sistema-solar-3d/
├─ index.html                  # documento semântico e contrato de IDs/classes
├─ CONTRACT.md                 # contrato de interfaces entre cena, UI, CSS e QA
├─ public/
│  └─ favicon.svg              # ícone (planeta com órbita)
├─ scripts/
│  └─ qa-smoke.mjs             # QA Playwright (npm run qa)
├─ src/
│  ├─ main.js                  # estado da UI, eventos, tour, filtros, loader/fallback
│  ├─ data/
│  │  └─ solar-system.js       # dados dos 9 astros, curiosidades, tour e rótulos
│  ├─ scene/
│  │  ├─ solar-system.js       # cena Three.js, câmera, raycast, animação e controller
│  │  └─ textures.js           # texturas procedurais em canvas (planetas, anéis, brilho...)
│  ├─ ui/
│  │  └─ render.js             # templates de cards, gráficos, fatos, painel e dots do tour
│  └─ styles/
│     ├─ main.css              # ponto de entrada dos imports
│     ├─ tokens.css            # variáveis de design (cores, tipografia, espaçamento)
│     ├─ base.css              # reset, tipografia, foco, loader
│     ├─ layout.css            # header, hero, seções, rodapé
│     ├─ components.css        # botões, overlay 3D, painel, tour, dock
│     ├─ sections.css          # catálogo, comparativo, curiosidades
│     ├─ animations.css        # keyframes e entrada do hero
│     └─ responsive.css        # breakpoints, menu mobile, reduced motion, fallback
├─ qa-artifacts/               # gerado pelo QA (ignorado pelo Git)
└─ dist/                       # gerado pelo build (ignorado pelo Git)
```

## Controles e navegação

| Ação | Como usar |
|---|---|
| Orbitar a câmera | Arraste na cena (toque e arraste no mobile) |
| Zoom | Scroll do mouse ou pinça no touch |
| Focar um astro | Clique no planeta/Sol, no rótulo dele, no dock de astros ou em “Explorar em 3D” nos cards |
| Visão geral | Botão de mira nos controles, “Visão geral” no dock, `Esc` ou “Sair” no tour |
| Pausar / retomar | Botão de play/pause nos controles da cena |
| Velocidade | Slider de 0× a 3× (padrão 1,0×) |
| Órbitas e rótulos | Botões “Órbitas” e “Rótulos” (estado em `aria-pressed`) |
| Viagem guiada | “Iniciar viagem” no header ou “Fazer viagem guiada” no hero |
| Anterior / próximo no tour | Setas na barra do tour ou botões do painel; “Finalizar” encerra no último astro |
| Catálogo | Filtros “Todos”, “Rochosos”, “Gigantes gasosos” e “Gigantes de gelo” |
| Menu mobile | Botão hambúrguer abaixo de 900 px; fecha ao clicar em um link, fora do header ou com `Esc` |
| Voltar ao topo | Links “Explorar”/logo ou o botão de reset da cena |

### Viagem guiada

A viagem percorre `TOUR_IDS` na ordem `sol → mercúrio → vênus → terra → marte → júpiter →
saturno → urano → netuno` (o array real está em `src/data/solar-system.js`). Cada passo foca o
astro na cena, abre o painel com dados e curiosidade e atualiza a barra de progresso. No
primeiro passo “Anterior” fica desabilitado; no último, “Próximo” vira “Finalizar” e retorna à
visão geral.

## Dados e escala

- Os dados astronômicos são **aproximados** e arredondados para fins educativos, com base em
  informações públicas de divulgação científica (NASA e referências equivalentes). Contagens de
  luas mudam com novas descobertas e aparecem como valores aproximados (“95+”, “270+”, etc.).
- A cena 3D usa **escalas artísticas comprimidas**: raios, distâncias orbitais e velocidades
  foram escolhidos para caber na tela e manter a animação agradável. Não é uma simulação
  física em escala real — o próprio rodapé do site explica isso.
- A cena é gerada inteiramente no navegador; não há backend, banco de dados, telemetria ou
  requisições a serviços de terceiros em tempo de execução.

## Acessibilidade e performance

- **Teclado e foco**: todos os controles são botões/inputs nativos; `:focus-visible` desenha um
  contorno ciano de alto contraste; o link “Pular para o conteúdo” aparece ao receber foco.
- **ARIA e estados**: `aria-pressed` em play, órbitas e rótulos; `aria-selected` nos filtros;
  `aria-expanded`/`aria-controls` no menu mobile; `aria-live="polite"` no painel; `hidden`
  para painéis fechados; `aria-hidden` nos elementos decorativos.
- **Movimento reduzido**: com `prefers-reduced-motion: reduce`, a cena inicia pausada, o scroll
  suave é desativado, animações e transições caem para duração mínima e hovers não deslocam
  elementos. O conteúdo nunca depende de animação para ficar visível.
- **Fallback WebGL**: se o navegador não conseguir criar o contexto WebGL (ou perdê-lo), o app
  oculta o loader, exibe um aviso e mantém todo o conteúdo em HTML navegável; os controles da
  cena são desabilitados sem erros no console.
- **Performance**: `pixelRatio` limitado a 2 (1,75 em ponteiros grossos), geometrias moderadas,
  cinturão de asteroides com `InstancedMesh` (720 rochas), estrelas em `Points` com textura
  aditiva e sem post-processing pesado. Texturas procedurais são geradas uma vez na carga.
- **Responsividade**: breakpoints em 1100, 1024, 900, 760, 680 e 460 px. O painel vira bottom
  sheet e o tour se reposiciona acima do dock no mobile; o dock tem rolagem horizontal própria.

## QA automatizado

`scripts/qa-smoke.mjs`:

1. Executa `npm run build`.
2. Sobe `vite preview` em uma porta livre e aguarda resposta 200.
3. Abre o Chrome headless via `playwright-core` em **desktop (1440×900)** e **mobile (390×844,
   touch)**, coletando erros de console, `pageerror`, requisições falhas e respostas HTTP ≥ 400
   (ruído de extensões locais, como AdGuard, é ignorado).
4. Verifica título/idioma, loader, canvas 3D e ausência de fallback, 8 cards, 8+8 barras,
   ≥ 6 curiosidades, 10 botões no dock, ausência de overflow horizontal, seleção de astro,
   painel, play/pause, órbitas, rótulos, slider de velocidade, reset, tour (início, avanço,
   saída), filtros, CTA de card, menu mobile (abrir/Escape/link), bottom sheet na viewport e
   não sobreposição entre painel e barra do tour.
5. Abre também um contexto com `prefers-reduced-motion: reduce` e confirma que a cena inicia
   pausada e que o conteúdo do hero permanece visível sem depender de animação.
6. Salva screenshots em `qa-artifacts/` e sai com código 0 (aprovado) ou 1 (reprovado).

## Notas de implementação

- `src/main.js` mantém um estado único (`overview`, `explore`, `selected`, `tour`, filtros,
  menu) e sincroniza classes do hero, ARIA, painel, dock e cena.
- `src/scene/solar-system.js` expõe `createSolarSystem(options)` com o controller
  `focusBody`, `setPaused`, `setSpeed`, `setOrbitsVisible`, `setLabelsVisible`, `resetView`,
  `resize`, `dispose` e `getSelection`; nunca lança exceções para fora (erros de WebGL vão para
  `onError`).
- Os rótulos dos astros são elementos HTML posicionados por projeção 3D a cada frame, com
  anti-sobreposição simples (o astro ativo tem prioridade). O CSS não deve definir `transform`
  em `.scene-label`, pois a cena usa `style.transform` inline.
- O contrato completo de IDs, classes, templates e API está em [`CONTRACT.md`](./CONTRACT.md).

## Créditos

- [Three.js](https://threejs.org/) — renderização 3D e `OrbitControls`.
- [Vite](https://vite.dev/) — build e dev server.
- [Fontsource](https://fontsource.org/) — Space Grotesk e Inter empacotadas localmente.
- [Playwright](https://playwright.dev/) — automação do QA.
- Dados astronômicos de divulgação pública (NASA Science e materiais educativos equivalentes);
  valores arredondados e sem finalidade científica.

Projeto educativo e independente, sem afiliação com agências espaciais.
