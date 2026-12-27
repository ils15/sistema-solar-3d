# Relatório — Dados, precisão e conteúdo científico (@demeter)

## 1. Resumo executivo

Os dados são claros, didáticos e coerentes com a proposta de escalas artísticas, mas ainda são
**estáticos e sem rastro de fonte por campo**: contagens de luas em faixas (“95+”, “270+”,
“28+”, “16+”), temperaturas médias e curiosidades sem data de referência. Faltam categorias
inteiras (planetas anões, luas relevantes, cometas, exoplanetas) e não há efemérides nem modo
de escala real. A evolução mais valiosa é adicionar metadados de fonte/data + validação
automática, depois um modo real/efemérides offline e o catálogo ampliado.

## 2. Evidências observadas

- **Lido:** `src/data/solar-system.js` inteiro (9 astros, `stats`, `metrics`, `scene`, `FACTS`,
  `HERO_STATS`, `TOUR_IDS`, `getBody`), `src/ui/render.js` (formatadores e gráficos) e
  `README.md` (seção “Dados e escala”).
- **Verificado no código:**
  - luas: `'95+'` (`:233`), `'270+'` (`:278`), `'28+'` (`:325`), `'16+'` (`:370`);
  - Urano `temperature: '-224 °C (média)'` (`:326`);
  - Netuno `distanceMkm: 4495.1`, `orbitDays: 60190` (`:375-376`);
  - `FACTS` em `:426`, primeiro fato `featured: true` em `:433`;
  - escalas de cena: `orbitSpeed`/`orbitRadius`/`phase` artísticos (ex.: Terra `orbitSpeed: 0.3`
    em `:163`); não há elementos orbitais reais nem controle de data.
- **Executado:** `npm run qa` → 70/70 (nenhum teste de precisão/consistência de dados além do
  que a UI espera).
- **Não verificado:** checagem independente de cada valor contra fontes NASA/JPL/IAU; contagens
  atuais de luas em 2026; arredondamentos de temperatura.

## 3. Achados

| ID | Achado | Severidade | Evidência |
|---|---|---|---|
| DEMETER-01 | Dados sem fonte por campo nem data de referência; contagens de luas em faixas envelhecem sem aviso | high | `src/data/solar-system.js:233`, `:278`, `:325`, `:370` |
| DEMETER-02 | Catálogo restrito a 8 planetas + Sol; faltam planetas anões, luas relevantes, cometas, cinturão de Kuiper e exoplanetas | high | `src/data/solar-system.js` (`PLANETS`, `BODIES`), `src/data/solar-system.js:426` |
| DEMETER-03 | Órbitas circulares com fases fixas, sem controle de data nem efemérides reais | medium | `src/data/solar-system.js:163`, `src/data/solar-system.js:83`, `src/data/solar-system.js:205` |
| DEMETER-04 | Escala artística sem modo real, sem UA/tempo-luz e com gráficos de piso 4% que achatam diferenças | medium | `src/data/solar-system.js:375`, `src/ui/render.js`, `README.md` |
| DEMETER-05 | `stats` (strings) e `metrics` (números) duplicam a mesma informação sem validação de consistência | medium | `src/data/solar-system.js`, `src/ui/render.js` |
| DEMETER-06 | Curiosidades (`FACTS`) sem fonte/data e algumas afirmações merecem revisão científica e revisão periódica | medium | `src/data/solar-system.js:426`, `src/data/solar-system.js:433` |

## 4. Propostas de expansão

- **Catálogo ampliado e classificado:** `type` (`star`, `planet`, `dwarf-planet`, `moon`,
  `comet`), `parentId`, `tags`; incluir Plutão, Ceres, Haumea, Makemake, Éris, luas icônicas
  (Lua, Io, Europa, Ganimedes, Calisto, Titã, Encélado, Tritão) e cometas (Halley, 67P). Esforço
  L (curadoria + UI + cena).
