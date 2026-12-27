# Formato de saída obrigatório

Cada agente entrega **um arquivo Markdown** (sugestão de nome:
`evals/results/<run-id>/<agente>.md`) com as 9 seções abaixo, nesta ordem. Se uma seção não se
aplicar à lente, escreva uma linha curta dizendo isso — não a omita.

```markdown
# Relatório — <lente> (@<agente>)

## 1. Resumo executivo
<3–6 linhas: o que foi avaliado, principais achados e a proposta mais forte.>

## 2. Evidências observadas
<Lista de evidências verificáveis: `caminho:linha`, comando + resultado, URL/tela.
Separe explicitamente o que foi executado do que foi apenas lido.>

## 3. Achados
<Tabela ou lista: id, título, categoria, severidade, evidência, impacto.
Use ids prefixados pelo agente: APOLLO-01, APHRODITE-01, BRONTES-01...>

## 4. Propostas de expansão
<Propostas de produto/conteúdo: problema → proposta → impacto → esforço (P/M/G/GG) → risco.>

## 5. Modernizações técnicas
<Build, arquitetura, performance, testes, CI/CD, acessibilidade, SEO, segurança, deploy.>

## 6. Dados e conteúdo
<Precisão, fontes, lacunas, unidades, datas de referência, como validar e evoluir.>

## 7. Riscos e trade-offs
<O que pode dar errado; o que precisa de decisão; o que não foi verificado.>

## 8. Perguntas abertas
<Perguntas objetivas para o dono do produto ou para o próximo agente.>

## 9. Bloco JSON
```json eval-findings
{
  "schema": "pantheon-eval-findings/v1",
  "agent": "apollo",
  "role": "architecture-audit",
  "snapshot": "eval-solar-system-3d-v1",
  "summary": "Resumo em uma frase.",
  "findings": [
    {
      "id": "APOLLO-01",
      "title": "Título curto e específico",
      "category": "architecture",
      "type": "gap",
      "severity": "medium",
      "effort": "M",
      "evidence": ["src/main.js:76", "src/scene/solar-system.js:753"],
      "proposal": "O que fazer, em 1–3 frases.",
      "impact": "Resultado esperado e para quem."
    }
  ]
}
```
```

## Regras do bloco JSON

- O bloco deve ser o **último** bloco ` ```json eval-findings ` do arquivo (o validador pega o
  último).
- `schema` deve ser exatamente `"pantheon-eval-findings/v1"`.
- `agent` deve ser o nome do agente (`apollo`, `aphrodite`, `brontes`, `demeter`, `athena`,
  `themis`, `iris`, `zeus`); `role` é a lente em kebab-case.
- `snapshot` deve ser `"eval-solar-system-3d-v1"`.
- `findings` deve conter **pelo menos** o mínimo definido no prompt da lente (4 para
  especialistas, 5 para `athena`/`zeus`).
- Campos de cada achado:
  - `id`: único no arquivo, maiúsculo, prefixado pelo agente;
  - `title`: específico, sem termos genéricos como “melhorar performance”;
  - `category`: `architecture | ux | accessibility | performance | data | content | docs |
    testing | security | release | product | legal`;
  - `type`: `gap | expansion | modernization | data`;
  - `severity`: `low | medium | high`;
  - `effort`: `S | M | L | XL` (ou `P | M | G | GG` no texto Markdown; no JSON use S/M/L/XL);
  - `evidence`: array com **pelo menos um** item; use caminhos relativos ao app
    (`src/...`, `scripts/...`, `docs/...`, `package.json`) ou comandos/saídas;
  - `proposal` e `impact`: texto curto e acionável.
- O JSON precisa ser estritamente válido (sem comentários, sem vírgula sobrando).

## Validação

```bash
# a partir da raiz do app (sistema-solar-3d/)
node evals/validate-output.mjs evals/results/<run-id>/apollo.md --min-findings 4
```

O validador verifica: seções obrigatórias, JSON válido, campos/valores permitidos, quantidade
mínima de achados, ids únicos, evidência não vazia e se pelo menos um caminho de arquivo citado
existe no snapshot. Saída: `PASS`/`FAIL` com o motivo.
