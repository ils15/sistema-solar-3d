# Relatório — Produto, expansão e roadmap (@athena)

## 1. Resumo executivo

O site já entrega uma experiência rara para um projeto educativo estático: cena 3D realista,
texturas reais, tour guiado, catálogo, comparativo, curiosidades, acessibilidade parcial e QA
automatizado. Para evoluir, a ordem recomendada é: **P0 — fechar dívidas de confiança**
(acessibilidade medida, fontes/datas nos dados, licença e CI); **P1 — aprofundar o produto**
(deep links/busca, modo de escala real, dados com fontes, PWA offline/i18n); **P2 — expandir
alcance** (catálogo ampliado, missões/linha do tempo, modo sala de aula/quiz, comparador).

## 2. Evidências observadas

- **Lido:** `README.md`, `CONTRACT.md`, `docs/ESTUDO-DE-CASO-PANTHEON.md`, `src/data/solar-system.js`,
  `index.html`, `src/main.js`, `src/scene/solar-system.js`.
- **Executado/observado pelo facilitador:** `npm run build` (JS 644,49 kB / gzip 165,45 kB),
  `npm run qa` (70/70), axe-core (contraste 3,57:1 no rodapé; dock mobile 446 px de overflow),
  ausência de `LICENSE`, `.github/`, PWA, busca, deep links.
- **Não verificado:** pesquisa com usuários/professores; demanda real por cada expansão.

## 3. Achados

| ID | Achado | Severidade | Evidência |
|---|---|---|---|
| ATHENA-01 | A base precisa fechar confiança antes de expandir: contraste, dock mobile, teclado nos rótulos, fontes/datas dos dados, licença e CI | high | axe/medição do dock; `src/styles/tokens.css:33`; `src/data/solar-system.js`; ausência de `LICENSE`/`.github` |
| ATHENA-02 | Jornada termina cedo: não há busca, deep link, estado restaurável nem compartilhamento de um astro/tour | high | `src/main.js:76`, `src/main.js:284`, `src/main.js:372` |
| ATHENA-03 | Dados estáticos sem modo de escala real, efemérides ou controle de data — limita uso em aula e volta do usuário | medium | `src/data/solar-system.js:163`, `src/data/solar-system.js:375` |
| ATHENA-04 | Catálogo restrito a 8 planetas: sem anões, luas icônicas, cometas, Kuiper ou exoplanetas | medium | `src/data/solar-system.js` (`PLANETS`), `src/data/solar-system.js:426` |
| ATHENA-05 | Sem camadas de retenção/educação: quiz, conquistas, linha do tempo de missões, guia do professor ou fichas | medium | `index.html`, `src/data/solar-system.js:426` |
| ATHENA-06 | Sem PWA offline instalável nem internacionalização; o site é 95% local, então o custo/benefício é alto | medium | `public/favicon.svg`, `index.html`, `package.json` |

## 4. Propostas de expansão

| Prioridade | Proposta | Impacto | Esforço | Critério de sucesso |
|---|---|---|---|---|
| **P0** | Fundação de confiança: corrigir contraste, affordance do dock, teclado/foco, fontes/datas, LICENSE e CI com axe/QA | Alto (confiança, inclusão, manutenção) | M | axe sem violações sérias; CI verde; todo dado com fonte/data; licença definida |
| **P1** | Deep links + busca + estado restaurável (`#/astro/terra`, `#/tour/3`) | Alto (compartilhar, voltar, sala de aula) | M | URL abre o mesmo estado após reload; botão voltar funciona |
| **P1** | Modo escala real × artístico + unidades UA/tempo-luz + “como calculamos” | Alto (educação, compreensão de escala) | M/L | Alternância sem perder a cena; textos explicam a compressão |
| **P1** | Dados com fontes/datas + validação + catálogo ampliado (anões, luas, cometas, Kuiper) | Alto (profundidade e credibilidade) | L | ≥ 5 corpos novos com fonte/data e filtro; testes de invariantes passam |
| **P1** | PWA offline + i18n (pt-BR/EN/ES) + metadados de compartilhamento (`og:image`) | Médio/Alto (alcance) | M | App instalável offline; troca de idioma sem reload; preview social correto |
| **P2** | Efemérides offline com controle de data | Alto (wow educativo) | L | Posições aproximadas por data com aviso de precisão; sem API obrigatória |
| **P2** | Linha do tempo de missões + modo sala de aula (quiz, guia do professor, fichas) | Alto (retenção e uso escolar) | L | Professor consegue conduzir uma aula de 15–20 min; quiz com feedback |
| **P2** | Comparador lado a lado + mapa 2D acessível | Médio (inclusão e comparação) | M | Dois astros comparados em uma tela; alternativa textual completa |

## 5. Modernizações técnicas

- CI/CD com GitHub Actions, axe-core/Lighthouse CI, matriz de navegadores e deploy estático
  (GitHub Pages/Cloudflare) — pré-requisito para divulgar.
- Code splitting de Three.js, carregamento progressivo de texturas e fallback lazy (ver
  BRONTES-01/02) para sustentar as expansões sem piorar o primeiro carregamento.
