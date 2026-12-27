# Relatório — Arquitetura e código (@apollo)

## 1. Resumo executivo

O código tem boa separação por fatias (`data`, `scene`, `ui`, `styles`, `scripts`) e um contrato
explícito em `CONTRACT.md`, com controller de cena estável e fallback WebGL. As principais
oportunidades estruturais são: transformar o estado da UI em algo restaurável/compartilhável
(deep links), tirar os rótulos 3D da condição de “div com clique” para uma camada acessível,
evitar gerar/descartar texturas procedurais desnecessariamente e carregar assets sob demanda.
A cena merece continuar isolada da UI; o contrato ajuda, mas falta validação automatizada.

## 2. Evidências observadas

- **Lido:** `src/main.js` (estado em `:76`, `initScene` em `:206`, `openBody` em `:284`,
  `startTour` em `:372`, `handleKeydown` em `:421`), `src/scene/solar-system.js`,
  `src/ui/render.js`, `src/data/solar-system.js`, `CONTRACT.md`, `scripts/qa-smoke.mjs`.
- **Executado:** `npm run build` → 26 módulos, JS 644,49 kB (gzip 165,45 kB), CSS 59,60 kB;
  `npm run qa` → 70/70 PASS; `node --check` nos arquivos-fonte.
- **Sem execução:** perfil de CPU/GPU em dispositivo físico e teste de memória de longa duração
  (`dispose` cíclico). Não verificado.

## 3. Achados

| ID | Achado | Severidade | Evidência |
|---|---|---|---|
| APOLLO-01 | Estado da UI sem deep link nem persistência: astro selecionado, modo exploração e passo do tour vivem só em memória; reload/voltar perde tudo e não há URL compartilhável | medium | `src/main.js:76`, `src/main.js:284`, `src/main.js:372`; ausência de `location.hash`/`history`/`localStorage` |
| APOLLO-02 | Rótulos 3D são `div` com listener de clique e o contêiner é `aria-hidden="true"`; a única alternativa por teclado é o dock, sem relação semântica com a cena | medium | `src/scene/solar-system.js:753`, `src/scene/solar-system.js:767`, `index.html` (`#scene-labels`) |
| APOLLO-03 | Fallback procedural é sempre gerado de forma síncrona para todos os astros antes dos WebP e descartado quando o mapa real chega | medium | `src/scene/solar-system.js:427`, `src/scene/solar-system.js:649` |
| APOLLO-04 | Os 12 mapas reais são enfileirados na construção para todos os corpos; o loader só libera depois de todos assentarem (watchdog 6 s) | medium | `src/scene/solar-system.js:197`, `src/scene/solar-system.js:242`, `src/scene/solar-system.js:815` |
| APOLLO-05 | `CONTRACT.md` não tem verificação automatizada; nada impede que um refactor quebre IDs, classes ou o formato dos dados sem o QA perceber | low | `CONTRACT.md`, `scripts/qa-smoke.mjs` |

## 4. Propostas de expansão

- **Deep links e estado restaurável (APOLLO-01):** `#/astro/terra`, `#/tour/3`, `#/explorar`;
  `hashchange`/`popstate` sincronizam `state` e cena. Habilita compartilhar, voltar do tour e
  links de sala de aula. Esforço M.
- **Catálogo de corpos orientado a dados:** transformar o modelo em `bodies[]` com `type`
  (`star`, `planet`, `dwarf-planet`, `moon`, `comet`) e `parentId`, permitindo plugar planetas
  anões e luas sem tocar na cena. Esforço M/L.
- **Modo apresentação/embed:** parâmetro para esconder UI e fixar um astro, útil para aulas e
  incorporação em LMS. Esforço S.

## 5. Modernizações técnicas

- **Camada acessível de rótulos (APOLLO-02):** manter os rótulos visuais, mas renderizar botões
  reais (ou lista sincronizada) com `tabindex`, `aria-label`, foco e atalhos; o dock já cobre
  parte disso e pode se tornar a fonte de navegação espacial. Esforço M.
- **Fallback preguiçoso (APOLLO-03):** só criar a textura procedural quando o carregamento do
  WebP falhar ou enquanto o mapa real não chega, com cache por tipo; reduz CPU/GC no primeiro
  carregamento. Esforço M.
- **Carregamento progressivo (APOLLO-04):** priorizar Sol/Terra/planetas internos e adiar Urano/
  Netuno até a câmera se aproximar, com `requestIdleCallback`; o `onReady` pode ocorrer com os
  primeiros mapas e os demais chegarem em seguida. Esforço M.
- **Contrato testável (APOLLO-05):** testes de fumaça em Node para `render.js` e para invariantes
  de `solar-system.js` (9 astros, ids únicos, `TOUR_IDS`, `STAT_LABELS`, seções do HTML);
  opcionalmente JSDoc + `tsc --checkJs` para tipar o contrato sem reescrever. Esforço S.

