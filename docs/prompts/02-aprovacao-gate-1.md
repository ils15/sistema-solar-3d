# 02 — Gate 1: aprovação do plano

Depois de `pantheon_deepwork(action: "init")`, o plano completo (objetivos, DAG, tarefas,
critérios de aceite e premissas) foi apresentado na conversa e o usuário recebeu a pergunta
nativa abaixo.

## Pergunta (ferramenta `question`)

```json
{
  "header": "Aprovar plano",
  "question": "Aprova o plano acima e a execução da Fase 1 (scaffold + dados) seguida dos 4 workers em paralelo, revisão independente e merges locais? Nada será enviado a repositório remoto.",
  "options": [
    {
      "label": "Aprovar e iniciar (Recomendado)",
      "description": "Executa T01 e dispara os workers de cena 3D, CSS, UI e QA/docs em worktrees isolados; depois revisa, integra e roda o QA final."
    },
    {
      "label": "Solicitar ajustes",
      "description": "Informe o que mudar no escopo, pasta, stack, visual ou tarefas antes de qualquer worker iniciar."
    },
    {
      "label": "Rejeitar / cancelar",
      "description": "Nenhum worker será iniciado e o plano fica apenas registrado."
    }
  ]
}
```

## Resposta do usuário

```text
Aprovar e iniciar (Recomendado)
```

## O que a aprovação autorizou

- criar a pasta `sistema-solar-3d` e instalar dependências npm;
- executar os workers em worktrees isolados e branches `pantheon/eph/*`;
- fazer commits locais e mesclar os branches aprovados no workspace;
- **não** havia autorização para push remoto nesta etapa (o push ao GitHub veio depois, em
  pedido separado do usuário).