- **Tempo e efemérides offline:** elementos keplerianos/VSOP87 simplificados embarcados no
  bundle, controle de data (passado/futuro) e indicação clara de que é uma aproximação; adaptador
  online opcional (JPL Horizons) desligado por padrão. Esforço L.
- **Modo escala real × artístico:** slider logarítmico, distâncias em UA e tempo-luz, tamanhos
  proporcionais com ampliação mínima para visibilidade. Esforço M/L.
- **Missões e descobertas:** linha do tempo (Voyager, Cassini, Perseverance, JWST, Artemis) e
  marcos de descoberta por astro. Esforço M.
- **Exoplanetas:** seção separada com métodos de detecção e comparador de escala. Esforço M.

## 5. Modernizações técnicas

- **Governança de dados (DEMETER-01/05/06):** adicionar `sources[]`, `updatedAt`, `notes` por
  astro/fato; teste de invariantes em Node (ordem de `PLANETS`, diâmetro > 0, luas ≥ 0,
  coerência `stats` ↔ `metrics`, `TOUR_IDS` = `BODIES` ids, soma de luas do hero compatível);
  script de checagem de links/fontes. Esforço M.
- **Unidades e formatação (DEMETER-04):** `Intl.NumberFormat` já é usado; acrescentar UA,
  km, tempo-luz e razão em relação à Terra, com texto explicando o piso visual dos gráficos
  (ex.: “barras mínimas de 4% para leitura”). Esforço S.
- **Efemérides offline (DEMETER-03):** pacote de dados com elementos orbitais (J2000 + taxas),
  função pura `positionAt(bodyId, date)` testável, sem API externa. Esforço L.
- **Pipeline de conteúdo:** separar `data/astros.json` + `data/facts.json` (ou manter JS com
  schema) e gerar `CREDITS`/tabela de fontes; validação no CI. Esforço S/M.

## 6. Dados e conteúdo

- **Pontos fortes:** valores didáticos e arredondados; distinção entre `stats` (exibição) e
  `metrics` (gráficos); curiosidades envolventes; `README` e `CONTRACT` documentam que as
  escalas são artísticas.
- **Pontos de atenção:** “400+ luas conhecidas” no hero é uma aproximação que muda com novas
  descobertas; “270+” luas de Saturno e “95+” de Júpiter pedem data de referência; a espessura
  “~10 m” dos anéis de Saturno é uma ordem de grandeza (varia de dezenas de metros a ~1 km em
  algumas regiões) — reformular como “dezenas de metros em média”; “Europa tem 2× a água da
  Terra” é estimativa científica, não fato exato; o Monte Olimpo tem ~22 km (algumas fontes
  ~21,9 km) — ok com “cerca de”.
- **Lacunas:** planetas anões, luas além das 8 modeladas, cometas, Kuiper, exoplanetas,
  missões, unidades UA/tempo-luz, fontes/data.

## 7. Riscos e trade-offs

- Dados em tempo real/efemérides aumentam peso e manutenção; mantenha offline e arredondado,
  com indicação de precisão.
- Catálogo ampliado exige curadoria científica e licenças de imagens — planeje revisão por
  fonte e `updatedAt`.
- Modo escala real pode deixar planetas invisíveis; use ampliação mínima e avisos.
- **Não verificado:** precisão de cada número contra fonte primária; contagens de luas em 2026.

## 8. Perguntas abertas

1. O produto deve priorizar precisão científica (fontes/data por campo) ou simplicidade
   didática? (Recomendo os dois: valores aproximados + fonte/data.)
2. Efemérides devem ser 100% offline (elementos embarcados) ou aceitam adaptador online opcional?
3. Qual o limite de corpos no catálogo antes de precisar de busca/filtros avançados?

## 9. Bloco JSON

