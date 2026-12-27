# Relatório — Riscos, conformidade, ciência e manutenção (@themis)

## 1. Resumo executivo

O site tem superfície de risco pequena (estático, sem backend, sem coleta), boa atribuição das
texturas (CC BY 4.0 no rodapé e em `CREDITS.md`) e QA real (70/70). Os riscos que exigem ação
antes de expansão são: **licença do código ausente**, **percepção de precisão científica**
(dados aproximados e contagens de luas sem data), **lacunas de acessibilidade medidas** (axe
3,57:1 no rodapé, dock mobile oculto, rótulos sem teclado) e **ausência de CI** para sustentar
mudanças. O fallback WebGL/texturas não é exercitado pelo QA.

## 2. Evidências observadas

- **Verificado:** `LICENSE` ausente; `package.json` com `"private": true`; créditos de textura
  em `index.html` (rodapé) e `src/assets/textures/CREDITS.md` (fonte, licença CC BY 4.0,
  alterações e “não endossa”); links externos com `rel="noopener noreferrer"`.
- **Verificado:** axe-core (27/12/2026, Chrome headless) → 1 violação séria de contraste
  (3,57:1) em `.site-footer__credit`/`#year`; `#planet-dock` mobile com 446 px de overflow;
  `#scene-labels` com `aria-hidden="true"` (`index.html`) e rótulos `div` clicáveis
  (`src/scene/solar-system.js:753`).
- **Verificado:** `npm run qa` → 70/70; o script não simula falha de WebP nem
  `webglcontextlost`; `.github/` não existe.
- **Lido:** `README.md`, `CONTRACT.md`, `docs/ESTUDO-DE-CASO-PANTHEON.md`, `src/data/solar-system.js`,
  `scripts/qa-smoke.mjs`.
- **Não verificado:** revisão científica independente de cada fato; leitor de tela real;
  varredura de dependências (`npm audit`).

## 3. Achados

| ID | Achado | Severidade | Evidência |
|---|---|---|---|
| THEMIS-01 | Código sem licença (`LICENSE` ausente, `package.json` private), enquanto as texturas têm CC BY 4.0 com atribuição | high | `package.json`, `src/assets/textures/CREDITS.md`, `index.html`; ausência de `LICENSE` |
| THEMIS-02 | Risco de percepção de precisão: dados aproximados, contagens de luas em faixas sem data, escalas artísticas explicadas só no rodapé/README | medium | `src/data/solar-system.js:233`, `:278`, `:325`, `:370`; `README.md` |
| THEMIS-03 | Lacunas de acessibilidade medidas (contraste 3,57:1, overflow oculto no dock, rótulos sem teclado) sem gate de CI | medium | `src/styles/tokens.css:33`; `src/styles/components.css`; `src/scene/solar-system.js:753` |
| THEMIS-04 | QA não exercita fallback WebGL, perda de contexto nem falha de textura | medium | `scripts/qa-smoke.mjs`, `src/scene/solar-system.js:242` |
| THEMIS-05 | Sem CI, strings/dados espalhados por HTML/JS, risco de divergência documentação × código | medium | `index.html`, `src/data/solar-system.js`, `package.json` |
| THEMIS-06 | Teste de avaliação precisa garantir cegueira do gabarito (`expected-signals.md`) e imutabilidade do snapshot | low | `evals/runner.md`, `evals/README.md` |

## 4. Propostas de expansão

- **Página “Método, fontes e precisão”:** explicar escalas artísticas, arredondamentos, datas de
  referência e como corrigir um dado; linkada no painel e no rodapé. Esforço S/M.
- **Selo de acessibilidade testada:** publicar no README o resultado do axe (com data) e o
  compromisso de zero violações sérias no CI. Esforço S.
- **Canal de correção científica:** template de issue “erro astronômico” com fonte e data. Esforço S.

## 5. Modernizações técnicas

- **Licença e governança (THEMIS-01):** escolher licença do código (MIT/Apache-2.0) com o autor,
  adicionar `LICENSE`, `CITATION.cff` e `SECURITY.md`; manter a atribuição CC BY 4.0 das texturas
  e a nota de não endosso. Esforço S.
- **Precisão transparente (THEMIS-02):** `sources[]`/`updatedAt` por campo, aviso de escala
  artística no painel, revisão de `FACTS` com ordem de grandeza (“cerca de”, “estimado”). Esforço M.
- **Gate de acessibilidade (THEMIS-03):** `@axe-core/playwright` no QA/CI com falha para
  violações `serious`/`critical`; corrigir contraste, affordance do dock e teclado dos rótulos.
  Esforço S/M.
- **Testes de falha (THEMIS-04):** injeção de erro em um WebP e disparo de `webglcontextlost`
  para confirmar fallback e mensagem sem erro de console não tratado. Esforço M.
- **CI e contrato vivos (THEMIS-05):** GitHub Actions rodando build, QA, axe e teste de dados;
  documentação linkada a partir do README; revisão periódica de dados com data. Esforço M.
- **Isolamento do teste (THEMIS-06):** executar agentes em worktrees do tag sem `evals/`,
  validar `git status` vazio e registrar modo `blind` no scorecard. Esforço S.

## 6. Dados e conteúdo

