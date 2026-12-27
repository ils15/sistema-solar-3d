/**
 * Dados do Sistema Solar — fonte única de verdade para cena 3D, painéis,
 * catálogo, gráficos comparativos e curiosidades.
 *
 * Valores astronômicos são aproximados e arredondados para fins educativos.
 * Os campos em `scene` usam escalas artísticas comprimidas: não representam
 * proporções reais de tamanho ou distância.
 */

export const SUN = {
  id: 'sol',
  name: 'Sol',
  kind: 'star',
  kindLabel: 'Estrela anã amarela',
  tagline: 'A estrela que sustenta o nosso sistema',
  description:
    'Com cerca de 4,6 bilhões de anos, o Sol é uma imensa esfera de plasma que transforma hidrogênio em hélio no seu núcleo. Sua gravidade mantém planetas, luas, asteroides e cometas em órbita, enquanto sua luz e seu calor tornam a vida possível na Terra.',
  color: '#ffb347',
  accent: '#ff7a18',
  stats: {
    diameter: '1.392.700 km',
    distance: 'Centro do sistema',
    orbitPeriod: '225–250 mi anos (galáctica)',
    rotationPeriod: '25–35 dias',
    moons: '0',
    temperature: '5.500 °C (superfície)',
  },
  metrics: {
    diameterKm: 1392700,
    distanceMkm: 0,
    orbitDays: null,
    moons: 0,
    avgTempC: 5500,
  },
  quickFact:
    'O Sol concentra cerca de 99,86% de toda a massa do Sistema Solar. A luz que ele emite hoje leva pouco mais de 8 minutos para chegar à Terra.',
  scene: {
    radius: 2.5,
    orbitRadius: 0,
    orbitSpeed: 0,
    rotationSpeed: 0.045,
    axialTilt: 0,
    phase: 0,
    textureType: 'sun',
    palette: ['#fff7cc', '#ffd166', '#ff9f1c', '#ff5e00'],
    glow: ['#fff3b0', '#ff9d2e', '#ff4d00'],
    moons: [],
    rings: null,
  },
};

