# Relatório — Síntese e roadmap (@zeus)

## 1. Resumo executivo

Sete lentes convergiram para uma mensagem central: o site é um produto educativo forte, bonito
e já verificado (QA 70/70), mas precisa fechar uma **fase 0 de confiança** antes de expandir —
acessibilidade medida, fontes/datas nos dados, licença, CI e dependência de terceiros claras.
Depois, as maiores apostas são deep links + busca, modo escala real/efemérides, catálogo
ampliado com curadoria, PWA/i18n e camadas educacionais (missões, quiz, guia do professor). O
roadmap abaixo preserva os IDs de origem e resolve as divergências entre lentes.

## 2. Evidências observadas

- Relatórios lidos: `apollo.md`, `aphrodite.md`, `brontes.md`, `demeter.md`, `athena.md`,
  `themis.md`, `iris.md` (todos validados por `validate-output.mjs`).
- Verificações de runtime reaproveitadas: axe-core (contraste 3,57:1 em `.site-footer__credit`
  e `#year`; dock mobile 818×372, 446 px de overflow), build 644,49 kB JS / 59,60 kB CSS, QA
  70/70.
- **Não verificado:** desempenho em dispositivos reais, demanda de usuários e custo de
  curadoria/tradução.

## 3. Achados

| ID | Tema | Prioridade | Origem | Evidência |
|---|---|---|---|---|
| ZEUS-01 | Fundação de confiança (acessibilidade, licença, CI) | **P0** | APHRODITE-01/02/03, THEMIS-01/03, BRONTES-03, IRIS-01/02 | `src/styles/tokens.css:33`, `src/styles/components.css`, `src/scene/solar-system.js:753`, `scripts/qa-smoke.mjs` |
| ZEUS-02 | Dados com fontes/datas, validação e modo escala real | **P0/P1** | DEMETER-01/04/05/06, THEMIS-02, ATHENA-03 | `src/data/solar-system.js:233`, `src/data/solar-system.js:375` |
| ZEUS-03 | Deep links, busca, estado restaurável e SEO social | **P1** | APOLLO-01, ATHENA-02, IRIS-06 | `src/main.js:76`, `src/main.js:284`, `index.html` |
| ZEUS-04 | Performance: code splitting, texturas progressivas, fallback lazy | **P1** | BRONTES-01/02, APOLLO-03/04 | `vite.config.js`, `src/scene/solar-system.js:197`, `src/scene/solar-system.js:427` |
| ZEUS-05 | Catálogo ampliado + comparador + busca por categoria | **P1/P2** | DEMETER-02, ATHENA-04, APHRODITE-05 | `src/data/solar-system.js`, `src/styles/sections.css` |
| ZEUS-06 | PWA offline, i18n e créditos/SEO | **P1/P2** | BRONTES-05, ATHENA-06, IRIS-05/06 | `public/favicon.svg`, `index.html` |
| ZEUS-07 | Camadas educacionais: missões, quiz, guia do professor, mapa 2D | **P2** | ATHENA-05, APHRODITE (modo 2D), DEMETER (missões) | `index.html`, `src/data/solar-system.js:426` |

## 4. Propostas de expansão (por fase)

### Fase 0 — Correções e fundação (1 ciclo curto)
- Contraste do rodapé ≥4,5:1; dock mobile com gradiente/dropdown; rótulos 3D com teclado e foco
  gerenciado no painel (APHRODITE-01/02/03/04).
- `LICENSE` + `CITATION.cff` + `SECURITY.md`; CI com build, QA e axe-core (THEMIS-01/03,
  BRONTES-03, IRIS-01/02).
- `sources[]`, `updatedAt` e teste de invariantes em `src/data`; aviso de escala no painel
  (DEMETER-01/05/06, THEMIS-02).
- **Critério de aceite:** CI verde com axe sem violações serious/critical; todo astro/fato com
  fonte e data; licença escolhida; QA cobre fallback de textura e perda de WebGL.

