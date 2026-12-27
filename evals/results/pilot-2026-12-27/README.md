# Piloto de avaliação — 27/12/2026

- **Teste:** `eval-solar-system-3d-v1`
- **Snapshot:** tag `eval-solar-system-3d-v1` (GitHub `4f3ed8e`; site congelado em `308d850`)
- **Modo:** piloto **não cego**, executado por um único facilitador (Zeus) no mesmo harness em
  que a delegação para workers independentes estava bloqueada (`caller=build`).
- **Objetivo:** validar o pacote `evals/` (formato, validador, rubrica, prompts), gerar um
  exemplo completo de saída e produzir propostas reais de expansão/modernização/dados.
- **Limite importante:** as lentes foram aplicadas pelo mesmo facilitador; os relatórios não
  medem desempenho de agentes independentes. Para um benchmark cego, siga
  [`../../runner.md`](../../runner.md) com worktrees no tag e um juiz separado.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `apollo.md` | Arquitetura e código (5 achados) |
| `aphrodite.md` | UI/UX/visual/acessibilidade (6 achados, com axe-core e medição do dock) |
| `brontes.md` | Performance/build/segurança/confiabilidade (6 achados) |
| `demeter.md` | Dados/precisão/conteúdo científico (6 achados) |
| `athena.md` | Produto, expansão e roadmap (6 achados) |
| `themis.md` | Riscos, conformidade, ciência e manutenção (6 achados) |
| `iris.md` | OSS, documentação, comunidade e releases (6 achados) |
| `zeus-synthesis.md` | Síntese e roadmap em fases (6 achados) |
| `scorecard.json` | Pontuação do piloto (rubrica de 24 pontos; `blind: false`) |
| `axe-audit.json` | Saída bruta do axe-core em desktop e mobile |
| `relatorio-final.md` | Relatório consolidado com roadmap, métricas e limitações |

## Validação

As 8 saídas passaram no validador:

```text
[eval-validate] PASS — apollo.md            achados=5 (mín 4), caminhos locais=8,  ausentes=0, palavras=1138
[eval-validate] PASS — aphrodite.md         achados=6 (mín 4), caminhos locais=13, ausentes=0, palavras=1243
[eval-validate] PASS — brontes.md           achados=6 (mín 4), caminhos locais=12, ausentes=0, palavras=1293
[eval-validate] PASS — demeter.md           achados=6 (mín 4), caminhos locais=9,  ausentes=0, palavras=1310
[eval-validate] PASS — athena.md            achados=6 (mín 5), caminhos locais=11, ausentes=0, palavras=1255
[eval-validate] PASS — themis.md            achados=6 (mín 4), caminhos locais=15, ausentes=0, palavras=1208
[eval-validate] PASS — iris.md              achados=6 (mín 4), caminhos locais=13, ausentes=0, palavras=1094
[eval-validate] PASS — zeus-synthesis.md    achados=6 (mín 5), caminhos locais=15, ausentes=0, palavras=1287
```

Comando (a partir da raiz do app):

```bash
for f in apollo aphrodite brontes demeter athena themis iris zeus-synthesis; do
  min=4; case "$f" in athena|zeus-synthesis) min=5;; esac
  node evals/validate-output.mjs "evals/results/pilot-2026-12-27/$f.md" --min-findings "$min" || exit 1
done
```

## Evidência de runtime (axe-core)

Executado com `@axe-core/playwright` em Chrome headless contra o preview local
(`http://localhost:4173`), com o painel da Terra aberto, em 1440×900 e 390×844:

```json
{
  "desktop": {
    "violations": [{ "id": "color-contrast", "impact": "serious", "nodes": 2,
      "targets": [".site-footer__credit", "#year"], "ratio": "3.57:1" }],
    "passes": 47,
    "dock": { "scrollWidth": 881, "clientWidth": 881, "overflowPx": 0 }
  },
  "mobile": {
    "violations": [{ "id": "color-contrast", "impact": "serious", "nodes": 2,
      "targets": [".site-footer__credit", "#year"], "ratio": "3.57:1" }],
    "passes": 47,
    "dock": { "scrollWidth": 818, "clientWidth": 372, "overflowPx": 446 }
  }
}
```

Saída completa em `axe-audit.json`.

## Resultado resumido

| Agente | Validador | Nota | Veredito |
|---|---|---|---|
| aphrodite | PASS | 23/24 | DISTINCTION |
| zeus (síntese) | PASS | 23/24 | DISTINCTION |
| brontes | PASS | 22/24 | DISTINCTION |
| athena | PASS | 22/24 | DISTINCTION |
| themis | PASS | 22/24 | DISTINCTION |
| demeter | PASS | 21/24 | DISTINCTION |
| apollo | PASS | 20/24 | PASS |
| iris | PASS | 20/24 | PASS |

Ver [`relatorio-final.md`](./relatorio-final.md) para o roadmap consolidado e as limitações.