export const PLANETS = [
  {
    id: 'mercurio',
    name: 'Mercúrio',
    kind: 'rocky',
    kindLabel: 'Planeta rochoso',
    tagline: 'O mensageiro veloz do Sol',
    description:
      'O menor planeta do Sistema Solar é também o mais rápido: completa uma volta ao redor do Sol em apenas 88 dias terrestres. Sem uma atmosfera espessa para reter calor, Mercúrio alterna entre dias escaldantes e noites congelantes.',
    color: '#b7ada0',
    accent: '#e2d9cc',
    stats: {
      diameter: '4.879 km',
      distance: '57,9 mi km',
      orbitPeriod: '88 dias',
      rotationPeriod: '58,6 dias',
      moons: '0',
      temperature: '-173 °C a 427 °C',
    },
    metrics: {
      diameterKm: 4879,
      distanceMkm: 57.9,
      orbitDays: 88,
      moons: 0,
      avgTempC: 167,
    },
    quickFact:
      'Apesar de ser o planeta mais próximo do Sol, Mercúrio não é o mais quente — Vênus, com sua atmosfera densa de efeito estufa, leva esse título.',
    scene: {
      radius: 0.3,
      orbitRadius: 5,
      orbitSpeed: 0.62,
      rotationSpeed: 0.12,
      axialTilt: 0.001,
      phase: 0.4,
      textureType: 'rocky',
      palette: ['#8d8478', '#b7ada0', '#5f574f', '#d8d0c5'],
      moons: [],
      rings: null,
    },
  },
  {
    id: 'venus',
    name: 'Vênus',
    kind: 'rocky',
    kindLabel: 'Planeta rochoso',
    tagline: 'O forno de efeito estufa',
    description:
      'Quase do tamanho da Terra, Vênus é envolvido por nuvens espessas de ácido sulfúrico que refletem a luz do Sol e o transformam no objeto mais brilhante do nosso céu depois do Sol e da Lua. Sob as nuvens, a pressão é esmagadora e a temperatura passa dos 460 °C.',
    color: '#f6d186',
    accent: '#ffb95e',
    stats: {
      diameter: '12.104 km',
      distance: '108,2 mi km',
      orbitPeriod: '225 dias',
      rotationPeriod: '243 dias (retrógrada)',
      moons: '0',
      temperature: '464 °C (média)',
    },
    metrics: {
      diameterKm: 12104,
      distanceMkm: 108.2,
      orbitDays: 225,
      moons: 0,
      avgTempC: 464,
    },
    quickFact:
      'Em Vênus, um dia dura mais do que um ano: a rotação completa leva 243 dias terrestres, enquanto a volta ao redor do Sol leva 225. E o planeta gira no sentido oposto ao dos demais.',
    scene: {
      radius: 0.46,
      orbitRadius: 6.6,
      orbitSpeed: 0.46,
      rotationSpeed: -0.05,
      axialTilt: 3.09,
      phase: 2.1,
      textureType: 'cloudy',
      palette: ['#f6d186', '#e8a94e', '#c77b30', '#fff0c2'],
      moons: [],
      rings: null,
    },
  },
  {
    id: 'terra',
    name: 'Terra',
    kind: 'rocky',
    kindLabel: 'Planeta rochoso',
    tagline: 'O oásis azul que chamamos de casa',
    description:
      'A Terra é o único lugar conhecido do Universo com vida. Sua distância ideal do Sol, a atmosfera rica em oxigênio e a presença abundante de água líquida criaram as condições para ecossistemas complexos prosperarem por bilhões de anos.',
    color: '#4f8ff7',
    accent: '#67e8f9',
    stats: {
      diameter: '12.742 km',
      distance: '149,6 mi km',
      orbitPeriod: '365,25 dias',
      rotationPeriod: '23h 56min',
      moons: '1',
      temperature: '15 °C (média)',
    },
    metrics: {
      diameterKm: 12742,
      distanceMkm: 149.6,
      orbitDays: 365.25,
      moons: 1,
      avgTempC: 15,
    },
    quickFact:
      'Cerca de 71% da superfície terrestre é coberta por água. Vista do espaço, a combinação de oceanos, continentes e nuvens rendeu ao nosso planeta o apelido de “Planeta Azul”.',
    scene: {
      radius: 0.5,
      orbitRadius: 8.3,
      orbitSpeed: 0.3,
      rotationSpeed: 0.5,
      axialTilt: 0.409,
      phase: 5.4,
      textureType: 'earth',
      palette: ['#134a9e', '#1f6fd0', '#2f8a4f', '#c9b27c', '#f4f8ff'],
      moons: [
        { name: 'Lua', radius: 0.27, orbitRadius: 2.1, speed: 1.5, phase: 0.5, color: '#cbd5e1' },
      ],
      rings: null,
    },
  },
  {
    id: 'marte',
    name: 'Marte',
    kind: 'rocky',
    kindLabel: 'Planeta rochoso',
    tagline: 'O planeta vermelho e seus segredos',
    description:
      'O óxido de ferro em sua superfície dá a Marte a cor avermelhada que o tornou famoso. O planeta abriga o Monte Olimpo, o maior vulcão conhecido do Sistema Solar, e o Valles Marineris, um cânion que se estenderia de ponta a ponta dos Estados Unidos.',
    color: '#e07a3f',
    accent: '#ff9d6b',
    stats: {
      diameter: '6.779 km',
      distance: '227,9 mi km',
      orbitPeriod: '687 dias',
      rotationPeriod: '24h 37min',
      moons: '2',
      temperature: '-63 °C (média)',
    },
    metrics: {
      diameterKm: 6779,
      distanceMkm: 227.9,
      orbitDays: 687,
      moons: 2,
      avgTempC: -63,
    },
    quickFact:
      'O Monte Olimpo tem cerca de 22 km de altura — quase duas vezes e meia o Monte Everest. Evidências geológicas indicam que Marte já teve rios, lagos e possivelmente um oceano no hemisfério norte.',
    scene: {
      radius: 0.38,
      orbitRadius: 10,
      orbitSpeed: 0.24,
      rotationSpeed: 0.42,
      axialTilt: 0.44,
      phase: 4,
      textureType: 'mars',
      palette: ['#c1440e', '#e07a3f', '#8c2f0d', '#f3c6a0'],
      moons: [
        { name: 'Fobos', radius: 0.11, orbitRadius: 1.8, speed: 2.2, phase: 0.2, color: '#b8a89a' },
        { name: 'Deimos', radius: 0.08, orbitRadius: 2.6, speed: 1.5, phase: 2.2, color: '#a99c92' },
      ],
      rings: null,
    },
  },
  {
    id: 'jupiter',
    name: 'Júpiter',
    kind: 'gas-giant',
    kindLabel: 'Gigante gasoso',
    tagline: 'O colosso de tempestades eternas',
    description:
      'Júpiter é tão massivo que poderia abrigar mais de 1.300 Terras em seu interior. Suas faixas coloridas são correntes de nuvens de amônia e água, e a Grande Mancha Vermelha é uma tempestade maior que o nosso planeta que gira há séculos.',
    color: '#d8b48c',
    accent: '#f0a46e',
    stats: {
      diameter: '139.820 km',
      distance: '778,5 mi km',
      orbitPeriod: '11,86 anos',
      rotationPeriod: '9h 56min',
      moons: '95+',
      temperature: '-145 °C (topo das nuvens)',
    },
    metrics: {
      diameterKm: 139820,
      distanceMkm: 778.5,
      orbitDays: 4332.6,
      moons: 95,
      avgTempC: -145,
    },
    quickFact:
      'Júpiter tem o dia mais curto entre os planetas: gira uma vez em menos de 10 horas. É tanto momento angular que o planeta se achata visivelmente nos polos.',
    scene: {
      radius: 1.4,
      orbitRadius: 13.4,
      orbitSpeed: 0.13,
      rotationSpeed: 0.85,
      axialTilt: 0.055,
      phase: 5.2,
      textureType: 'bands',
      palette: ['#d8b48c', '#b9825a', '#f0dcc0', '#8a5a3c', '#c96a4b'],
      moons: [
        { name: 'Io', radius: 0.08, orbitRadius: 1.85, speed: 2.3, phase: 0.1, color: '#f2d16b' },
        { name: 'Europa', radius: 0.07, orbitRadius: 2.2, speed: 1.8, phase: 1.6, color: '#d9c9b0' },
        { name: 'Ganimedes', radius: 0.1, orbitRadius: 2.6, speed: 1.4, phase: 3.1, color: '#b7a99a' },
        { name: 'Calisto', radius: 0.09, orbitRadius: 3.05, speed: 1.05, phase: 4.6, color: '#8d8176' },
      ],
      rings: null,
    },
  },
  {
    id: 'saturno',
    name: 'Saturno',
    kind: 'gas-giant',
    kindLabel: 'Gigante gasoso',
    tagline: 'O senhor dos anéis',
    description:
      'Saturno é famoso pelo seu sistema de anéis, formado por incontáveis fragmentos de gelo e rocha que refletem a luz solar. Com densidade menor que a da água, o planeta é um gigante gasoso de aparência dourada e atmosfera marcada por tempestades gigantes.',
    color: '#e6d3a3',
    accent: '#f4e8c8',
    stats: {
      diameter: '116.460 km',
      distance: '1,43 bi km',
      orbitPeriod: '29,45 anos',
      rotationPeriod: '10h 42min',
      moons: '270+',
      temperature: '-178 °C (média)',
    },
    metrics: {
      diameterKm: 116460,
      distanceMkm: 1433.5,
      orbitDays: 10759,
      moons: 274,
      avgTempC: -178,
    },
    quickFact:
      'Os anéis de Saturno se estendem por cerca de 282 mil km, mas têm apenas dezenas de metros de espessura em média. Se você pudesse colocá-los em uma piscina, eles flutuariam.',
    scene: {
      radius: 1.18,
      orbitRadius: 16.8,
      orbitSpeed: 0.095,
      rotationSpeed: 0.78,
      axialTilt: 0.47,
      phase: 1.1,
      textureType: 'bands',
      palette: ['#e6d3a3', '#c9b07a', '#f4e8c8', '#a88a56'],
      moons: [
        { name: 'Titã', radius: 0.16, orbitRadius: 2.75, speed: 1.05, phase: 2.4, color: '#e6b86a' },
      ],
      rings: {
        inner: 1.45,
        outer: 2.45,
        opacity: 0.92,
        palette: ['#f4e8c8', '#cbb68b', '#8a7655', '#fff6dd'],
      },
    },
  },
  {
    id: 'urano',
    name: 'Urano',
    kind: 'ice-giant',
    kindLabel: 'Gigante de gelo',
    tagline: 'O gigante que gira deitado',
    description:
      'Urano tem o eixo de rotação inclinado em quase 98° em relação ao seu plano orbital — provavelmente por causa de uma colisão colossal no passado. O metano na atmosfera absorve a luz vermelha e dá ao planeta seu tom azul-esverdeado característico.',
    color: '#a7e8ea',
    accent: '#7fd4dc',
    stats: {
      diameter: '50.724 km',
      distance: '2,87 bi km',
      orbitPeriod: '84 anos',
      rotationPeriod: '17h 14min (retrógrada)',
      moons: '28+',
      temperature: '-224 °C (média)',
    },
    metrics: {
      diameterKm: 50724,
      distanceMkm: 2872.5,
      orbitDays: 30687,
      moons: 28,
      avgTempC: -224,
    },
    quickFact:
      'Urano registra a temperatura média mais fria entre os planetas do Sistema Solar, chegando a -224 °C. Ele também possui anéis finos e escuros, descobertos em 1977.',
    scene: {
      radius: 0.82,
      orbitRadius: 20,
      orbitSpeed: 0.068,
      rotationSpeed: 0.55,
      axialTilt: 1.71,
      phase: 3.2,
      textureType: 'ice',
      palette: ['#a7e8ea', '#7fd4dc', '#c9f5f3', '#5fb6c4'],
      moons: [],
      rings: {
        inner: 1.4,
        outer: 1.85,
        opacity: 0.4,
        palette: ['#bff3f2', '#7fd4dc', '#4c9fae'],
      },
    },
  },
  {
    id: 'netuno',
    name: 'Netuno',
    kind: 'ice-giant',
    kindLabel: 'Gigante de gelo',
    tagline: 'O mundo dos ventos supersônicos',
    description:
      'Netuno é o planeta mais distante do Sol e foi o primeiro a ser descoberto por cálculos matemáticos antes de ser observado por um telescópio, em 1846. Sua atmosfera azul-profunda abriga os ventos mais rápidos já medidos no Sistema Solar.',
    color: '#3f74e0',
    accent: '#7fb0ff',
    stats: {
      diameter: '49.244 km',
      distance: '4,50 bi km',
      orbitPeriod: '164,8 anos',
      rotationPeriod: '16h 06min',
      moons: '16+',
      temperature: '-214 °C (média)',
    },
    metrics: {
      diameterKm: 49244,
      distanceMkm: 4495.1,
      orbitDays: 60190,
      moons: 16,
      avgTempC: -214,
    },
    quickFact:
      'Em Netuno, ventos podem ultrapassar 2.100 km/h — mais rápidos que a velocidade do som na Terra. O planeta leva 164,8 anos terrestres para completar uma única volta ao redor do Sol.',
    scene: {
      radius: 0.79,
      orbitRadius: 23.2,
      orbitSpeed: 0.054,
      rotationSpeed: 0.6,
      axialTilt: 0.49,
      phase: 0.7,
      textureType: 'ice',
      palette: ['#2f54c9', '#3f74e0', '#1d3a94', '#7fb0ff'],
      moons: [
        { name: 'Tritão', radius: 0.1, orbitRadius: 2.2, speed: 1.2, phase: 1.3, color: '#b9c6d8' },
      ],
      rings: null,
    },
  },
];