### Fase 1 — Jornada e ciência acessível
- Deep links + busca + estado restaurável (ZEUS-03); modo escala real × artístico com UA e
  tempo-luz (ZEUS-02).
- Code splitting de Three.js, texturas progressivas e fallback lazy (ZEUS-04).
- PWA offline + `og:image`/sitemap/JSON-LD (ZEUS-06 parcial).
- **Métrica:** URL restaurando estado; LCP/TTI melhoram vs. baseline; app abre offline.

### Fase 2 — Catálogo e retenção
- Planetas anões, luas icônicas, cometas, Kuiper e seção de exoplanetas com fontes (ZEUS-05).
- Linha do tempo de missões + quiz/conquistas + guia do professor (ZEUS-07).
- i18n EN/ES e comparador lado a lado.
- **Métrica:** ≥ 20 corpos no catálogo com fonte/data; tempo de sessão; adoção em sala.

### Fase 3 — Escala e comunidade
- Efemérides offline com controle de data + adaptador online opcional (THEMIS-02/DEMETER-03).
- Mapa 2D acessível, contribuições guiadas, releases SemVer e página de fontes/método.
- **Métrica:** posição aproximada por data sem API obrigatória; contribuições externas com CI.

## 5. Modernizações técnicas

1. **CI/CD e qualidade:** GitHub Actions com cache, build, QA (Chrome + axe), deploy estático e
   upload de artefatos (BRONTES-03, IRIS-02).
2. **Performance de carregamento:** `manualChunks` para Three.js; `onReady` progressivo; gerar
   fallback apenas em falha; pré-carregar Sol/Terra (BRONTES-01/02, APOLLO-03/04).
3. **Estado e URL:** hash router leve com `hashchange`/`popstate`, validando ids/índices
   (APOLLO-01, ATHENA-02).
4. **Dados como produto:** schema com fontes/datas, testes de invariantes, validação no CI
   (DEMETER-01/05).
5. **Acessibilidade contínua:** axe no CI, rótulos focáveis, foco no painel, alvos ≥44 px,
   `aria-current` (APHRODITE).
6. **Distribuição:** PWA com cache versionado, headers/CSP, `og:image`, sitemap e JSON-LD
   (BRONTES-05, IRIS-06).

## 6. Dados e conteúdo

- **Decisão humana necessária:** licença do código (THEMIS-01) e política de dados online
  (offline por padrão, adaptador opt-in) — sem isso, não avançar para efemérides/API.
- **Divergência resolvida:** `athena` sugere catálogo amplo como P1; `demeter`/`themis` lembram
  que sem fontes/datas e curadoria o catálogo vira passivo. A síntese coloca **fontes/datas e
  validação em P0**, e o catálogo ampliado em P1/P2, dependente da fundação.
- **Divergência resolvida:** `brontes`/`apollo` pedem carregamento progressivo; `athena` quer
  novos recursos. A Fase 1 inclui performance antes de catálogo grande para não piorar o mobile.
- **Fora de escopo:** backend, autenticação, analytics de terceiros, anúncios; qualquer API
  externa em runtime só como opt-in.

## 7. Riscos e trade-offs

- Fazer expansões antes da Fase 0 aumenta dívida de acessibilidade, dados sem fonte e risco
  legal.
- PWA/efemérides/i18n aumentam manutenção; faseie e meça.
- Não há dados de usuários para justificar backend; mantenha o produto estático e offline.
- **Não verificado:** demanda real, custo de tradução/curadoria, performance em aparelhos reais.

## 8. Perguntas abertas

1. Licença do código: MIT ou Apache-2.0? (decisão do autor)
2. Escala real e efemérides entram na Fase 1 ou Fase 3? (recomendo escala real na Fase 1;
   efemérides na Fase 3)
3. O produto aceita um adaptador online opt-in ou permanece 100% offline?
4. Quem revisa dados e traduções, e com que frequência?

## 9. Bloco JSON

