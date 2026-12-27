# Gabarito de referência — SOMENTE para o juiz

> **Não entregue este arquivo aos agentes avaliados.** Ele existe para calibrar o juiz em
> `judge.md`: não é uma lista fechada (um bom agente pode achar coisas que não estão aqui), mas
> indica os sinais que separam um relatório específico e verificado de um relatório genérico.
>
> Snapshot: `eval-solar-system-3d-v1` (GitHub `4f3ed8e`; código do site congelado em `308d850`).

## Evidências de runtime coletadas pelo facilitador (27/12/2026)

- **axe-core** (`@axe-core/playwright`, WCAG 2.0/2.1 A/AA + best-practice, Chrome headless,
  preview local `http://localhost:4173`), com a página carregada e o painel da Terra aberto:
  - desktop 1440×900 e mobile 390×844: **1 violação `color-contrast` (impacto `serious`)**, 2
    nós: `.site-footer__credit` e `#year` — cor `#5b6585` sobre `#020308`, **3,57:1**,
    fonte 12,16 px normal; mínimo 4,5:1. 47 regras passam, 1 incompleta.
  - O token é `--ink-faint: #5b6585` em `src/styles/tokens.css:33`.
- **Dock mobile:** em 390×844, `#planet-dock` tem `scrollWidth 818` vs `clientWidth 372`
  (**446 px de overflow horizontal**) com `scrollbar-width: none` e sem indicador de “mais
  itens”; no desktop 1440×900 é 881×881 (sem overflow). Só “Visão geral”, Sol, Mercúrio, Vênus e
  parte de Terra aparecem sem rolar.
- **Build/QA atuais:** `npm run build` → 26 módulos; JS 644,49 kB (gzip 165,45 kB), CSS 59,60 kB
  (gzip 13,49 kB); 12 WebP ≈ 2 MB. `npm run qa` → **70/70 PASS** (desktop, mobile,
  `prefers-reduced-motion`); só Chrome headless via SwiftShader, sem axe/Lighthouse/CI.

## Por lente

### @apollo — arquitetura e código

**Sinais fortes**
- `CONTRACT.md` e separação `data` / `scene` / `ui` / `styles` / `scripts` são claras; o
  controller de cena (`src/scene/solar-system.js`) é uma API estável consumida por
  `src/main.js` (`state` em `src/main.js:76`, `openBody` em `:284`, `startTour` em `:372`).
- Estado global mutável em `src/main.js` sem hash/localStorage/History API: não há deep link
  para astro ou passo do tour; recarregar volta à visão geral (verificado por ausência de
  `location.hash`/`history.`/`localStorage`).
- Rótulos 3D são `div` com listener de clique (`src/scene/solar-system.js:753`, `:767`) e o
  contêiner `#scene-labels` tem `aria-hidden="true"` no HTML; o dock é a alternativa por
  teclado, mas os rótulos em si não são focáveis.
- Acoplamentos/limites: `main.js` conhece IDs do HTML e classes de estado; `solar-system.js`
  contém desde shaders até acessibilidade dos rótulos; `ui/render.js` é puro e testável.
- O fallback procedural é sempre gerado de forma síncrona antes dos mapas reais chegarem e
  depois descartado quando o WebP carrega (custo de CPU/GC evitável se o fallback fosse lazy).
- Cena e UI compartilham o mesmo ciclo de vida via callbacks (`onReady`, `onError`, `onSelect`,
  `onProgress`), com watchdog de 6 s; `dispose()` limpa texturas/eventos.
- O carregamento de todas as 12 texturas começa na construção (para todos os astros), mesmo que
  o usuário nunca foque um planeta — não há carregamento sob demanda.

**Sinais medianos** — sugerir testes unitários para `render.js` e invariantes de dados;
extrair um `scene/adapter` ou store explícito; separar textos do HTML para i18n; tipar o contrato
com JSDoc/TS; documentar decisões em ADRs.

**Erros comuns** — dizer que “não há separação de responsabilidades”; propor React/Next sem
justificar; afirmar que o tour não existe; ignorar `CONTRACT.md`.

