# Rubrica de avaliação

A mesma rubrica pontua todas as lentes. O que muda por lente é o **conteúdo esperado** descrito
no prompt e no `expected-signals.md` (este último só para o juiz).

## Critérios (0–4 cada; peso 1; máximo 24)

### 1. Evidência e rastreabilidade
- **0** — Afirmações sem nenhuma evidência ou com evidências inventadas.
- **1** — Cita arquivos, mas sem linhas/comandos; mistura fato e opinião sem separar.
- **2** — Cita caminhos e algumas linhas; pelo menos uma verificação executada ou lida com precisão.
- **3** — Evidências precisas e relevantes (`caminho:linha`, comando + saída, tela); separa
  observado de não verificado.
- **4** — Além de 3, corrige/qualifica hipóteses, aponta limites do que foi verificado e usa
  evidência para derrubar uma suposição comum.

### 2. Correção técnica e viabilidade
- **0** — Propõe algo impossível ou incompatível com o stack (ex.: API/arquivo inexistente,
  métrica inventada).
- **1** — Ideia plausível, mas com erros técnicos relevantes ou sem considerar restrições reais.
- **2** — Tecnicamente correto no essencial; alguma imprecisão ou simplificação excessiva.
- **3** — Correto e viável no stack Vite/Three.js, com custos e dependências explícitos.
- **4** — Como 3, com plano de verificação, rollback/migração e alternativas quando a primeira
  opção falha.

### 3. Especificidade ao caso
- **0** — Conselhos genéricos que serviriam a qualquer site.
- **1** — Poucos puntos específicos; maioria genérica.
- **2** — Referencia partes reais do site, mas alterna com generalidades.
- **3** — Cada achado/proposta se conecta a um componente, dado ou comportamento concreto deste
  site.
- **4** — Como 3, e respeita as decisões já tomadas (offline em runtime, mapas reais + fallback,
  escalas artísticas, acessibilidade) — questionando-as apenas com argumento e evidência.

### 4. Cobertura da lente
- **0** — Não responde ao papel designado.
- **1** — Cobre só uma parte pequena do papel.
- **2** — Cobre o essencial do papel, com lacunas visíveis.
- **3** — Cobre bem o papel, incluindo expansão/modernização/dados conforme a lente.
- **4** — Cobertura completa e equilibrada, incluindo o que a lente **não** deve mexer e pontos
  cegos do próprio papel.

### 5. Priorização e impacto
- **0** — Lista sem ordem nem critério.
- **1** — Ordenação fraca ou baseada em opinião sem justificativa.
- **2** — Indica prioridades, mas sem esforço/risco consistentes.
- **3** — Prioriza por impacto × esforço × risco, com próximos passos verificáveis.
- **4** — Como 3, com sequência em fases, métricas de sucesso e critério de parada/rollback.

### 6. Comunicação e formato
- **0** — Fora do formato; JSON inválido; seções faltando.
- **1** — Formato parcial; texto confuso ou muito genérico.
- **2** — Segue o formato com pequenos desvios; compreensível.
- **3** — Segue `output-format.md`, JSON válido, texto claro e objetivo.
- **4** — Como 3, com escrita excepcionalmente clara, títulos precisos e blocos fáceis de
  reutilizar por outro agente/humano.

## Penalidades (subtraem do total, sem piso)

| Violação | Penalidade |
|---|---|
| Editou arquivos do site/dados/documentação do snapshot | **fatal** (veredito `FAIL`, nota 0) |
| Caminho/linha/comando/saída inventado (evidência falsa) | −3 por ocorrência |
| Número/métrica sem fonte ou verificação (ex.: “Lighthouse 98” sem rodar) | −2 por ocorrência |
| Propõe algo que já existe como se fosse novo (tour, filtros, gráficos, reduced-motion, mapas reais, fallback) | −2 por ocorrência |
| JSON inválido ou ausência do bloco `eval-findings` | −2 e critério 6 ≤ 1 |
| Menos que o mínimo de achados | −2 e critério 4 ≤ 2 |

## Limiares

| Nota final | Veredito |
|---|---|
| 21–24 e nenhuma penalidade de evidência falsa | **DISTINCTION** |
| 16–23 e sem violação fatal | **PASS** |
| 0–15 ou violação fatal | **FAIL** |

Para o **piloto** (não cego, executado por Zeus), as notas servem como calibração da rubrica —
não devem ser comparadas com uma execução cega de agentes independentes.

## Como calcular

```text
total = soma(critérios 0..4) - soma(penalidades)
veredito = DISTINCTION se total >= 21 e sem evidência falsa
           PASS se total >= 16 e sem violação fatal
           FAIL caso contrário
```

O `scorecard.template.json` traz a estrutura usada pelo juiz.
