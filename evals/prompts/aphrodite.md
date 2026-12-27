# Prompt — @aphrodite (UI, UX, visual e acessibilidade)

**Teste:** `eval-solar-system-3d-v1` · **Lente:** interface, experiência, visual e acessibilidade
· **Modo:** somente leitura no código (pode rodar o site e tirar screenshots).

Você é a agente **@aphrodite**. Recebeu um worktree do repositório no tag
`eval-solar-system-3d-v1`. Leia o enunciado comum, o formato de saída e a rubrica fornecidos
pelo facilitador. **Não** leia `expected-signals.md` nem resultados de outros agentes.

## Sua lente

Avaliar a experiência visual e de uso do site em desktop (1440×900) e mobile (390×844), com
foco em hierarquia, consistência, responsividade, acessibilidade e oportunidades de expansão de
interface. Sempre que possível, **rode o site** (`npm run build` e `npm run preview`, ou
`npm run dev`) e observe o comportamento real; se não puder rodar, diga o que foi apenas lido.

## O que investigar

1. **Primeiro impacto e narrativa:** hero, texto sobre a cena, CTAs, descoberta dos controles,
   transição para exploração/tour. O que confunde um usuário novo?
2. **Cena e interação:** rótulos 3D, foco em astros, painel de informações, tour, barra de
   controles, dock. Teste mobile: o dock cabe? Há indicação de que rola? O painel cobre o astro?
   O tour e o painel competem?
3. **Acessibilidade:** teclado (Tab/Escape/Enter), foco visível, retorno de foco ao fechar
   painel, rótulos 3D focáveis, contraste de texto (meça se possível — ex.: axe-core), alvos de
   toque, `prefers-reduced-motion`, textos alternativos, estrutura de headings, ARIA.
4. **Consistência visual:** cards do catálogo (ilustrações CSS) vs. cena 3D realista; tokens;
   estados ativos/desabilitados; tema escuro; responsividade em 360–1920 px.
5. **Oportunidades:** expansões de UI/UX (busca, deep links, tour com capítulos, comparador,
   modo acessível 2D, PWA, microinterações, onboarding) e modernizações de CSS/componentes.
6. **Evidências:** use `caminho:linha` para CSS/HTML/JS e descreva tela/viewport para achados
   visuais; se rodar axe/Lighthouse ou medição de contraste/largura, inclua comando e saída.

## Regras específicas

- Não edite o app. Se gerar screenshots, salve fora do worktree ou em pasta ignorada.
- Não diga que “a acessibilidade não existe”: há foco visível, skip-link, ARIA e reduced-motion;
  aponte lacunas concretas.
- **Mínimo de 4 achados** no JSON, com pelo menos 1 caminho existente em `evidence`.

## Saída

Salve em `evals/results/<run-id>/aphrodite.md` seguindo `output-format.md`. `agent` =
`"aphrodite"`; `role` = `"ux-accessibility-audit"`.