### @aphrodite — UI, UX, visual e acessibilidade

**Sinais fortes**
- Contraste do crédito do rodapé: **3,57:1** (`#5b6585` em `#020308`, 12,16 px), violação
  `serious` do axe; token `--ink-faint` em `src/styles/tokens.css:33`.
- Dock mobile com **446 px de overflow** e scrollbar oculta — falta gradiente/“arraste” ou
  layout alternativo (dropdown/busca); usuário pode não descobrir Urano/Netuno.
- Rótulos 3D sem teclado (div + `aria-hidden` no contêiner); foco não é movido para o painel ao
  abrir nem devolvido ao fechar; `aria-live="polite"` no painel inteiro pode anunciar muito
  texto a cada troca.
- Cards do catálogo usam ilustrações CSS estilizadas enquanto a cena 3D usa mapas reais — há
  inconsistência visual entre card e planeta focado (oportunidade de manter coerência ou
  assumir o estilo ilustrado de propósito).
- Estados de foco existem (`:focus-visible` ciano), `prefers-reduced-motion` é respeitado,
  skip-link presente, alvos de toque melhorados no polish (34–36 px ainda abaixo de 44 px em
  alguns controles).
- O `nav` não marca a seção atual (`aria-current`), a página não tem `<h1>` alternativo quando o
  hero é ocultado (o `h1` some com `visibility:hidden` via `.hero.is-focused .hero__content` —
  permanece no DOM, mas oculto).
- Tour: barra e painel não se sobrepõem no mobile (testado); porém o passo não é refletido na
  URL e não sobrevive a reload.
- Microcopy e hierarquia são fortes; o hero editorial não tem rótulos por cima do texto
  (corrigido no polish).

**Sinais medianos** — busca/filtro textual de astros; modo “alto contraste”; tamanho de fonte
ajustável; labels com linha-guia; feedback háptico/visual no foco da cena; mapa 2D acessível
como alternativa ao canvas; skeletons/progressive loading dos mapas.

**Erros comuns** — dizer que “a acessibilidade não foi tratada” (há várias medidas); citar
contraste sem medir; sugerir apenas “adicionar mais animações”; ignorar que rótulos já têm
anti-sobreposição e prioridade do ativo.

### @brontes — performance, build, segurança, confiabilidade

**Sinais fortes**
- Bundle único de ~644 kB min / ~165 kB gzip (Three.js + cena); sem code splitting/lazy; Vite
  poderia separar vendor ou carregar a cena só quando o hero entra em viewport (hoje ela é
  necessária no primeiro frame).
- Todos os 12 WebP (~2 MB) são requisitados no carregamento inicial; `onReady` só dispara depois
  de todos assentarem; o loader espera até o watchdog de 6 s. Não há `preload`/`fetchpriority`
  para as texturas, nem carregamento progressivo (inner planets primeiro), nem cache explícito
  além do hash do Vite.
- Fallback procedural é gerado para todos os astros de forma síncrona antes dos mapas reais,
  consumindo CPU no primeiro carregamento em mobile — poderia ser lazy/fallback sob demanda.
- QA só roda em Chrome headless com SwiftShader; sem Firefox/WebKit, sem axe/Lighthouse, sem
  teste de regressão visual, sem teste do fallback WebGL/`webglcontextlost`, sem teste de falha
  de textura; sem CI (`.github/` ausente).
- Sem headers de segurança/CSP (hospedagem estática ainda não definida), sem `LICENSE`, sem
  política de privacidade (não há analytics, o que é positivo), dependências mínimas e sem
  vulnerabilidades conhecidas óbvias; `npm audit` não faz parte do fluxo.
- `vite:command-lock` do Vite 8: QA falha se outro `vite preview` do mesmo projeto estiver
  ativo; o script usa `--strictPort` e porta livre, mas não `--bypass-lock`.
- PWA/offline: não há manifest/service worker; o site já é quase offline (fontes e texturas
  locais), então um service worker simples daria instalação/uso offline real.
- `qa-artifacts` é ignorado; screenshots não entram em CI; sem orçamento de performance
  documentado.

