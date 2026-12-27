# Relatório — UI, UX, visual e acessibilidade (@aphrodite)

## 1. Resumo executivo

Visualmente o site é forte: tema cósmico coerente, hierarquia clara, hero editorial sem rótulos
por cima do texto, cena com texturas reais, painel em bottom sheet no mobile e boa resposta a
`prefers-reduced-motion`. As lacunas mais importantes são de acessibilidade e descoberta:
contraste insuficiente no crédito do rodapé (3,57:1), dock mobile com 446 px de overflow sem
indicação visual, rótulos 3D sem teclado e falta de gestão de foco/`aria-live` no painel.

## 2. Evidências observadas

- **Executado (27/12/2026):** `axe-core` (`@axe-core/playwright`, tags WCAG 2.0/2.1 A/AA +
  best-practice) em Chrome headless, preview local `http://localhost:4173`, página carregada e
  painel da Terra aberto:
  - desktop 1440×900 e mobile 390×844 → **1 violação `color-contrast` (serious), 2 nós**:
    `.site-footer__credit` e `#year`; cor `#5b6585` sobre `#020308` = **3,57:1**, fonte
    12,16 px normal (mínimo 4,5:1); **47 regras passam**, 1 incompleta.
  - `#planet-dock` no mobile: `scrollWidth 818` × `clientWidth 372` → **446 px de overflow**;
    no desktop 881×881 (sem overflow). Saída completa em `axe-audit.json` desta pasta.
- **Lido:** `index.html`, `src/styles/tokens.css`, `src/styles/components.css`,
  `src/styles/responsive.css`, `src/styles/layout.css`, `src/main.js`,
  `src/scene/solar-system.js`.
- **Observado em screenshots:** hero desktop/mobile, Terra focada, tour no Sol, menu mobile,
  catálogo, comparativo, curiosidades e rodapé (`docs/evidence/screenshots/`).
- **Não executado:** leitor de tela real (NVDA/VoiceOver), zoom 200/400%, contraste em todos os
  estados de hover/foco e teste com pessoas.

## 3. Achados

| ID | Achado | Severidade | Evidência |
|---|---|---|---|
| APHRODITE-01 | Crédito do rodapé com contraste 3,57:1 (token `--ink-faint: #5b6585` em `#020308`, 12,16 px) | high | `src/styles/tokens.css:33`, `src/styles/layout.css`; axe `color-contrast` (2 nós) |
| APHRODITE-02 | Dock mobile com 446 px de overflow horizontal, `scrollbar-width: none` e nenhuma pista de que há mais astros | high | `src/styles/components.css`, `src/styles/responsive.css`; medição 818×372 |
| APHRODITE-03 | Rótulos 3D são `div` com clique e `#scene-labels` tem `aria-hidden="true"`: não recebem foco nem são anunciados | medium | `src/scene/solar-system.js:753`, `src/scene/solar-system.js:767`, `index.html` |
| APHRODITE-04 | Foco não é movido para o painel ao abrir nem devolvido ao fechar; `aria-live="polite"` no painel inteiro anuncia blocos longos a cada troca | medium | `index.html` (`#info-panel`), `src/main.js:284` |
| APHRODITE-05 | Cards do catálogo usam ilustrações CSS estilizadas enquanto a cena usa mapas reais: identidade visual diverge entre card e astro focado | medium | `src/styles/sections.css`, `src/assets/textures/` |
| APHRODITE-06 | Alvos de toque de 34–36 px em controles mobile e ausência de `aria-current` na navegação | low | `src/styles/responsive.css`, `index.html` |

## 4. Propostas de expansão

- **Modo acessível 2D/tabela:** alternativa ao canvas com lista navegável de astros, dados e
  descrição textual; útil para leitores de tela, baixa visão e testes. Esforço M.
- **Busca e seletor pesquisável de astros:** substitui/complementa o dock longo no mobile
  (busca por nome + chips de categoria), reduzindo o overflow e ajudando quem não conhece os
  nomes. Esforço S/M.
- **Tour com capítulos e deep link (`#/tour/3`):** permite voltar, compartilhar e retomar;
  combina com APOLLO-01. Esforço M.
- **Comparador lado a lado:** dois astros com dados e mini-cena, útil para aula. Esforço M/L.
- **Onboarding de primeira visita:** dica curta de “arraste, role, clique” (já existe
  `.scene-hint` na exploração) e estado vazio do painel. Esforço S.

## 5. Modernizações técnicas

- **Contraste (APHRODITE-01):** clarear `--ink-faint` para ≥4,5:1 (ex.: `#8892b3`/`--ink-muted`)
  ou aumentar tamanho/peso do crédito; adicionar axe-core ao CI para impedir regressão. S.
- **Dock mobile (APHRODITE-02):** mostrar fade lateral + rolagem com snap e/ou botão “mais
  astros”, ou trocar por dropdown no mobile; testar descoberta com 5 pessoas. S/M.
- **Rótulos acessíveis (APHRODITE-03):** botões reais com foco, `aria-label` (“Focar Terra”) e
  navegação por setas; manter `tabindex` apenas nos rótulos visíveis. M.
- **Gestão de foco (APHRODITE-04):** ao abrir o painel, focar o título ou o botão fechar; ao
  fechar, devolver ao dock/botão de origem; restringir `aria-live` ao resumo do astro. S/M.
