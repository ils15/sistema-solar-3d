# Relatório — Performance, build, segurança e confiabilidade (@brontes)

## 1. Resumo executivo

O build é limpo e o runtime é enxuto para o que entrega (JS 644,49 kB / gzip 165,45 kB; CSS
59,60 kB / gzip 13,49 kB; 70/70 no QA). Os maiores ganhos estão em **carregamento**: um único
chunk JS, 12 WebP (~2 MB) requisitados de uma vez e loader que espera todos os mapas; além disso,
QA sem CI, restrito a Chrome/SwiftShader e sem medir acessibilidade/performance nem exercitar
fallbacks. Segurança é de superfície pequena (site estático), mas faltam CSP/headers na futura
hospedagem e um pipeline de verificação contínua.

## 2. Evidências observadas

- **Executado:** `npm run build` → 26 módulos; maiores ativos: `index-*.js` 644,49 kB (gzip
  165,45 kB), `index-*.css` 59,60 kB (gzip 13,49 kB), `mercury` 509 kB, `earth_clouds` 463 kB,
  `sun` 281 kB, `mars` 271 kB, `earth` 164 kB, `jupiter` 146 kB, `moon` 139 kB, fontes Inter/
  Space Grotesk (~400 kB somadas), demais WebP pequenos; 12 mapas ≈ 2 MB no total.
- **Executado:** `npm run qa` → **70/70 PASS** (desktop, mobile, reduced-motion), apenas Chrome
  headless via SwiftShader; screenshots em `qa-artifacts/`.
