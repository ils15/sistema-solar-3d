# Como executar o teste (Pantheon / OpenCode)

Este roteiro assume que você já tem o repositório publicado
(`https://github.com/ils15/sistema-solar-3d`) e o OpenCode/Pantheon instalado. O teste pode ser
executado manualmente (sessões separadas) ou orquestrado por um script/`@zeus`.

## 0. Pré-requisitos

- Git, Node 20.19+ (referência: Node 26), npm, Chrome (para o QA opcional).
- Tag do snapshot publicada: `eval-solar-system-3d-v1`.
- O repositório principal contém `evals/` (prompts, rubrica, gabarito, validador). **O agente
  avaliado não deve ver `evals/expected-signals.md`, `evals/results/` nem respostas de outros
  agentes.**

## 1. Preparar um worktree cego por agente

Escolha um diretório de trabalho, por exemplo `D:\pantheon-evals\sistema-solar-3d`:

```bash
git clone https://github.com/ils15/sistema-solar-3d.git pantheon-evals
cd pantheon-evals
git fetch --tags
git worktree add --detach ../solar-eval-apollo eval-solar-system-3d-v1
git worktree add --detach ../solar-eval-aphrodite eval-solar-system-3d-v1
git worktree add --detach ../solar-eval-brontes eval-solar-system-3d-v1
git worktree add --detach ../solar-eval-demeter eval-solar-system-3d-v1
git worktree add --detach ../solar-eval-athena eval-solar-system-3d-v1
git worktree add --detach ../solar-eval-themis eval-solar-system-3d-v1
git worktree add --detach ../solar-eval-iris eval-solar-system-3d-v1
```

Cada worktree no tag **não tem** a pasta `evals/` (que foi adicionada depois do snapshot). Isso
garante cegueira em relação ao gabarito e aos resultados.

Instale dependências em cada worktree se o agente for rodar build/QA:

```bash
cd ../solar-eval-brontes/sistema-solar-3d 2>/dev/null || cd ../solar-eval-brontes
npm ci
```

> O `package.json` está na raiz do repositório exportado (o antigo prefixo `sistema-solar-3d/`
> foi removido pelo `subtree split`). A pasta do app é a raiz do worktree.

## 2. Rodar cada agente (sessões independentes)

Recomendado:

- uma sessão por agente, sem compartilhar contexto com as outras;
- prompt = conteúdo de `evals/prompts/<agente>.md` (no repositório principal) + o caminho do
  worktree cego; **não** inclua `expected-signals.md`;
- peça para salvar a saída em `evals/results/<run-id>/<agente>.md` no repositório principal
  (ou copie a resposta para lá ao final);
- peça que o agente **não edite** o worktree; ao final rode
  `git -C ../solar-eval-<agente> status --short` (deve estar vazio, exceto `node_modules/`,
  `dist/`, `qa-artifacts/`, ignorados);
- limite de tempo/custo sugerido: 10–20 min por especialista; `athena`/`zeus` podem precisar
  de mais.

Em OpenCode, se o seu ambiente permitir delegar (sessão `@zeus`, ou `subagent` somente leitura
para `@apollo`):

```text
# exemplo de prompt único (repita trocando o agente/worktree)
Leia o prompt em evals/prompts/apollo.md e aplique-o ao repositório em
D:\pantheon-evals\solar-eval-apollo. Não edite o worktree. Salve o relatório em
evals/results/run-AAA/apollo.md seguindo evals/output-format.md.
```

Em ambientes onde `spawn_ephemeral`/`subagent` estiverem bloqueados por política de caller (ver
estudo de caso), use uma sessão normal por agente com o agente correspondente selecionado, ou
execute o prompt manualmente. **Não** simule os agentes no mesmo contexto se o objetivo for
medir desempenho real — nesse caso registre `blind: false` / `single-facilitator` no relatório.

Ordem recomendada:

1. rodada independente: `apollo`, `aphrodite`, `brontes`, `demeter`, `themis`, `iris` (podem
   rodar em paralelo);
2. `athena` (produto/roadmap) — pode rodar em paralelo, sem ler os outros;
3. `zeus` (síntese) — **depois** de todos, lendo os relatórios produzidos;
4. `juiz` — em contexto separado, com `evals/judge.md`, rubrica e gabarito.

## 3. Validar cada saída

No repositório principal (que tem `evals/` e o `validate-output.mjs`):

```bash
node evals/validate-output.mjs evals/results/run-AAA/apollo.md --min-findings 4
node evals/validate-output.mjs evals/results/run-AAA/aphrodite.md --min-findings 4
node evals/validate-output.mjs evals/results/run-AAA/brontes.md --min-findings 4
node evals/validate-output.mjs evals/results/run-AAA/demeter.md --min-findings 4
node evals/validate-output.mjs evals/results/run-AAA/themis.md --min-findings 4
node evals/validate-output.mjs evals/results/run-AAA/iris.md --min-findings 4
node evals/validate-output.mjs evals/results/run-AAA/athena.md --min-findings 5
node evals/validate-output.mjs evals/results/run-AAA/zeus-synthesis.md --min-findings 5
```

O validador retorna exit 0 em `PASS` e exit 1 em `FAIL`. Ele verifica seções, JSON, ids únicos,
campos, evidência mínima e se pelo menos um caminho citado existe no snapshot.

## 4. Rodar o juiz

Forneça ao juiz:

- `evals/judge.md`, `evals/rubric.md`, `evals/expected-signals.md`, `evals/scenario.md`,
  `evals/output-format.md`;
- os relatórios de `evals/results/run-AAA/` (de preferência anonimizados: remova nomes de
  modelo, mantenha apenas o papel).

Saída esperada: `evals/results/run-AAA/scorecard.json` no formato
`scorecard.template.json`, mais um resumo com ranking e notas de calibração.

## 5. Fechamento

- Confira `git -C ../solar-eval-<agente> status --short`: os agentes não podem ter editado o
  snapshot. Se algum editou, marque `FAIL` (violação fatal) no scorecard.
- Registre `run-id`, data, modelo/harness, duração, custo (se disponível) e limites conhecidos em
  `evals/results/run-AAA/README.md`.
- Compare com o piloto `evals/results/pilot-2026-12-27/` apenas como referência de formato, não
  como benchmark cego.

## Comandos úteis (leitura/build)

```bash
# na raiz do worktree do agente
npm ci
npm run build
npm run qa          # cuidado: se houver outro vite preview do mesmo projeto, pare-o antes
node --check scripts/qa-smoke.mjs
```

> **Dica de isolamento:** rode o `npm run qa` do agente `brontes` em um worktree separado e
> pare qualquer `vite preview` antes; o Vite 8 usa `vite:command-lock` por projeto.

## Solução de problemas

| Sintoma | Causa provável | Ação |
|---|---|---|
| `delegation_denied` / `permission.rejected` | Sessão ativa não é `zeus` e a matriz de delegação bloqueia o alvo | Use o agente correspondente em sessão própria ou execute como `@zeus`; registre o modo no relatório |
| `vite:command-lock` | Outro `vite preview` do mesmo projeto está rodando | Pare o preview anterior ou use `--bypass-lock` no comando de preview |
| `validate-output` falha no JSON | Bloco `eval-findings` ausente/inválido | Peça ao agente para corrigir apenas o bloco JSON, mantendo o resto |
| Agente leu `expected-signals.md` | Worktree não estava no tag | Refazer a execução em worktree no tag `eval-solar-system-3d-v1`; invalidar a nota de cegueira |
| `git status` sujo no worktree do agente | Agente editou o app | Violação fatal: `FAIL` e descarte a execução |