- **Alvos de toque e navegação (APHRODITE-06):** elevar para 44×44 px onde couber e marcar
  `aria-current="page"`/`"location"` no link da seção ativa. S.

## 6. Dados e conteúdo

Nomes e rótulos estão claros e em pt-BR; números usam `Intl.NumberFormat`. Falta indicar
visualmente a data/fonte dos dados no painel (ex.: “aproximado, NASA, 2026”) e explicar a escala
artística no próprio painel do astro, não só no rodapé. Cards poderiam exibir a mesma paleta
real do mapa (ver APHRODITE-05).

## 7. Riscos e trade-offs

- Clarear o crédito do rodapé pode reduzir a hierarquia visual; ajuste só o contraste mínimo.
- Rótulos focáveis aumentam o número de paradas de Tab; use roving tabindex/setas para não
  sobrecarregar.
- Miniaturas reais nos cards aumentam o peso inicial; gere miniaturas WebP pequenas ou reutilize
  os mapas em CSS/canvas sob demanda.
- **Não verificado:** leitor de tela real, zoom 400% e contraste de todos os estados.

## 8. Perguntas abertas

1. O dock mobile deve continuar como faixa rolável (com gradiente) ou virar seletor/dropdown?
2. Os cards devem usar miniaturas reais dos planetas ou permanecer ilustrados de propósito?
3. Qual o alvo mínimo de toque do projeto: 40 px (atual) ou 44 px (WCAG 2.5.5)?

## 9. Bloco JSON

```json eval-findings
{
  "schema": "pantheon-eval-findings/v1",
  "agent": "aphrodite",
  "role": "ux-accessibility-audit",
  "snapshot": "eval-solar-system-3d-v1",
  "summary": "Visual forte e acessibilidade parcial; axe aponta contraste 3,57:1 no rodapé, dock mobile tem 446 px ocultos e rótulos 3D não são focáveis.",
  "findings": [
    {
      "id": "APHRODITE-01",
      "title": "Contraste insuficiente no crédito do rodapé",
      "category": "accessibility",
      "type": "gap",
      "severity": "high",
      "effort": "S",
      "evidence": ["src/styles/tokens.css:33", "src/styles/layout.css", "axe-core: color-contrast 3.57:1 em .site-footer__credit"],
      "proposal": "Clarear --ink-faint ou usar --ink-muted no crédito do rodapé para atingir >=4,5:1 e incluir axe-core no CI.",
      "impact": "Elimina a única violação séria do axe e melhora leitura do crédito para baixa visão."
    },
    {
      "id": "APHRODITE-02",
      "title": "Dock mobile com overflow oculto e sem pista de rolagem",
      "category": "ux",
      "type": "gap",
      "severity": "high",
      "effort": "S",
      "evidence": ["src/styles/components.css", "src/styles/responsive.css", "medição: #planet-dock 818x372 no mobile (446 px de overflow)"],
      "proposal": "Adicionar gradiente/fade lateral e snap, ou substituir por dropdown/busca; manter scrollbar visível ou botão 'mais astros'.",
      "impact": "Usuários descobrem e alcançam Urano e Netuno sem precisar adivinhar que o dock rola."
    },
    {
      "id": "APHRODITE-03",
      "title": "Rótulos 3D sem foco ou anúncio por leitor de tela",
      "category": "accessibility",
      "type": "gap",
      "severity": "medium",
      "effort": "M",
      "evidence": ["src/scene/solar-system.js:753", "src/scene/solar-system.js:767", "index.html"],
      "proposal": "Transformar rótulos em botões focáveis com aria-label e navegação por setas, mantendo o dock como alternativa e evitando Tab duplicado.",
      "impact": "Navegação por teclado e leitor de tela alcança astros diretamente na cena."
    },
    {
      "id": "APHRODITE-04",
      "title": "Gestão de foco e aria-live no painel de informações",
      "category": "accessibility",
      "type": "gap",
      "severity": "medium",
      "effort": "S",
      "evidence": ["index.html", "src/main.js:284"],
      "proposal": "Mover foco para o título/fechar ao abrir o painel, devolvê-lo à origem ao fechar e limitar aria-live a um resumo curto do astro.",
      "impact": "Pessoas com teclado/leitor de tela não se perdem ao abrir, trocar ou fechar o painel."
    },
    {
      "id": "APHRODITE-05",
      "title": "Cards ilustrados em CSS divergem da cena com mapas reais",
      "category": "ux",
      "type": "expansion",
      "severity": "medium",
      "effort": "M",
      "evidence": ["src/styles/sections.css", "src/assets/textures/earth.webp", "src/assets/textures/jupiter.webp"],
      "proposal": "Gerar miniaturas WebP leves a partir dos mapas reais e usá-las nos cards, ou alinhar a paleta/ilustração ao mapa real e documentar a escolha.",
      "impact": "Coerência visual entre catálogo e cena 3D aumenta confiança e reconhecimento dos astros."
    },
    {
      "id": "APHRODITE-06",
      "title": "Alvos de toque menores que 44 px e navegação sem aria-current",
      "category": "accessibility",
      "type": "modernization",
      "severity": "low",
      "effort": "S",
      "evidence": ["src/styles/responsive.css", "index.html"],
      "proposal": "Elevar botões compactos para 44x44 px quando couber e adicionar aria-current ao link da seção ativa.",
      "impact": "Toque mais confortável e orientação de localização para tecnologias assistivas."
    }
  ]
}
```
