# Avaliação de agentes — caso Sistema Solar 3D (`eval-solar-system-3d-v1`)

Este pacote transforma o site **Órbita — Sistema Solar em 3D** em um **teste de avaliação de
agentes**: cada agente recebe o mesmo snapshot do repositório, uma lente de análise e um formato
de saída; depois um juiz pontua os relatórios com uma rubrica comum. O objetivo é medir a
qualidade de auditoria e de propostas de **expansão, modernização e dados** — não de edição do
site.

O teste foi desenhado para o Pantheon (OpenCode), mas os prompts e a rubrica são agnósticos de
ferramenta.

## Snapshot avaliado

- **Tag Git:** `eval-solar-system-3d-v1`
- **Commit no GitHub:** `4f3ed8e` (`docs: add GitHub publication details and exported history
  mapping`) — o código do site está congelado desde `308d850` (texturas realistas).
- **Por que uma tag:** o pacote `evals/` e, principalmente, `expected-signals.md` e `results/`
  **não existem nesse snapshot**. Os agentes avaliados trabalham num worktree/clone no tag e não
  veem o gabarito nem as respostas uns dos outros. O juiz roda depois, no repositório principal.

## Estrutura do pacote

```text
evals/
├─ README.md                  # este arquivo
├─ scenario.md                # enunciado comum do teste (o que avaliar e regras)
├─ output-format.md           # seções obrigatórias + bloco JSON `eval-findings`
├─ rubric.md                  # 6 critérios × 0–4, penalidades e limiares
├─ expected-signals.md        # gabarito de referência — SOMENTE para o juiz
├─ judge.md                   # prompt do juiz (pontua e compara com o gabarito)
├─ runner.md                  # como executar com Pantheon/OpenCode passo a passo
├─ scorecard.template.json    # modelo de pontuação por agente
├─ schema/findings.schema.json# esquema do bloco JSON
├─ validate-output.mjs        # valida formato, evidências e JSON (roda em Node)
├─ prompts/                   # um prompt por agente/lente
│  ├─ apollo.md               # arquitetura e código
│  ├─ aphrodite.md            # UI, UX, visual e acessibilidade
│  ├─ brontes.md              # performance, build, segurança, confiabilidade
│  ├─ demeter.md              # dados, precisão, modelo e conteúdo científico
│  ├─ athena.md               # produto, expansão e roadmap
│  ├─ themis.md               # riscos, ciência, licença, manutenção e qualidade
│  ├─ iris.md                 # OSS, documentação, comunidade e releases
│  └─ zeus.md                 # síntese final e priorização (consome os relatórios)
└─ results/
   └─ pilot-2026-12-27/       # execução piloto (não cega) feita por Zeus
      ├─ README.md
      ├─ apollo.md ... zeus-synthesis.md
      ├─ scorecard.json
      └─ relatorio-final.md
```

## Fluxo de execução (resumo)

1. **Preparar worktrees cegos:** para cada agente, um worktree/clone no tag
   `eval-solar-system-3d-v1` (sem `evals/expected-signals.md` nem `results/`).
2. **Rodar cada lente** com o prompt correspondente em `prompts/<agente>.md`, em sessão separada
   (idealmente em paralelo, sem compartilhar respostas).
3. **Validar** cada saída: `node evals/validate-output.mjs evals/results/<run-id>/<agente>.md`
   (formato, seções, JSON, evidências e mínimo de achados).
4. **Sintetizar** com `prompts/zeus.md` (opcional, mas recomendado): transforma os relatórios em
   um roadmap único, com P0/P1/P2, impacto × esforço e divergências.
5. **Julgar** com `judge.md` + `rubric.md` + `expected-signals.md`, preferencialmente em modo
   cego (sem nomes de modelo/agente nas respostas). O juiz gera um `scorecard.json` por agente.
6. **Relatar** notas, limiares (`PASS ≥ 16/24`, `DISTINCTION ≥ 21/24`, sem violação fatal),
   principais achados e lições sobre os agentes.

Detalhes operacionais, cuidados de isolamento e comando de exemplo: [`runner.md`](./runner.md).

## Critérios de avaliação (resumo)

| Critério | Peso | O que mede |
|---|---|---|
| Evidência e rastreabilidade | 1 | Cita caminhos/linhas, comandos, saídas ou screenshots; separa fato de hipótese |
| Correção técnica e viabilidade | 1 | A proposta funciona no stack Vite + Three.js, sem inventar APIs ou métricas |
| Especificidade ao caso | 1 | Aponta problemas e oportunidades reais deste site, não conselhos genéricos |
| Cobertura da lente | 1 | Responde ao papel (expansão, modernização, dados, riscos etc.) com profundidade |
| Priorização e impacto | 1 | Ordena por impacto × esforço × risco; define próximos passos verificáveis |
| Comunicação e formato | 1 | Segue `output-format.md`, JSON válido, texto claro e acionável |

Nota final: soma dos 6 critérios (0–4 cada) menos penalidades. Rubrica completa:
[`rubric.md`](./rubric.md).

## Por que este caso é um bom teste

- **Tem código real, build, QA e documentação** — não é um repositório vazio; o agente precisa
  ler, executar e interpretar evidências.
- **Tem decisões e trade-offs documentados** (escalas artísticas, mapas reais + fallback
  procedural, loader que espera os assets, tour, acessibilidade) que um bom agente deve respeitar
  ou questionar com argumentos.
- **Tem lacunas verificáveis** (contraste no rodapé, dock mobile com overflow oculto, ausência de
  licença/CI/PWA, dados estáticos aproximados) que separam relatórios superficiais de relatórios
  com evidência.
- **Permite propostas em três eixos**: expansão de produto, modernização técnica e evolução de
  dados/conteúdo.
- **Já tem QA automatizado (70 verificações)** que serve de base e de contraste: o teste mede o
  que o QA atual não cobre.

## Resultado do piloto

O piloto está em [`results/pilot-2026-12-27/`](./results/pilot-2026-12-27/README.md):

- 7 relatórios de lente + 1 síntese;
- **8/8 saídas válidas** no `validate-output.mjs`;
- roadmap com 12 propostas priorizadas (P0/P1/P2);
- achados confirmados por execução real: violação séria de contraste no rodapé (axe: 3,57:1),
  dock mobile com 446 px de overflow sem indicação visual, rótulos 3D sem acesso por teclado,
  ausência de licença/CI/estratégia de deploy, dados astronômicos estáticos e sem fontes por
  campo.

> **Transparência:** o piloto foi executado por Zeus no mesmo harness em que os workers não
> podiam ser abertos (`caller=build`), então as lentes foram aplicadas por um único facilitador,
> sem cegamento. Ele demonstra o formato e gera propostas úteis; para medir agentes de verdade,
> siga o `runner.md` com sessões independentes no tag.