export const BODIES = [SUN, ...PLANETS];

export const TOUR_IDS = BODIES.map((body) => body.id);

export const HERO_STATS = [
  { value: '8', label: 'planetas' },
  { value: '1', label: 'estrela' },
  { value: '4,6 bi', label: 'anos de história' },
  { value: '400+', label: 'luas conhecidas' },
];

export const CATEGORIES = [
  { id: 'all', label: 'Todos' },
  { id: 'rocky', label: 'Rochosos' },
  { id: 'gas-giant', label: 'Gigantes gasosos' },
  { id: 'ice-giant', label: 'Gigantes de gelo' },
];

export const STAT_LABELS = {
  diameter: 'Diâmetro',
  distance: 'Distância do Sol',
  orbitPeriod: 'Ano orbital',
  rotationPeriod: 'Dia (rotação)',
  moons: 'Luas',
  temperature: 'Temperatura',
};

export const FACTS = [
  {
    id: 'sol-massa',
    stat: '99,86%',
    title: 'Quase toda a massa está no Sol',
    text: 'O Sol concentra 99,86% de toda a massa do Sistema Solar. Júpiter responde pela maior parte do que sobra — todos os outros planetas, luas e asteroides somam uma fração mínima.',
    accent: '#ffb347',
    featured: true,
  },
  {
    id: 'venus-dia',
    stat: '243 dias',
    title: 'Um dia maior que um ano',
    text: 'Em Vênus, uma rotação completa leva 243 dias terrestres, enquanto a volta ao redor do Sol leva 225 dias. E o planeta gira no sentido contrário ao dos outros planetas rochosos.',
    accent: '#f6c56b',
  },
  {
    id: 'jupiter-volume',
    stat: '1.321',
    title: 'Terras caberiam em Júpiter',
    text: 'O maior planeta do Sistema Solar tem cerca de 11 vezes o diâmetro da Terra. Em volume, caberiam mais de 1.300 planetas como o nosso dentro dele.',
    accent: '#e0a46e',
  },
  {
    id: 'marte-olimpo',
    stat: '22 km',
    title: 'O Monte Olimpo em Marte',
    text: 'O maior vulcão conhecido do Sistema Solar fica em Marte e tem quase duas vezes e meia a altura do Monte Everest. Sua base seria larga o suficiente para cobrir o estado do Arizona, nos EUA.',
    accent: '#ff7a4d',
  },
  {
    id: 'netuno-ventos',
    stat: '2.100 km/h',
    title: 'Ventos supersônicos em Netuno',
    text: 'A atmosfera de Netuno registra os ventos mais rápidos do Sistema Solar, com rajadas que podem passar de 2.000 km/h — mais velozes que o som na Terra.',
    accent: '#5b8cff',
  },
  {
    id: 'saturno-aneis',
    stat: '~10 m',
    title: 'Anéis finos como seda',
    text: 'Os anéis de Saturno se estendem por cerca de 282 mil km, mas são incrivelmente finos: em média, têm apenas dezenas de metros de espessura. São feitos principalmente de gelo e rocha.',
    accent: '#f4e3b2',
  },
  {
    id: 'europa-agua',
    stat: '2×',
    title: 'Europa tem mais água que a Terra',
    text: 'Sob a crosta de gelo de Europa, uma das luas de Júpiter, existe um oceano salgado que pode conter o dobro da água de todos os oceanos da Terra — um dos lugares mais promissores na busca por vida fora do nosso planeta.',
    accent: '#8be9fd',
  },
];

const BODY_INDEX = new Map(BODIES.map((body) => [body.id, body]));

/** Retorna o astro pelo id (ex.: 'sol', 'terra', 'netuno') ou undefined. */
export function getBody(id) {
  return BODY_INDEX.get(id);
}
