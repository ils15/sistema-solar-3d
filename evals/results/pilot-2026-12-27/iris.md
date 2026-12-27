# Relatório — Open source, documentação, comunidade e releases (@iris)

## 1. Resumo executivo

O projeto é um exemplo raro de documentação de processo: README completo, `CONTRACT.md`,
estudo de caso do Pantheon, prompts, plano Deepwork, board, ledger, QA log e evidências
versionadas. Falta o **kit de prontidão open source**: licença do código, guias de contribuição,
CI/CD, demo pública, releases e templates de comunidade. O README também precisa de um
quickstart visual (screenshot no topo) e de um índice curto para não afogar o visitante.

## 2. Evidências observadas

- **Verificado:** existem `README.md`, `CONTRACT.md`, `src/assets/textures/CREDITS.md`,
  `docs/ESTUDO-DE-CASO-PANTHEON.md`, `docs/prompts/` (9 arquivos), `docs/pantheon/` (PLAN,
  plan.json, journal, board, ledger) e `docs/evidence/` (log de QA, screenshots WebP,
  antes/depois das texturas).
- **Verificado:** não existem `LICENSE`, `.github/`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`,
  `SECURITY.md`, `CHANGELOG.md`, `CITATION.cff`; `package.json` tem `"private": true`; o
  repositório não tem URL de demo nem homepage configurada; `public/` só contém `favicon.svg`.
- **Verificado:** README tem seção “Documentação do processo” e estrutura de pastas, mas as
  imagens não aparecem inline (ficam em `docs/evidence/`).
- **Não verificado:** taxa de conversão de visitante para contribuidor; checklist de acessibilidade
  do GitHub; se há Releases/Tags de produto (a tag do teste é separada).

## 3. Achados

| ID | Achado | Severidade | Evidência |
|---|---|---|---|
| IRIS-01 | Falta `LICENSE` e governança mínima de contribuição/comunidade | high | ausência de `LICENSE`, `.github/`, `CONTRIBUTING.md`; `package.json` |
| IRIS-02 | Sem CI/CD nem demonstração pública (GitHub Pages/Cloudflare) e sem URL de demo no repositório | high | ausência de `.github/workflows`; `README.md`, `package.json` |
| IRIS-03 | README sem screenshot inline nem quickstart visual no topo; documentação do processo é extensa e precisa de índice/resumo | medium | `README.md`, `docs/evidence/screenshots/` |
| IRIS-04 | Sem releases SemVer, CHANGELOG ou CITATION.cff; `private: true` impede publicação npm se desejada | medium | `package.json`, ausência de tags de produto |
| IRIS-05 | Sem camada educacional/comunitária: guia do professor, canal de correção de dados, i18n e créditos dedicados | medium | `index.html`, `src/data/solar-system.js`, `README.md` |
| IRIS-06 | Metadados de compartilhamento incompletos: sem `og:image`, `robots.txt`, `sitemap.xml` ou JSON-LD | low | `index.html`, `public/favicon.svg` |

## 4. Propostas de expansão

- **Kit de prontidão OSS:** `LICENSE` (decisão do autor), `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`,
  `SECURITY.md`, `CHANGELOG.md`, `.github/ISSUE_TEMPLATE/{bug,dados,acessibilidade,feature}.yml`,
  template de PR e `CITATION.cff`. Esforço S.
- **Demo pública:** workflow de deploy estático (GitHub Pages/Cloudflare Pages) com URL no
  “About” e badge no README; screenshots atualizados no CI. Esforço S/M.
- **Guia do professor/aluno:** página ou PDF curto com roteiro de aula, perguntas e links
  profundos (depende de deep links). Esforço M.
- **Créditos e imprensa:** página `/creditos` ou seção dedicada com fontes, licenças e como citar.
  Esforço S.
- **Internacionalização:** começar por inglês, com dados/fatos traduzidos e revisão nativa. Esforço M.

## 5. Modernizações técnicas

- **CI/CD (IRIS-02):** GitHub Actions com `npm ci`, build, QA, axe-core e deploy; cache npm;
  upload de `dist/` e screenshots como artefatos. Esforço S/M.
- **README (IRIS-03):** screenshot do hero + GIF curto, badges de build/QA, “Quick start” em 3
  comandos, “O que tem aqui”, links para `docs/ESTUDO-DE-CASO-PANTHEON.md`, `CONTRACT.md` e
  `evals/`; manter detalhes nos docs. Esforço S.
- **Releases (IRIS-04):** SemVer + tags (`v1.0.0`, `v1.1.0`…), changelog gerado ou manual;
  manter `private: true` se não for publicar no npm, documentando isso. Esforço S.
- **SEO/OpenGraph (IRIS-06):** `og:image` gerada do hero, `twitter:card`, `robots.txt`,
  `sitemap.xml`, JSON-LD `LearningResource`; pode ser gerado no build. Esforço S.

## 6. Dados e conteúdo

O conteúdo está bem escrito e em pt-BR; a documentação de processo (prompts, plano, QA) é um
diferencial para o Pantheon e pode ser divulgada como estudo de caso. Falta um canal explícito
para correções científicas e uma página de fontes que qualquer visitante encontre sem abrir o
GitHub.

## 7. Riscos e trade-offs

- Abrir contribuições sem CI e sem licença gera retrabalho e ambiguidade — resolva IRIS-01/02
  antes de divulgar.
- Deploy público aumenta exposição e exige headers de segurança (ver BRONTES-05).
- i18n e guia do professor aumentam manutenção; priorize após deep links e fontes de dados.
- **Não verificado:** configuração de Pages, regras de proteção de branch, existência de tags
  de release no GitHub.

## 8. Perguntas abertas

1. Qual licença de código e qual host de demonstração prefere (GitHub Pages ou Cloudflare Pages)?
2. O projeto quer receber contribuições externas agora ou depois de fechar P0 (licença/CI)?
3. A documentação do Pantheon deve virar um artigo/template separado, linkado a partir do README?

## 9. Bloco JSON

```json eval-findings
{
  "schema": "pantheon-eval-findings/v1",
  "agent": "iris",
  "role": "oss-docs-release",
  "snapshot": "eval-solar-system-3d-v1",
  "summary": "Documentação de processo exemplar, mas faltam licença, governança OSS, CI/CD, demo pública, releases e um quickstart visual no README.",
  "findings": [
    {
      "id": "IRIS-01",
      "title": "Ausência de licença e governança de contribuição",
      "category": "docs",
      "type": "gap",
      "severity": "high",
      "effort": "S",
      "evidence": ["package.json", "README.md"],
      "proposal": "Adicionar LICENSE (decisão do autor), CONTRIBUTING.md, CODE_OF_CONDUCT.md, SECURITY.md, templates de issue/PR e CITATION.cff.",
      "impact": "Remove ambiguidade de uso e prepara o projeto para contribuições e citações."
    },
    {
      "id": "IRIS-02",
      "title": "Sem CI/CD nem URL de demonstração pública",
      "category": "release",
      "type": "modernization",
      "severity": "high",
      "effort": "M",
      "evidence": ["package.json", "README.md"],
      "proposal": "Criar GitHub Actions com build, QA, axe e deploy estático (GitHub Pages/Cloudflare Pages), publicando a URL de demo no About e no README.",
      "impact": "Visitantes veem o site sem rodar localmente e cada mudança passa por verificação automática."
    },
    {
      "id": "IRIS-03",
      "title": "README sem screenshot inline e com documentação extensa demais para o primeiro contato",
      "category": "docs",
      "type": "modernization",
      "severity": "medium",
      "effort": "S",
      "evidence": ["README.md", "docs/evidence/screenshots/desktop-hero.webp"],
      "proposal": "Adicionar screenshot/GIF do hero no topo, badges, quickstart em 3 comandos e um índice curto que aponte para o estudo de caso e o CONTRACT.",
      "impact": "Aumenta compreensão e interesse em menos de um minuto de leitura."
    },
    {
      "id": "IRIS-04",
      "title": "Sem releases SemVer, CHANGELOG ou CITATION.cff",
      "category": "release",
      "type": "gap",
      "severity": "medium",
      "effort": "S",
      "evidence": ["package.json", "README.md"],
      "proposal": "Definir fluxo de tags/releases SemVer com CHANGELOG e CITATION.cff; manter private:true documentado caso não haja publicação npm.",
      "impact": "Facilita citar versões, acompanhar mudanças e criar releases estáveis."
    },
    {
      "id": "IRIS-05",
      "title": "Sem camada educacional/comunitária e sem i18n",
      "category": "content",
      "type": "expansion",
      "severity": "medium",
      "effort": "M",
      "evidence": ["index.html", "src/data/solar-system.js", "README.md"],
      "proposal": "Criar guia do professor/aluno, canal de correção de dados, página de créditos/fontes e internacionalização inicial (EN).",
      "impact": "Amplia adoção em escolas e comunidades, com conteúdo reaproveitado e menor barreira para estrangeiros."
    },
    {
      "id": "IRIS-06",
      "title": "Metadados de compartilhamento e SEO incompletos",
      "category": "docs",
      "type": "modernization",
      "severity": "low",
      "effort": "S",
      "evidence": ["index.html", "public/favicon.svg"],
      "proposal": "Gerar og:image, twitter:card, robots.txt, sitemap.xml e JSON-LD LearningResource no build.",
      "impact": "Links compartilhados em redes e buscadores exibem visual e contexto corretos."
    }
  ]
}
```
