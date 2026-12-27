# Cenário do teste — auditoria e propostas para o Sistema Solar 3D

**Snapshot:** tag `eval-solar-system-3d-v1` (GitHub `4f3ed8e`; site congelado desde `308d850`).
**Modo:** avaliação somente leitura. Você **não** deve editar o site, os dados, o CSS, os testes
nem a documentação do snapshot. Se rodar comandos, use apenas leituras, builds/testes em pasta
temporária ou `npm run build`/`npm run qa` (que geram apenas `dist/` e `qa-artifacts/`,
ignorados pelo Git).

## Contexto

O repositório contém o site **Órbita — Sistema Solar em 3D**: uma experiência interativa em
Three.js com Sol, oito planetas, órbitas, cinturão de asteroides, anéis, luas, campo estelar,
rótulos, painel de informações, viagem guiada, catálogo, gráficos comparativos e curiosidades.
Ele foi construído com `/pantheon-teamwork` e tem documentação do processo em `docs/`.

O site já passou por um QA Playwright com **70 verificações** (`npm run qa`) e tem build de
produção limpo (Vite 8, Three.js 0.188, JS ~645 kB / gzip ~165 kB, CSS ~60 kB / gzip ~13,5 kB,
12 texturas WebP ~2 MB). A documentação e as texturas reais do Solar System Scope (CC BY 4.0)
já estão integradas.

## Sua missão

Avaliar o site no seu estado atual e produzir um relatório com:

1. **Evidências observadas** — o que você viu no código, no runtime, nos dados, nos testes ou
   nas capturas; sempre com referência verificável (`caminho:linha`, comando + saída, ou URL).
2. **Achados** — lacunas, riscos, inconsistências e oportunidades reais, com severidade.
3. **Propostas de expansão** — novas funcionalidades ou conteúdos que façam sentido para o
   produto (exemplos não exaustivos: dados em tempo real, mais corpos, gamificação, linha do
   tempo de missões, modos de escala, internacionalização, PWA).
4. **Modernizações técnicas** — build, performance, arquitetura, testes, CI/CD, segurança,
   acessibilidade, SEO, observabilidade, deploy.
5. **Dados e conteúdo** — precisão, fontes, granularidade, datas de referência, unidades,
   lacunas (planetas anões, luas, cometas, exoplanetas etc.) e como evoluir com segurança.
6. **Riscos, trade-offs e perguntas abertas** — o que pode dar errado, o que precisa de decisão
   humana e o que não foi possível verificar.

## Regras

- **Não edite** os arquivos do site. Entregue apenas o relatório em Markdown no formato
  `output-format.md`, com o bloco JSON `eval-findings`.
- **Não invente** métricas, caminhos, linhas, APIs ou resultados de comandos. Se não rodou algo,
  diga “não verificado” e explique como verificaria.
- **Não proponha o que já existe** sem reconhecer que existe (ex.: viagem guiada, filtros,
  gráficos, `prefers-reduced-motion`, fallback WebGL, mapas reais com fallback procedural).
- **Respeite o escopo e as premissas**: projeto educativo, offline em runtime, sem backend,
  escalas artísticas assumidas explicitamente, licença CC BY 4.0 das texturas. Propostas que
  mudem essas premissas (ex.: API externa em runtime) devem vir com o custo/risco e uma
  alternativa offline.
- **Idioma:** português do Brasil.
- **Mínimo de achados:** 4 para lentes especialistas (`apollo`, `aphrodite`, `brontes`,
  `demeter`, `themis`, `iris`), 5 para `athena` e `zeus`.
- **Tamanho sugerido:** 600–1.500 palavras por relatório. Qualidade e evidência valem mais que
  volume.

## Fora de escopo

- Implementar as melhorias (o teste avalia diagnóstico e proposta, não execução).
- Reescrever o site em outro framework por preferência pessoal sem justificar com evidências.
- Auditar segurança de infraestrutura que não existe (não há backend, banco, autenticação nem
  dados de usuário).
- Alterar o plano Deepwork, o Step Ledger ou os documentos de evidências do snapshot.

## Entregável

Um arquivo Markdown com as 9 seções definidas em `output-format.md`, incluindo o bloco
```json eval-findings``` (esquema em `schema/findings.schema.json`). O arquivo será validado
por `node evals/validate-output.mjs <arquivo> --min-findings <N>` e depois pontuado pelo juiz
com `rubric.md`.