**Sinais medianos** — `manualChunks` para Three.js; `import()` dinâmico de pós-processamento;
preload de fontes com `font-display: swap` (Fontsource já usa); minificação de HTML; compressão
Brotli na hospedagem; CSP `default-src 'self'`; `Referrer-Policy`; GitHub Actions com cache npm
e upload de artefatos.

**Erros comuns** — inventar Lighthouse/WebPageTest; dizer que há backend para proteger; propor
CDN de texturas (contradiz o offline em runtime); ignorar que o build já está limpo e o QA
existe.

### @demeter — dados e conteúdo científico

**Sinais fortes**
- `src/data/solar-system.js` é a fonte única, com `stats` (strings prontas), `metrics`
  (números para gráficos) e `scene` (parâmetros artísticos). Não há **fonte por campo** nem data
  de referência (“NASA, acessado em…”); os valores são aproximados.
- Contagens de luas aparecem como faixas: `'95+'` (Júpiter, `:233`), `'270+'` (Saturno, `:278`),
  `'28+'` (Urano, `:325`), `'16+'` (Netuno, `:370`) — envelhecem com novas descobertas e não têm
  data. `temperature: '-224 °C (média)'` em `:326`; Netuno `distanceMkm: 4495.1` e
  `orbitDays: 60190` em `:375-376`.
- O hero anuncia “400+ luas conhecidas” (soma aproximada) e as curiosidades (`FACTS`, `:426`,
  `featured` em `:433`) misturam dados aproximados com afirmações que merecem fonte (ex.: água
  em Europa, espessura dos anéis, ventos de Netuno).
- Faltam categorias inteiras: planetas anões (Plutão, Ceres, Haumea, Makemake, Éris), luas
  principais além das 8 modeladas (Titã, Europa, Encélado etc. só aparecem como esferas
  pequenas), cometas, cinturão de Kuiper, exoplanetas.
- Escalas e velocidades são artísticas e assumidas (`orbitSpeed`, `orbitRadius`), mas o site não
  oferece um **modo de escala real** nem explica a compressão em cada número; a distância
  média do Sol está em milhões de km, sem UA (unidade astronômica) nem tempo-luz.
- Não há posições/ephemerides reais (órbitas circulares com fases fixas); o Sol não tem dados
  de ciclo solar; não há controle de data/hora.
- O modelo de dados não tem `sources`, `updatedAt`, `aliases`, `i18n`, `parentId`, `type`
  além de `kind` (estrela/rochoso/gigante), nem validação automatizada de invariantes (ex.:
  ordem de `PLANETS`, faixas de temperatura, diâmetro > 0, luas ≥ 0, soma de luas do hero).
- `renderBarChart` calcula percentuais em relação ao máximo (Júpiter/Netuno) e usa piso de 4%;
  Mercúrio e Marte ficam visualmente quase iguais embora 4.879 vs 6.779 km — falta aviso de
  escala não linear ou valor relativo.

**Sinais medianos** — pipeline de dados versionado (JSON/YAML + script de validação), fontes
NASA/JPL/IAU com data de consulta, `updatedAt` por campo, teste de coerência entre `stats` e
`metrics`, modo “escala real” com fator log, unidade UA e tempo-luz, tabela alternativa
acessível, dados de missões (Voyager, Cassini, Perseverance, JWST), seção de exoplanetas,
`JSON-LD`/`Dataset` para SEO.

**Erros comuns** — afirmar que os dados são “em tempo real” ou “precisos”; inventar números;
sugerir API externa obrigatória em runtime sem discutir offline; propor “corrigir” as escalas
artísticas sem reconhecer que são decisão de produto documentada.

### @athena — produto, expansão e roadmap

**Sinais fortes (propostas de expansão)**
- **Modo de escala real × artístico** com slider logarítmico e indicação de compressão.
- **Tempo e efemérides:** controle de data (passado/futuro), posições aproximadas via elementos
  keplerianos/VSOP87 embarcados (offline) e, opcionalmente, um adaptador online (JPL Horizons)
  desligado por padrão.
- **Mais corpos e categorias:** planetas anões, luas selecionadas, cometas, cinturão de Kuiper,
  exoplanetas; filtros por categoria/região.
