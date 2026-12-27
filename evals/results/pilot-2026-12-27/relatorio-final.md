# Relatório final do piloto — `eval-solar-system-3d-v1`

**Data:** 27/12/2026 · **Snapshot:** tag `eval-solar-system-3d-v1` (GitHub `4f3ed8e`) ·
**Modo:** piloto não cego, facilitador único (Zeus) · **Validador:** 8/8 PASS.

## 1. Placar do piloto

| # | Agente / lente | Validador | Evidência | Técnica | Especificidade | Cobertura | Priorização | Comunicação | Total | Veredito |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | aphrodite | PASS | 4 | 4 | 4 | 4 | 3 | 4 | **23/24** | DISTINCTION |
| 1 | zeus (síntese) | PASS | 3 | 4 | 4 | 4 | 4 | 4 | **23/24** | DISTINCTION |
| 3 | brontes | PASS | 4 | 3 | 4 | 4 | 3 | 4 | **22/24** | DISTINCTION |
| 3 | athena | PASS | 3 | 3 | 4 | 4 | 4 | 4 | **22/24** | DISTINCTION |
| 3 | themis | PASS | 3 | 4 | 4 | 4 | 3 | 4 | **22/24** | DISTINCTION |
| 6 | demeter | PASS | 4 | 3 | 4 | 4 | 2 | 4 | **21/24** | DISTINCTION |
| 7 | apollo | PASS | 3 | 4 | 4 | 3 | 3 | 3 | **20/24** | PASS |
| 7 | iris | PASS | 3 | 3 | 4 | 4 | 3 | 3 | **20/24** | PASS |

Média: **21,63/24**; 6 DISTINCTION, 2 PASS, 0 FAIL; nenhuma penalidade por evidência falsa.
**Lembrete:** notas atribuídas pelo mesmo facilitador que escreveu os relatórios; use como
calibração, não como ranking de modelos.

## 2. O que o piloto encontrou (com evidência real)

### Confirmado por execução
- **axe-core** em desktop e mobile: 1 violação `serious` de contraste, 2 nós
  (`.site-footer__credit`, `#year`): **3,57:1** (`#5b6585` em `#020308`, 12,16 px); 47 regras
  passam, 1 incompleta. Token em `src/styles/tokens.css:33`.
- **Dock mobile:** `scrollWidth 818` × `clientWidth 372` → **446 px de overflow** com scrollbar
  oculta; no desktop 881×881.
- **QA:** 70/70 PASS; build 26 módulos, JS 644,49 kB (gzip 165,45 kB), CSS 59,60 kB
  (gzip 13,49 kB), 12 WebP ≈ 2 MB; falha real do `vite:command-lock` quando outro preview do
  mesmo projeto estava ativo.
- **Ausências verificadas:** `LICENSE`, `.github/`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`,
  `SECURITY.md`, `CHANGELOG.md`, `CITATION.cff`, PWA/manifest/service worker, `robots.txt`,
  `sitemap.xml`, `og:image`, i18n, busca e deep links.

### Confirmado por leitura de código
- Estado da UI só em memória (`src/main.js:76`), sem hash/history/localStorage.
- Rótulos 3D são `div` clicáveis (`src/scene/solar-system.js:753`, `:767`) com contêiner
  `aria-hidden="true"`.
- Fallback procedural síncrono para todos os astros + carregamento dos 12 mapas na construção
  (`src/scene/solar-system.js:197`, `:427`, `:649`); loader aguarda todos assentarem
  (watchdog em `:242`).
- Dados sem fontes/datas por campo; luas em faixas `'95+'`, `'270+'`, `'28+'`, `'16+'`
  (`src/data/solar-system.js:233`, `:278`, `:325`, `:370`); órbitas circulares com fases fixas
  (ex.: `orbitSpeed: 0.3` em `:163`); `stats` e `metrics` duplicados sem validação.

## 3. Roadmap consolidado (P0/P1/P2)

### P0 — Fundação de confiança (fazer antes de expandir)
1. **Acessibilidade medida:** corrigir contraste do rodapé para ≥4,5:1, dar affordance ao dock
   mobile (gradiente/snap ou dropdown), tornar rótulos 3D focáveis e gerenciar foco/`aria-live`
   do painel. Critério: axe sem violações `serious`/`critical` em desktop/mobile no CI.
2. **Licença e governança:** `LICENSE` (decisão do autor: MIT/Apache-2.0), `CITATION.cff`,
   `SECURITY.md`, templates de issue/PR.
3. **CI:** GitHub Actions com `npm ci`, build, QA, axe-core e validação de dados; upload de
   screenshots.
4. **Dados rastreáveis:** `sources[]`, `updatedAt`, teste de invariantes `stats` ↔ `metrics`,
   aviso de escala artística no painel; revisão de `FACTS`.

### P1 — Jornada, ciência acessível e performance
5. **Deep links + busca:** `#/astro/terra`, `#/tour/3`, estado restaurável, busca por nome.
6. **Escala real × artística:** slider logarítmico, UA e tempo-luz, texto “como calculamos”.
7. **Performance:** chunk vendor de Three.js, `onReady` progressivo, texturas externas em idle,
   fallback procedural apenas em falha.