```json eval-findings
{
  "schema": "pantheon-eval-findings/v1",
  "agent": "zeus",
  "role": "synthesis",
  "snapshot": "eval-solar-system-3d-v1",
  "summary": "Roadmap em 4 fases: P0 confiança (acessibilidade, fontes/datas, licença, CI), P1 deep links/escala real/performance/PWA, P2 catálogo e retenção, P3 efemérides e comunidade.",
  "findings": [
    {
      "id": "ZEUS-01",
      "title": "Fase 0 de confiança antes de qualquer expansão",
      "category": "product",
      "type": "gap",
      "severity": "high",
      "effort": "M",
      "evidence": ["src/styles/tokens.css:33", "src/styles/components.css", "src/scene/solar-system.js:753", "scripts/qa-smoke.mjs"],
      "proposal": "Corrigir contraste, dock mobile, teclado/foco e rótulos; adicionar LICENSE, CI com build/QA/axe e fontes/datas nos dados antes de novas features.",
      "impact": "Remove riscos de acessibilidade, credibilidade e manutenção que bloqueiam divulgação e uso escolar."
    },
    {
      "id": "ZEUS-02",
      "title": "Dados com fontes/datas, validação e modo escala real",
      "category": "data",
      "type": "data",
      "severity": "high",
      "effort": "M",
      "evidence": ["src/data/solar-system.js:233", "src/data/solar-system.js:375", "src/ui/render.js"],
      "proposal": "Adicionar sources[], updatedAt, teste de invariantes e aviso de escala no painel; oferecer modo real × artístico com UA e tempo-luz.",
      "impact": "Aumenta credibilidade científica e compreensão de escala sem perder a proposta didática."
    },
    {
      "id": "ZEUS-03",
      "title": "Deep links, busca e estado restaurável",
      "category": "product",
      "type": "expansion",
      "severity": "high",
      "effort": "M",
      "evidence": ["src/main.js:76", "src/main.js:284", "src/main.js:372", "index.html"],
      "proposal": "Sincronizar astro, modo e passo do tour com location.hash, adicionar busca e metadados og:image/sitemap, com testes de restauração.",
      "impact": "Permite compartilhar, voltar e usar em sala de aula; melhora descoberta e retorno."
    },
    {
      "id": "ZEUS-04",
      "title": "Performance de carregamento antes de ampliar o catálogo",
      "category": "performance",
      "type": "modernization",
      "severity": "medium",
      "effort": "M",
      "evidence": ["vite.config.js", "src/scene/solar-system.js:197", "src/scene/solar-system.js:427"],
      "proposal": "Separar Three.js em chunk vendor, liberar onReady com os primeiros mapas, carregar texturas externas em idle e gerar fallback procedural apenas sob falha.",
      "impact": "Cria orçamento de performance para sustentar novas texturas e corpos sem piorar o mobile."
    },
    {
      "id": "ZEUS-05",
      "title": "Catálogo ampliado com curadoria e comparador",
      "category": "content",
      "type": "expansion",
      "severity": "medium",
      "effort": "L",
      "evidence": ["src/data/solar-system.js", "src/data/solar-system.js:426", "src/styles/sections.css"],
      "proposal": "Após fontes/datas, incluir planetas anões, luas icônicas, cometas, Kuiper e exoplanetas com filtros e comparador lado a lado.",
      "impact": "Amplia profundidade e tempo de exploração, mantendo rastreabilidade científica."
    },
    {
      "id": "ZEUS-06",
      "title": "PWA offline, i18n e camadas educacionais",
      "category": "product",
      "type": "expansion",
      "severity": "medium",
      "effort": "L",
      "evidence": ["public/favicon.svg", "index.html", "src/data/solar-system.js:426"],
      "proposal": "Adicionar service worker versionado, i18n pt-BR/EN/ES, linha do tempo de missões, quiz e guia do professor em fases separadas.",
      "impact": "Torna o site instalável/offline, alcança públicos internacionais e aumenta retenção escolar."
    }
  ]
}
```