- Estado via hash/router leve e testes unitários de dados/formatação.
- Service worker versionado por build para PWA; i18n com dicionários JSON e fallback pt-BR.

## 6. Dados e conteúdo

As expansões de maior valor educativo são as que **ligam dados a uma pergunta**: “como é agora?”,
“quão longe?”, “como chegamos lá?”. Por isso, fontes/datas e modo escala real vêm antes de um
catálogo enorme. Missões e exoplanetas ampliam o público sem exigir backend.

## 7. Riscos e trade-offs

- Expandir catálogo sem curadoria científica aumenta o risco de erros; trate dados como produto
  (fonte, data, revisão).
- PWA pode servir versão antiga; versione o cache.
- i18n multiplica conteúdo e QA; comece por EN e traduza dados/fatos com revisão.
- Não fazer tudo em paralelo: P0 desbloqueia confiança; P1 gera retorno; P2 depende de P1.
- **Não verificado:** demanda de professores e alunos; custo real de tradução.

## 8. Perguntas abertas

1. O público primário é estudante do ensino fundamental/médio, professor ou curioso adulto?
2. Há apetite para um modo “dados ao vivo” opcional (API NASA/JPL) ou o produto deve permanecer
   100% offline?
3. Quem faz a curadoria científica e a tradução: autor, comunidade ou revisão por pares?

## 9. Bloco JSON

```json eval-findings
{
  "schema": "pantheon-eval-findings/v1",
  "agent": "athena",
  "role": "product-strategy",
  "snapshot": "eval-solar-system-3d-v1",
  "summary": "Produto forte e raro, mas jornada curta; roadmap recomendado: P0 confiança (acessibilidade, fontes/datas, licença, CI), P1 deep links/escala real/catálogo/PWA/i18n, P2 efemérides/missões/sala de aula.",
  "findings": [
    {
      "id": "ATHENA-01",
      "title": "Fundação de confiança antes de expandir",
      "category": "product",
      "type": "gap",
      "severity": "high",
      "effort": "M",
      "evidence": ["src/styles/tokens.css:33", "src/data/solar-system.js", "axe-core: contraste 3.57:1; dock mobile 446 px de overflow"],
      "proposal": "Executar um pacote P0 com contraste, affordance do dock, teclado/foco, fontes/datas dos dados, LICENSE e CI com axe/QA antes de novas features.",
      "impact": "Reduz riscos de acessibilidade, credibilidade e manutenção que hoje limitam divulgação e uso escolar."
    },
    {
      "id": "ATHENA-02",
      "title": "Jornada sem busca, deep links ou estado restaurável",
      "category": "product",
      "type": "expansion",
      "severity": "high",
      "effort": "M",
      "evidence": ["src/main.js:76", "src/main.js:284", "src/main.js:372"],
      "proposal": "Adicionar busca de astros e rotas em hash (#/astro/terra, #/tour/3) sincronizadas com o estado, permitindo compartilhar e voltar.",
      "impact": "Aumenta compartilhamento, retorno e uso em sala de aula; reduz abandono no mobile."
    },
    {
      "id": "ATHENA-03",
      "title": "Escala apenas artística e dados sem tempo ou efemérides",
      "category": "product",
      "type": "expansion",
      "severity": "medium",
      "effort": "L",
      "evidence": ["src/data/solar-system.js:163", "src/data/solar-system.js:375", "README.md"],
      "proposal": "Oferecer modo escala real × artístico com UA/tempo-luz e, depois, controle de data com efemérides offline aproximadas.",
      "impact": "Transforma a curiosidade visual em compreensão de escala e movimento, diferencial educativo forte."
    },
    {
      "id": "ATHENA-04",
      "title": "Catálogo restrito a oito planetas",
      "category": "content",
      "type": "expansion",
      "severity": "medium",
      "effort": "L",
      "evidence": ["src/data/solar-system.js", "src/data/solar-system.js:426"],
      "proposal": "Ampliar o catálogo com planetas anões, luas icônicas, cometas e cinturão de Kuiper, com filtros e fontes/datas por item.",
      "impact": "Atende à curiosidade por Plutão, luas oceânicas e cometas e aumenta o tempo de exploração."
    },
    {
      "id": "ATHENA-05",
      "title": "Sem camadas de retenção e uso escolar",
      "category": "product",
      "type": "expansion",
      "severity": "medium",
      "effort": "L",
      "evidence": ["index.html", "src/data/solar-system.js:426"],
      "proposal": "Criar linha do tempo de missões, quiz por astro com feedback, guia do professor e fichas imprimíveis, reutilizando dados e painel existentes.",
      "impact": "Aumenta retorno de estudantes e adoção por professores, com conteúdo reaproveitado."
    },
    {
      "id": "ATHENA-06",
      "title": "Site quase offline, sem PWA nem i18n",
      "category": "product",
      "type": "modernization",
      "severity": "medium",
      "effort": "M",
      "evidence": ["public/favicon.svg", "index.html", "package.json"],
      "proposal": "Adicionar manifest/service worker com cache versionado, i18n pt-BR/EN/ES e metadados de compartilhamento (og:image).",
      "impact": "Permite uso offline em escolas e amplia alcance internacional com custo técnico moderado."
    }
  ]
}
```