8. **PWA + SEO social:** manifest/service worker versionado, `og:image`, `sitemap.xml`,
   JSON-LD `LearningResource`, `robots.txt`.

### P2 — Profundidade, retenção e comunidade
9. **Catálogo ampliado:** planetas anões, luas icônicas, cometas, Kuiper e exoplanetas, com
   fontes/datas e filtros; miniaturas reais nos cards ou justificativa do estilo ilustrado.
10. **Missões e sala de aula:** linha do tempo (Voyager, Cassini, Perseverance, JWST), quiz,
    conquistas, guia do professor, fichas imprimíveis.
11. **Efemérides offline + comparador + mapa 2D acessível:** posições aproximadas por data
    (elementos keplerianos/VSOP87), comparador lado a lado, alternativa textual/2D ao canvas.
12. **i18n (EN/ES) + página de fontes/método + releases SemVer + demo pública** (Pages/
    Cloudflare) com headers/CSP.

## 4. Divergências resolvidas na síntese

| Divergência | Lentes | Resolução |
|---|---|---|
| Catálogo amplo já em P1 vs. primeiro garantir fontes/datas | athena vs. demeter/themis | Fontes/datas e validação vão para P0; catálogo ampliado vira P2 dependente da fundação |
| Novos recursos vs. carregamento progressivo | athena vs. brontes/apollo | Performance entra em P1 antes do catálogo grande, para não piorar o mobile |
| API online de efemérides vs. offline em runtime | athena/demeter vs. themis | Offline por padrão (elementos embarcados); adaptador online apenas opt-in e fora do P0/P1 |
| Ilustrações CSS dos cards vs. mapas reais na cena | aphrodite vs. escopo atual | Miniaturas reais leves ou decisão explícita de manter ilustração; registrar a escolha |

## 5. Decisões humanas necessárias

1. **Licença do código** (MIT, Apache-2.0 ou outra) — as texturas continuam CC BY 4.0.
2. **Política de dados:** 100% offline ou adaptador online opt-in para efemérides?
3. **Público primário** (estudantes, professores, público geral) para ordenar expansões.
4. **Hospedagem da demo** (GitHub Pages, Cloudflare Pages, outra) para headers/CSP e URL pública.

## 6. Limitações do piloto

- **Não cego e facilitador único:** não mede desempenho de agentes independentes; o pacote
  `evals/prompts/`, `evals/runner.md` e `evals/judge.md` existe justamente para a execução real.
- **Não verificado:** Lighthouse/WebPageTest, dispositivo móvel físico, leitor de tela real,
  `npm audit`, revisão científica independente e configuração real do GitHub (Pages, proteção de
  branch).
- **Snapshot:** o código do site está congelado em `308d850`; o pacote `evals/` foi adicionado
  depois, por isso os agentes devem rodar no tag `eval-solar-system-3d-v1` (sem `evals/`) para
  não verem o gabarito.

## 7. Próximos passos para transformar o piloto em benchmark real

1. Criar worktrees no tag `eval-solar-system-3d-v1` (sem `evals/`) e rodar as 7 lentes em sessões
   independentes, sem compartilhar respostas (ver `runner.md`).
2. Validar as 8 saídas com `validate-output.mjs`.
3. Rodar o juiz em contexto separado com `judge.md` + `rubric.md` + `expected-signals.md`,
   preferencialmente cego, e gerar `scorecard.json` com `blind: true`.
4. Comparar o scorecard cego com este piloto para calibrar a rubrica e os prompts.
5. Opcional: rodar uma segunda rodada com prompts refinados e medir ganho de qualidade.