## 6. Dados e conteúdo

O modelo atual (`SUN`, `PLANETS`, `BODIES`, `FACTS`) atende bem ao site, mas mistura
apresentação (`stats` como string), números (`metrics`) e cena (`scene`). Uma evolução natural é
um schema com `sources[]`, `updatedAt`, `aliases` e `i18n`, mantendo `scene` como camada de
visualização separada. A UI `src/ui/render.js` é pura e já concentra a renderização — bom lugar
para testar formatação e percentuais.

## 7. Riscos e trade-offs

- Deep links aumentam a superfície de estado (precisa validar ids/índices e não quebrar SEO).
- Fallback lazy pode atrasar a primeira pintura em falha de rede local; teste o caminho de erro.
- Carregamento progressivo aumenta a complexidade do `onReady`; preserve o watchdog e o
  fallback WebGL.
- Camada acessível de rótulos pode duplicar navegação com o dock; escolha um padrão e teste
  teclado em mobile.
- **Não verificado:** custo real de memória/CPU em mobile e comportamento de `dispose` repetido.

## 8. Perguntas abertas

1. Deep links devem preservar também a posição da câmera ou só o astro/modo?
2. O fallback procedural deve continuar existindo para todos os astros ou só para falha real?
3. Qual o limite de complexidade aceitável para a cena sem passar a usar Web Workers/OffscreenCanvas?

## 9. Bloco JSON

```json eval-findings
{
  "schema": "pantheon-eval-findings/v1",
  "agent": "apollo",
  "role": "architecture-audit",
  "snapshot": "eval-solar-system-3d-v1",
  "summary": "Arquitetura separada por fatias e contrato claro; faltam deep links, rótulos 3D acessíveis, fallback lazy e validação automatizada do contrato.",
  "findings": [
    {
      "id": "APOLLO-01",
      "title": "Estado da UI sem deep link nem persistência",
      "category": "architecture",
      "type": "modernization",
      "severity": "medium",
      "effort": "M",
      "evidence": ["src/main.js:76", "src/main.js:284", "src/main.js:372"],
      "proposal": "Sincronizar astro selecionado, modo e passo do tour com location.hash e eventos hashchange/popstate, permitindo links compartilháveis e restauração após reload.",
      "impact": "Usuários e professores podem compartilhar exatamente o que estão vendo e o botão voltar funciona."
    },
    {
      "id": "APOLLO-02",
      "title": "Rótulos 3D sem camada acessível",
      "category": "accessibility",
      "type": "gap",
      "severity": "medium",
      "effort": "M",
      "evidence": ["src/scene/solar-system.js:753", "src/scene/solar-system.js:767", "index.html"],
      "proposal": "Criar rótulos como botões focáveis (ou lista sincronizada) com foco visível, aria-label e atalhos, mantendo o dock como navegação espacial e evitando duplicidade.",
      "impact": "Pessoas que navegam por teclado/leitores de tela conseguem focar astros diretamente na cena."
    },
    {
      "id": "APOLLO-03",
      "title": "Fallback procedural sempre gerado e descartado",
      "category": "performance",
      "type": "modernization",
      "severity": "medium",
      "effort": "M",
      "evidence": ["src/scene/solar-system.js:427", "src/scene/solar-system.js:649"],
      "proposal": "Gerar a textura procedural sob demanda apenas se o WebP falhar (ou enquanto carrega), com cache por tipo, em vez de criá-la para todos os astros e descartá-la em seguida.",
      "impact": "Menos CPU e lixo no primeiro carregamento, especialmente em celulares."
    },
    {
      "id": "APOLLO-04",
      "title": "Carregamento de todas as texturas na construção, sem progressividade",
      "category": "performance",
      "type": "modernization",
      "severity": "medium",
      "effort": "M",
      "evidence": ["src/scene/solar-system.js:197", "src/scene/solar-system.js:242", "src/scene/solar-system.js:815"],
      "proposal": "Priorizar os mapas dos astros iniciais e carregar os demais sob demanda (aproximação/idle), liberando onReady antes e mantendo watchdog e fallback para falhas.",
      "impact": "Primeiro frame útil mais rápido em redes lentas e menor tráfego inicial."
    },
    {
      "id": "APOLLO-05",
      "title": "Contrato sem verificação automatizada",
      "category": "testing",
      "type": "gap",
      "severity": "low",
      "effort": "S",
      "evidence": ["CONTRACT.md", "scripts/qa-smoke.mjs", "src/ui/render.js"],
      "proposal": "Adicionar testes Node para invariantes dos dados (9 astros, ids únicos, TOUR_IDS, STAT_LABELS) e para o HTML (IDs obrigatórios), além de JSDoc/checkJs no controller.",
      "impact": "Refatorações deixam de quebrar silenciosamente o contrato e a tipagem passa a ajudar a UI."
    }
  ]
}
```