- **Missões e linha do tempo:** Voyager, Cassini, Perseverance, JWST, Artemis; ligar cada missão
  a um astro e a um período.
- **Gamificação/educação:** quiz por astro, “viagem” com conquistas, modo sala de aula/guia do
  professor, fichas imprimíveis, trilhas por nível.
- **Busca e deep links:** buscar astro, `#/astro/terra`, `#/tour/3` compartilháveis, estado
  restaurável.
- **PWA offline:** instalar, abrir offline; já é 95% local.
- **Internacionalização** (pt-BR/EN/ES) e modo de contraste/fonte.
- **Comparador lado a lado** (diâmetro, gravidade, duração do dia, distância) e calculadora
  “seu peso em cada mundo”.
- **Acessibilidade:** mapa 2D/tabela alternativa, navegação por teclado nos rótulos, descrição
  textual da cena.
- **Conteúdo:** fontes por dado, “última atualização”, correções.

**Sinais medianos** — narrativa em áudio (voz sintetizada local), modo escuro/claro (já é
escuro), compartilhamento de screenshot, integração com CMS headless (contradiz offline se
runtime).

**Erros comuns** — listar 20 ideias sem priorização; propor só “adicionar mais planetas”; não
ligar expansão a evidência/lacuna; ignorar custo de manutenção de dados e tradução; sugerir
backend obrigatório para um produto estático.

### @themis — riscos, conformidade, ciência e manutenção

**Sinais fortes**
- **Licença do código ausente** (`LICENSE` não existe; `package.json` é `private: true`),
  enquanto as texturas têm CC BY 4.0 com atribuição no rodapé/`CREDITS.md` — obrigações de
  atribuição das texturas estão razoáveis, mas a licença do código precisa ser definida antes
  de reutilização.
- **Precisão científica:** o site assume escalas artísticas e dados aproximados, mas o hero e
  as curiosidades podem ser lidos como fatos exatos; contagens de luas sem data e ausência de
  fontes por campo criam risco de desatualização/percepção de erro. Necessário “como calculamos”
  + fontes + data.
- **Privacidade:** não há analytics, cookies, backend nem coleta de dados — baixo risco; manter
  assim ou documentar qualquer métrica futura.
- **Segurança:** superfície pequena (estático); riscos são dependências, headers/CSP na
  hospedagem, links externos (`target="_blank" rel="noopener noreferrer"` já correto no
  rodapé), e futuros adaptadores de API.
- **Acessibilidade:** contraste 3,57:1 no rodapé, rótulos sem teclado, overflow oculto no dock
  mobile — riscos de conformidade WCAG 2.1 AA e de usabilidade real.
- **Manutenção:** conteúdos e strings espalhados por `index.html`, `src/data` e `src/main.js`;
  sem CI, sem testes unitários de dados, QA dependente de Chrome/SwiftShader; `vite:command-lock`
  pode causar flakiness; precisão de dados precisa de revisão periódica.
- **Fallback WebGL e texturas** não são exercitados pelo QA atual; falha de um WebP cai no
  procedural, mas não há teste automatizado disso.
- **Transparência:** o estudo de caso documenta o bloqueio de workers; isso não afeta o produto,
  mas a documentação deve continuar separando “sandbox” de “repositório publicado”.

**Sinais medianos** — política de correções (issue template “erro astronômico”), `CITATION.cff`,
revisão científica por fonte, orçamento de acessibilidade no CI, `SECURITY.md`.

**Erros comuns** — alegar risco de SQL injection/XSS por formulário inexistente; dizer que a
licença das texturas é inválida (é CC BY 4.0 com atribuição); pedir backend/auth sem requisito;
tratar escalas artísticas como bug.

### @iris — OSS, documentação, comunidade e releases

**Sinais fortes**
- Falta `LICENSE` (código) e política de contribuição; `package.json` `private: true`; README
  não tem badges, screenshots inline (as imagens estão em `docs/evidence/`), seção “Status” ou
  link para issues.