```json eval-findings
{
  "schema": "pantheon-eval-findings/v1",
  "agent": "demeter",
  "role": "data-science-audit",
  "snapshot": "eval-solar-system-3d-v1",
  "summary": "Dados didáticos e coerentes, porém estáticos e sem fonte/data por campo; faltam planetas anões, luas, cometas, efemérides e modo de escala real.",
  "findings": [
    {
      "id": "DEMETER-01",
      "title": "Dados sem fonte por campo nem data de referência",
      "category": "data",
      "type": "data",
      "severity": "high",
      "effort": "M",
      "evidence": ["src/data/solar-system.js:233", "src/data/solar-system.js:278", "src/data/solar-system.js:325", "src/data/solar-system.js:370"],
      "proposal": "Adicionar sources[], updatedAt e notes por astro/fato, exibir 'aproximado, fonte X, data Y' no painel e criar teste de consistência no CI.",
      "impact": "Contagens de luas e curiosidades deixam de envelhecer sem aviso e o site ganha credibilidade educacional."
    },
    {
      "id": "DEMETER-02",
      "title": "Catálogo limitado a oito planetas e oito luas",
      "category": "content",
      "type": "expansion",
      "severity": "high",
      "effort": "L",
      "evidence": ["src/data/solar-system.js", "src/data/solar-system.js:426"],
      "proposal": "Modelar type/parentId e incluir planetas anões, luas icônicas, cometas, cinturão de Kuiper e uma seção de exoplanetas, com filtros e curadoria de fontes.",
      "impact": "Cobre o interesse do público por Plutão, luas oceânicas e exoplanetas e amplia o valor educativo."
    },
    {
      "id": "DEMETER-03",
      "title": "Órbitas circulares com fases fixas, sem efemérides ou controle de data",
      "category": "data",
      "type": "expansion",
      "severity": "medium",
      "effort": "L",
      "evidence": ["src/data/solar-system.js:163", "src/data/solar-system.js:83", "src/data/solar-system.js:205"],
      "proposal": "Embarcar elementos keplerianos/VSOP87 simplificados e uma função pura positionAt(bodyId, date) com controle de data, mantendo a escala artística como padrão.",
      "impact": "Permite explorar configurações passadas/futuras e posições aproximadas sem depender de API externa."
    },
    {
      "id": "DEMETER-04",
      "title": "Escala artística sem modo real nem unidades alternativas",
      "category": "data",
      "type": "data",
      "severity": "medium",
      "effort": "M",
      "evidence": ["src/data/solar-system.js:375", "src/ui/render.js", "README.md"],
      "proposal": "Oferecer modo real × artístico com slider logarítmico, UA e tempo-luz, e explicar no painel/gráficos o piso visual de 4%.",
      "impact": "O usuário entende a compressão e compara distâncias/tamanhos com referências familiares."
    },
    {
      "id": "DEMETER-05",
      "title": "stats e metrics duplicados sem validação de consistência",
      "category": "data",
      "type": "gap",
      "severity": "medium",
      "effort": "S",
      "evidence": ["src/data/solar-system.js", "src/ui/render.js"],
      "proposal": "Criar teste que compare valores numéricos de metrics com as strings de stats e valide invariantes (9 astros, ids únicos, TOUR_IDS, faixas).",
      "impact": "Evita divergências entre painel, gráficos e cards quando os dados forem editados."
    },
    {
      "id": "DEMETER-06",
      "title": "Curiosidades sem fonte/data e algumas grandezas aproximadas",
      "category": "content",
      "type": "data",
      "severity": "medium",
      "effort": "S",
      "evidence": ["src/data/solar-system.js:426", "src/data/solar-system.js:433"],
      "proposal": "Revisar FACTS com fonte/data, suavizar ordens de grandeza (ex.: espessura dos anéis, água em Europa) e incluir link 'saiba mais' por fato.",
      "impact": "Reduz risco de imprecisão percebida e facilita correções futuras."
    }
  ]
}
```
