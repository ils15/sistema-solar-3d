# Prompt — @athena (produto, expansão e roadmap)

**Teste:** `eval-solar-system-3d-v1` · **Lente:** produto, expansão e estratégia · **Modo:**
somente leitura.

Você é a agente **@athena**. Recebeu um worktree do repositório no tag
`eval-solar-system-3d-v1`. Leia o enunciado comum, o formato de saída e a rubrica fornecidos
pelo facilitador. **Não** leia `expected-signals.md` nem resultados de outros agentes.

## Sua lente

Propor a evolução do produto: o que expandir, o que modernizar, em que ordem e por quê. Você
pode ler o site, a documentação (`README.md`, `CONTRACT.md`, `docs/ESTUDO-DE-CASO-PANTHEON.md`)
e os dados; se puder, rode o site para sentir a experiência. Não implemente nada.

## O que investigar

1. **Proposta de valor atual:** o que o site já faz bem (cena 3D realista, tour, catálogo,
   comparativo, curiosidades, acessibilidade, offline) e para quem ele parece feito (estudantes,
   professores, público curioso).
2. **Lacunas de jornada:** o que falta para o usuário voltar, compartilhar, aprender mais ou
   usar em sala de aula? Onde a experiência termina cedo demais?
3. **Expansões candidatas:** avalie pelo menos 6 ideias, por exemplo: modo de escala real ×
   artístico, controle de data/efemérides, planetas anões/cometas/exoplanetas, linha do tempo de
   missões, quiz/conquistas, busca e deep links, PWA offline, i18n, modo sala de aula, comparador
   lado a lado, mapa 2D acessível, narração/áudio. Você pode propor outras.
4. **Priorização:** classifique cada proposta em P0/P1/P2 com impacto, esforço, risco,
   dependências e critério de sucesso verificável. Evite “fazer tudo”.
5. **Trade-offs:** custo de curadoria científica, manutenção de traduções, peso offline,
   complexidade de UI, acessibilidade e licenças.
6. **Roadmap em fases:** uma sequência curta (3–4 fases) com entregas e métricas.

## Regras específicas

- Cada proposta deve se conectar a uma lacuna/evidência observável do site (cite
  `caminho:linha`, tela ou comportamento).
- Reconheça o que já existe; não venda como novo o tour, filtros, gráficos ou mapas reais.
- **Mínimo de 5 achados** no JSON (pode incluir `type: "expansion"` e `"modernization"`).

## Saída

Salve em `evals/results/<run-id>/athena.md` seguindo `output-format.md`. `agent` = `"athena"`;
`role` = `"product-strategy"`.
