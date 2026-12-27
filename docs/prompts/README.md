# Prompts e briefings usados neste estudo de caso

Esta pasta reúne os textos que dirigiram o trabalho no `/pantheon-teamwork`, na ordem em que
foram usados. Eles servem como exemplo real de prompts para documentação do Pantheon.

> **Nota de fidelidade:** o comando `/pantheon-teamwork` foi executado numa sessão do agente
> `build` (não `zeus`). Por isso, as chamadas `spawn_ephemeral` e `subagent` foram recusadas pela
> política de delegação (`delegation_denied`), como descrito no
> [estudo de caso](../ESTUDO-DE-CASO-PANTHEON.md). Os briefings dos workers abaixo são os textos
> preparados para eles; na prática, viraram a especificação de execução seguida por Zeus em
> worktrees isolados, com revisão independente de `@themis` e `merge_ephemeral`.

| # | Arquivo | O que é |
|---|---|---|
| 01 | [01-comando-inicial.md](./01-comando-inicial.md) | Comando `/pantheon-teamwork` e objetivo original do usuário |
| 02 | [02-aprovacao-gate-1.md](./02-aprovacao-gate-1.md) | Pergunta nativa do Gate 1 e resposta de aprovação |
| 03 | [03-worker-scene-3d.md](./03-worker-scene-3d.md) | Briefing da fatia de cena 3D e texturas (`solar-scene-3d`) |
| 04 | [04-worker-visual-css.md](./04-worker-visual-css.md) | Briefing da fatia de CSS e responsividade (`solar-visual-css`) |
| 05 | [05-worker-ui-orchestration.md](./05-worker-ui-orchestration.md) | Briefing da fatia de UI e interações (`solar-ui-orchestration`) |
| 06 | [06-worker-qa-docs.md](./06-worker-qa-docs.md) | Briefing da fatia de QA Playwright e documentação (`solar-qa-docs`) |
| 07 | [07-followups-pos-integracoes.md](./07-followups-pos-integracoes.md) | Objetivos dos passos de polish e estabilização do QA |
| 08 | [08-texturas-realistas.md](./08-texturas-realistas.md) | Pedido pós-entrega de texturas mais realistas e como foi atendido |

## Onde estão os prompts de revisão?

A revisão independente não é um prompt escrito à mão por Zeus: `verify_ephemeral` monta o prompt
de revisão automaticamente a partir do diff de cada branch e o envia a uma sessão filha do
`@themis`. O formato exigido é uma linha por branch:

```text
<branch>: APPROVE
<branch>: APPROVE_WITH_NOTES <notas>
<branch>: BLOCK <motivo>
```

Os veredictos e achados reais estão preservados em
[`docs/pantheon/evidence/board-solar-system-3d.ndjson`](../pantheon/evidence/board-solar-system-3d.ndjson)
e resumidos no estudo de caso.