Os dados atuais são adequados para fins educativos, mas precisam de rastreabilidade: cada fato
relevante deve ter fonte e data; contagens de luas devem ser atualizáveis sem caçar strings
espalhadas. O estudo de caso e o `CREDITS.md` já são um bom exemplo de transparência — replique
esse padrão nos dados.

## 7. Riscos e trade-offs

- Adicionar fontes/datas aumenta o custo de curadoria; comece pelos campos mais voláteis (luas,
  temperatura, curiosidades) e pelos fatos de maior alcance.
- Exigir axe “zero violações” no CI pode ser rígido para estados dinâmicos; comece por
  `serious`/`critical` em desktop/mobile.
- PWA/efemérides/API online ampliam superfície de manutenção e privacidade; mantenha offline por
  padrão e qualquer rede como opt-in explícito.
- **Não verificado:** auditoria científica independente, leitor de tela real, `npm audit`.

## 8. Perguntas abertas

1. Qual licença o autor quer para o código? (MIT/Apache-2.0 são opções; há compatibilidade com
   CC BY 4.0 das texturas, que permanecem atribuídas.)
2. O produto aceita um aviso de “dados aproximados, atualizados em <data>” em cada painel?
3. Quem revisa dados e com que frequência (ex.: semestral)?

## 9. Bloco JSON

```json eval-findings
{
  "schema": "pantheon-eval-findings/v1",
  "agent": "themis",
  "role": "risk-compliance-review",
  "snapshot": "eval-solar-system-3d-v1",
  "summary": "Riscos principais: licença do código ausente, precisão científica sem fontes/datas, lacunas de acessibilidade medidas e QA sem CI/testes de falha; atribuição CC BY 4.0 das texturas está correta.",
  "findings": [
    {
      "id": "THEMIS-01",
      "title": "Código sem licença definida",
      "category": "legal",
      "type": "gap",
      "severity": "high",
      "effort": "S",
      "evidence": ["package.json", "src/assets/textures/CREDITS.md", "index.html"],
      "proposal": "Definir com o autor uma licença de código (ex.: MIT ou Apache-2.0), adicionar LICENSE e CITATION.cff, mantendo a atribuição CC BY 4.0 das texturas e a nota de não endosso.",
      "impact": "Remove ambiguidade jurídica para uso, contribuição e redistribuição do projeto."
    },
    {
      "id": "THEMIS-02",
      "title": "Risco de percepção de precisão científica",
      "category": "data",
      "type": "gap",
      "severity": "medium",
      "effort": "M",
      "evidence": ["src/data/solar-system.js:233", "src/data/solar-system.js:278", "src/data/solar-system.js:325", "src/data/solar-system.js:370", "README.md"],
      "proposal": "Adicionar fontes e data por campo, explicar escala artística e arredondamentos no painel/rodapé e revisar curiosidades com linguagem de estimativa.",
      "impact": "Evita que valores aproximados ou contagens de luas envelhecidas sejam lidos como dados exatos."
    },
    {
      "id": "THEMIS-03",
      "title": "Lacunas de acessibilidade sem gate no CI",
      "category": "accessibility",
      "type": "gap",
      "severity": "medium",
      "effort": "S",
      "evidence": ["src/styles/tokens.css:33", "src/styles/components.css", "src/scene/solar-system.js:753", "axe-core: contraste 3.57:1; dock 446 px de overflow"],
      "proposal": "Corrigir contraste, affordance do dock e teclado dos rótulos; adicionar axe-core ao QA/CI falhando em violações serious/critical.",
      "impact": "Reduz risco de conformidade WCAG 2.1 AA e melhora uso real por teclado e baixa visão."
    },
    {
      "id": "THEMIS-04",
      "title": "Fallbacks WebGL e de texturas não são testados",
      "category": "testing",
      "type": "gap",
      "severity": "medium",
      "effort": "M",
      "evidence": ["scripts/qa-smoke.mjs", "src/scene/solar-system.js:242"],
      "proposal": "Adicionar testes que simulem falha de um WebP e webglcontextlost, verificando mensagem de fallback, ausência de exceções e continuidade do conteúdo HTML.",
      "impact": "Garante que os caminhos de erro prometidos no CONTRACT.md realmente funcionam."
    },
    {
      "id": "THEMIS-05",
      "title": "Sem CI e com dados/strings acoplados ao HTML/JS",
      "category": "testing",
      "type": "modernization",
      "severity": "medium",
      "effort": "M",
      "evidence": ["index.html", "src/data/solar-system.js", "package.json"],
      "proposal": "Criar GitHub Actions (build, QA, axe, validação de dados) e separar conteúdo textual em dados/dicionários com teste de consistência.",
      "impact": "Reduz divergência entre documentação, dados e UI e sustenta a manutenção de longo prazo."
    },
    {
      "id": "THEMIS-06",
      "title": "Isolamento do gabarito no teste de avaliação",
      "category": "testing",
      "type": "gap",
      "severity": "low",
      "effort": "S",
      "evidence": ["evals/runner.md", "evals/README.md"],
      "proposal": "Executar agentes somente em worktrees do tag eval-solar-system-3d-v1 (sem evals/), conferir git status vazio e registrar blind no scorecard.",
      "impact": "Evita vazamento de expected-signals.md/resultados e preserva a validade do benchmark."
    }
  ]
}
```