- **Observado:** falha real do QA quando outro `vite preview` do mesmo projeto estava ativo:
  `vite:command-lock` (“Found another Vite preview process for this project at
  http://localhost:4173/ (PID ...)”).
- **Lido:** `vite.config.js`, `package.json`, `scripts/qa-smoke.mjs`,
  `src/scene/solar-system.js` (`queueRealTexture` em `:197`, watchdog em `:242`),
  `scripts/prepare-textures.mjs`.
- **Não verificado:** Lighthouse/WebPageTest, perfil de CPU/GPU em celular real, tamanho Brotli,
  `npm audit` completo, comportamento offline/PWA (não existe).

## 3. Achados

| ID | Achado | Severidade | Evidência |
|---|---|---|---|
| BRONTES-01 | Chunk JS único de 644 kB (gzip 165 kB) e ~2 MB de texturas enfileiradas na construção; sem code splitting nem carregamento progressivo | high | `package.json`, `vite.config.js`, `src/scene/solar-system.js:197`; saída do build |
| BRONTES-02 | Fallback procedural síncrono para todos os astros + loader aguardando todos os mapas (watchdog 6 s) | medium | `src/scene/solar-system.js:242`, `src/scene/solar-system.js:427`, `src/scene/solar-system.js:649` |
| BRONTES-03 | Sem CI (`.github/` ausente); QA só Chrome/SwiftShader, sem axe/Lighthouse, regressão visual ou teste de fallback WebGL/texturas | high | `scripts/qa-smoke.mjs`, `package.json`; ausência de `.github/` |
| BRONTES-04 | QA suscetível a `vite:command-lock` e a flakiness de tempo/cliques em scroll suave; timeouts altos mascaram lentidão | medium | `scripts/qa-smoke.mjs`, `vite.config.js`; erro observado do Vite 8 |
| BRONTES-05 | Sem PWA/offline cache, sem CSP/headers de segurança documentados para a hospedagem estática | medium | `public/favicon.svg` (único asset em public), `index.html`, `vite.config.js` |
| BRONTES-06 | Dependências mínimas e sem auditoria contínua (`npm audit`, Dependabot/Renovate) | low | `package.json` |

## 4. Propostas de expansão

- **Modo offline instalável (PWA):** o site já é quase todo local; um service worker com cache
  versionado por `build` permite abrir sem rede, ótimo para escolas. Esforço M.
- **Prévia pública com cabeçalhos:** GitHub Pages/Cloudflare Pages com `_headers` (CSP
  `default-src 'self'`; `img-src 'self' data:`; `style-src 'self' 'unsafe-inline'` se necessário;
  `Referrer-Policy`, `X-Content-Type-Options`). Esforço S.
- **Página de diagnóstico de qualidade:** gerar artefato de build/QA no CI (tamanhos, contagem de
  checks, screenshots) para acompanhar regressões. Esforço S/M.

## 5. Modernizações técnicas

- **Code splitting e Three.js (BRONTES-01):** separar `three` em chunk vendor de cache longo e
  importar a cena dinamicamente após o primeiro paint do hero (ou usar `manualChunks`); medir
  TTI/LCP antes/depois. Esforço M.
- **Texturas progressivas (BRONTES-01/02):** priorizar Sol/Terra/planetas internos; carregar
  Urano/Netuno em idle; `onReady` com os primeiros mapas e fallback lazy (só gerar procedural
  em erro). Esforço M.
- **CI completo (BRONTES-03/04):** GitHub Actions com `npm ci`, `npm run build`, `npm run qa`,
  `axe-core` (ou Lighthouse CI com orçamento), matriz Chrome/Firefox e upload de screenshots;
  no QA, usar `--bypass-lock` ou porta fixa dedicada e separar preview de outros comandos.
  Esforço M.
- **Fallback testado (BRONTES-03):** testes que simulem falha de um WebP e perda de contexto
  WebGL, garantindo que o fallback procedural e a mensagem de erro funcionam. Esforço M.
- **Cabeçalhos e auditoria (BRONTES-05/06):** política de headers na hospedagem, `npm audit`
  no CI, Dependabot/Renovate e `SECURITY.md`. Esforço S.

## 6. Dados e conteúdo

O peso das texturas (≈2 MB) é aceitável graças ao WebP, mas 9 mapas de 2048×1024 + nuvens +
anel + Lua competem com o primeiro carregamento. Uma tabela de ativos (nome, dimensão, peso,
licença) já existe em `src/assets/textures/CREDITS.md`; vale gerar essa tabela no build/CI para
alertar se algum asset passar de um limite (ex.: 600 kB).

## 7. Riscos e trade-offs

- Lazy loading da cena pode piorar a percepção de vazio no hero se o fallback visual não for
  imediato; mantenha o gradiente/estrelas CSS ou um poster leve.
- PWA precisa de estratégia de invalidação de cache para não servir versão antiga; versione o
  cache pelo hash do build.
- CSP com estilos inline exigirá revisar `style` inline usados pela cena (labels) e CSS.
- **Não verificado:** performance em celular real, TTI/LCP, memória de GPU de pico e custo de
  `npm audit` (rede).

## 8. Perguntas abertas

1. Qual o orçamento de performance aceitável: JS inicial < 200 kB gzip? LCP < 2,5 s em 4G?
2. A cena deve carregar imediatamente no hero ou após o primeiro paint/interação?
3. Qual hospedagem será usada (GitHub Pages, Cloudflare Pages, Netlify) para definir headers/CSP?

## 9. Bloco JSON

```json eval-findings
{
  "schema": "pantheon-eval-findings/v1",
  "agent": "brontes",
  "role": "performance-reliability-audit",
  "snapshot": "eval-solar-system-3d-v1",
  "summary": "Build limpo e QA 70/70, mas chunk único de 644 kB, ~2 MB de texturas no startup, fallback síncrono e ausência de CI/headers/PWA limitam performance e confiança.",
  "findings": [
    {
      "id": "BRONTES-01",
      "title": "Chunk JS único e texturas todas no carregamento inicial",
      "category": "performance",
      "type": "modernization",
      "severity": "high",
      "effort": "M",
      "evidence": ["package.json", "vite.config.js", "src/scene/solar-system.js:197", "npm run build: JS 644.49 kB (gzip 165.45 kB), 12 WebP ~2 MB"],
      "proposal": "Separar Three.js em chunk vendor ou importar a cena dinamicamente e carregar texturas em ondas (internos primeiro, externos em idle), medindo LCP/TTI antes e depois.",
      "impact": "Menor tempo até interativo e menos bytes no primeiro carregamento, sobretudo em 4G/mobile."
    },
    {
      "id": "BRONTES-02",
      "title": "Fallback procedural síncrono e loader esperando todos os mapas",
      "category": "performance",
      "type": "modernization",
      "severity": "medium",
      "effort": "M",
      "evidence": ["src/scene/solar-system.js:242", "src/scene/solar-system.js:427", "src/scene/solar-system.js:649"],
      "proposal": "Gerar fallback apenas sob demanda/falha e liberar onReady com os primeiros mapas, mantendo watchdog e progresso para os demais.",
      "impact": "Reduz CPU/GC no arranque e evita que um mapa lento atrase a experiência inteira."
    },
    {
      "id": "BRONTES-03",
      "title": "Ausência de CI e cobertura estreita do QA",
      "category": "testing",
      "type": "gap",
      "severity": "high",
      "effort": "M",
      "evidence": ["scripts/qa-smoke.mjs", "package.json"],
      "proposal": "Criar GitHub Actions com npm ci, build, QA, axe-core/Lighthouse CI, matriz de navegadores e upload de screenshots; adicionar teste de falha de textura e de perda de WebGL.",
      "impact": "Regressões de acessibilidade, performance e fallback passam a ser detectadas antes do merge."
    },
    {
      "id": "BRONTES-04",
      "title": "QA vulnerável a vite:command-lock e flakiness de tempo",
      "category": "testing",
      "type": "modernization",
      "severity": "medium",
      "effort": "S",
      "evidence": ["scripts/qa-smoke.mjs", "vite.config.js", "erro observado: Found another Vite preview process for this project at http://localhost:4173/ (PID 50072)"],
      "proposal": "Usar porta fixa dedicada/--bypass-lock no preview do QA, documentar que previews externos devem ser parados e manter esperas por condição em vez de sleeps longos.",
      "impact": "QA fica determinístico e não falha por causa de outro servidor de preview aberto."
    },
    {
      "id": "BRONTES-05",
      "title": "Sem PWA/offline cache e sem política de headers de segurança",
      "category": "security",
      "type": "expansion",
      "severity": "medium",
      "effort": "M",
      "evidence": ["public/favicon.svg", "index.html", "vite.config.js"],
      "proposal": "Adicionar manifest + service worker com cache versionado e documentar headers de hospedagem (CSP default-src 'self', Referrer-Policy, X-Content-Type-Options).",
      "impact": "Site instalável/offline para uso educacional e superfície estática com política explícita de segurança."
    },
    {
      "id": "BRONTES-06",
      "title": "Dependências sem auditoria contínua",
      "category": "security",
      "type": "modernization",
      "severity": "low",
      "effort": "S",
      "evidence": ["package.json"],
      "proposal": "Incluir npm audit no CI e habilitar Dependabot/Renovate para Three.js, Vite e Playwright-core.",
      "impact": "Atualizações de segurança chegam de forma rastreável e sem surpresa."
    }
  ]
}
```
