/**
 * Renderização declarativa dos blocos dinâmicos da página.
 * Os templates seguem CONTRACT.md (seção 6) e são estilizados por src/styles.
 */

const decimalFormatter = new Intl.NumberFormat('pt-BR');
const oneDecimalFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

function createEl(tag, className = '', text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function padIndex(index) {
  return String(index + 1).padStart(2, '0');
}

export function renderPlanetCards(container, planets) {
  if (!container) return;
  const fragment = document.createDocumentFragment();

  planets.forEach((planet, index) => {
    const card = createEl('article', 'planet-card');
    card.dataset.kind = planet.kind;
    card.dataset.planet = planet.id;
    card.style.setProperty('--planet-color', planet.color);
    card.style.setProperty('--planet-accent', planet.accent);

    const visual = createEl('div', 'planet-card__visual');
    visual.setAttribute('aria-hidden', 'true');
    visual.append(createEl('span', 'planet-card__halo'), createEl('span', 'planet-card__orb'));

    const body = createEl('div', 'planet-card__body');

    const topline = createEl('div', 'planet-card__topline');
    topline.append(
      createEl('span', 'planet-card__index', padIndex(index)),
      createEl('span', 'planet-card__type', planet.kindLabel)
    );

    const title = createEl('h3', 'planet-card__title', planet.name);
    const tagline = createEl('p', 'planet-card__tagline', planet.tagline);

    const meta = createEl('dl', 'planet-card__meta');
    const metaItems = [
      ['Diâmetro', planet.stats.diameter],
      ['Distância do Sol', planet.stats.distance],
    ];
    for (const [label, value] of metaItems) {
      const item = createEl('div');
      item.append(createEl('dt', '', label), createEl('dd', '', value));
      meta.append(item);
    }

    const cta = createEl('button', 'planet-card__cta');
    cta.type = 'button';
    cta.dataset.explore = planet.id;
    const arrow = createEl('span', '', '→');
    arrow.setAttribute('aria-hidden', 'true');
    cta.append('Explorar em 3D ', arrow);

    body.append(topline, title, tagline, meta, cta);
    card.append(visual, body);
    fragment.append(card);
  });

  container.replaceChildren(fragment);
}

function formatBarValue(metric, value) {
  if (metric === 'distanceMkm') return `${oneDecimalFormatter.format(value)} mi km`;
  return `${decimalFormatter.format(value)} km`;
}

export function renderBarChart(container, planets, { metric }) {
  if (!container) return;
  const max = Math.max(1, ...planets.map((planet) => planet.metrics[metric]));
  const fragment = document.createDocumentFragment();

  planets.forEach((planet) => {
    const value = planet.metrics[metric];
    const percent = Math.max(4, Math.round((value / max) * 100));
    const row = createEl('div', 'bar-row');
    row.style.setProperty('--bar-color', planet.color);
    row.style.setProperty('--bar-value', `${percent}%`);

    const track = createEl('div', 'bar-row__track');
    track.append(createEl('span', 'bar-row__fill'));

    row.append(
      createEl('span', 'bar-row__label', planet.name),
      track,
      createEl('span', 'bar-row__value', formatBarValue(metric, value))
    );
    fragment.append(row);
  });

  container.replaceChildren(fragment);
}

export function renderFacts(container, facts) {
  if (!container) return;
  const fragment = document.createDocumentFragment();

  facts.forEach((fact, index) => {
    const card = createEl('article', `fact-card${fact.featured ? ' fact-card--featured' : ''}`);
    card.dataset.fact = fact.id;
    card.style.setProperty('--fact-accent', fact.accent);

    const indexEl = createEl('span', 'fact-card__index', padIndex(index));
    indexEl.setAttribute('aria-hidden', 'true');

    card.append(
      indexEl,
      createEl('span', 'fact-card__stat', fact.stat),
      createEl('h3', 'fact-card__title', fact.title),
      createEl('p', 'fact-card__text', fact.text)
    );
    fragment.append(card);
  });

  container.replaceChildren(fragment);
}

export function renderTourDots(container, count) {
  if (!container) return;
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < count; i += 1) {
    fragment.append(createEl('span', 'tour-dot'));
  }
  container.replaceChildren(fragment);
}

export function renderInfo(panel, body, statLabels) {
  if (!panel || !body) return;
  panel.kind.textContent = body.kindLabel;
  panel.name.textContent = body.name;
  panel.tagline.textContent = body.tagline;
  panel.description.textContent = body.description;
  panel.fact.textContent = body.quickFact;

  const fragment = document.createDocumentFragment();
  for (const [key, label] of Object.entries(statLabels)) {
    const value = body.stats?.[key];
    if (value === undefined || value === null) continue;
    const stat = createEl('div', 'info-stat');
    stat.append(createEl('dt', '', label), createEl('dd', '', String(value)));
    fragment.append(stat);
  }
  panel.stats.replaceChildren(fragment);
}