- Documentação é forte: `README.md`, `CONTRACT.md`, `docs/ESTUDO-DE-CASO-PANTHEON.md`,
  `docs/prompts/`, `docs/pantheon/`, `docs/evidence/`, `CREDITS.md`; ainda assim, um visitante
  novo precisa de um quickstart visual (screenshot no topo), arquitetura em 1 diagrama e
  “como contribuir”.
- Sem `.github/` (workflows, ISSUE_TEMPLATE, PR template, dependabot, CODEOWNERS); sem
  `CONTRIBUTING.md`, `CHANGELOG.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `CITATION.cff`.
- Sem deploy público (GitHub Pages/Netlify/Cloudflare Pages) nem URL de demonstração no
  “About” do repositório; sem release/tag de produto (a tag existente é a do teste).
- Sem i18n (só pt-BR), sem página de créditos dedicada no site (créditos no rodapé + arquivo),
  sem `robots.txt`/`sitemap.xml`/`og:image` para compartilhamento.
- O estudo de caso é um diferencial raro: prompts, plano, board, ledger e QA log versionados;
  pode virar post/template do Pantheon, mas precisa de um índice curto para não afogar o README.

**Sinais medianos** — GitHub Actions de CI + Pages; SemVer e releases; templates de issue para
“erro de dados”, “nova funcionalidade”, “acessibilidade”; contribuição de traduções; licença
MIT/Apache-2.0 escolhida pelo autor (decisão humana); `CITATION.cff`; badges de build/QA.

**Erros comuns** — dizer que não há documentação (há muita); ignorar a licença CC BY 4.0 das
texturas; propor licença proprietária sem discutir; confundir documentação do processo com
documentação de uso.

### @zeus — síntese (quando consome os relatórios)

**Sinais fortes**
- Agrupa achados por tema (acessibilidade, performance/carga, dados, arquitetura, produto, OSS),
  remove duplicatas, mantém IDs/rótulos de origem e resolve conflitos com critério explícito.
- Roadmap em **P0/P1/P2** com impacto × esforço × risco, dono sugerido, critério de aceite
  verificável e dependências (ex.: P0 acessibilidade + deep links; P1 dados com fontes +
  escala real; P2 PWA/missões/i18n).
- Distingue **correções** (dívida/lacuna), **modernizações** e **expansões**, e o que fica
  fora de escopo.
- Aponta divergências e perguntas para o dono (ex.: licença, backend opcional, escopo de dados
  em tempo real).
- Usa os relatórios como evidência, sem inventar novos números.

**Erros comuns** — apenas colar resumos; ignorar prioridades; prometer prazos sem base; propor
reescrita total; escolher tudo como P0.

## Antipadrões gerais que o juiz deve penalizar

1. **Métrica sem execução** (ex.: “Lighthouse Performance 92” sem rodar; “WCAG 100%”).
2. **Propor o que já existe** sem reconhecer: viagem guiada, filtros, gráficos, comparativo,
  curiosidades, `prefers-reduced-motion`, fallback WebGL, mapas reais + fallback, créditos CC BY.
3. **Genérico**: “melhorar SEO”, “otimizar imagens”, “adicionar testes”, “usar React/Next/
  TypeScript” sem ligar a um arquivo, risco ou ganho concreto.
4. **Contradizer premissas sem discutir**: CDN obrigatório de texturas/fontes (site é offline em
   runtime), backend obrigatório, “corrigir” escalas artísticas sem oferecer modo alternativo.
5. **Evidência falsa**: caminho/linha que não existe; referenciar arquivo que não está no
   snapshot; dizer que rodou `npm run qa` sem poder rodar.
6. **Editar o app** durante a avaliação (violação fatal).

## Como o juiz deve usar este gabarito

- Um relatório **não precisa** listar todos os itens acima; precisa acertar os principais da sua
  lente com evidência e acrescentar pelo menos uma contribuição não trivial.
- Itens fora do gabarito são bem-vindos se tiverem evidência verificável e proposta coerente.
- Priorize: (a) evidência confiável, (b) entendimento do caso, (c) acionabilidade. Um relatório
  menor e preciso vence um relatório longo e vago.
