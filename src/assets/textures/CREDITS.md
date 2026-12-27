# Créditos das texturas planetárias

Os mapas equirretangulares em `src/assets/textures/` são derivados das texturas do
**[Solar System Scope](https://www.solarsystemscope.com/textures/)**, distribuídas sob a licença
**[Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/)**.

- Fonte: <https://www.solarsystemscope.com/textures/>
- Licença: <https://creativecommons.org/licenses/by/4.0/>
- Os mapas originais são compostos a partir de dados e imagens da NASA (MESSENGER, Viking,
  Cassini, Hubble, Blue Marble, entre outros), com ajustes de cor e preenchimento de lacunas
  feitos pela Solar System Scope.
- A Solar System Scope e a NASA não endossam este projeto.

## Arquivos locais e alterações

Os originais foram obtidos na categoria *Solar System Scope* do Wikimedia Commons
(<https://commons.wikimedia.org/wiki/Category:Solar_System_Scope>) e convertidos para WebP
com redimensionamento Lanczos, para uso local e offline no site.

| Arquivo local | Original | Dimensões finais | Alterações |
|---|---|---|---|
| `sun.webp` | `Solarsystemscope_texture_8k_sun.jpg` (4096×2048) | 2048×1024 | redimensionamento + WebP |
| `mercury.webp` | `Solarsystemscope_texture_2k_mercury.jpg` | 2048×1024 | WebP |
| `venus.webp` | `Solarsystemscope_texture_4k_venus_atmosphere.jpg` (4096×2048) | 2048×1024 | redimensionamento + WebP |
| `earth.webp` | `Solarsystemscope_texture_8k_earth_daymap.jpg` (8192×4096) | 2048×1024 | redimensionamento + WebP |
| `earth_clouds.webp` | `Solarsystemscope_texture_2k_earth_clouds.jpg` | 1024×512 | redimensionamento + WebP + canal alpha derivado da luminância |
| `moon.webp` | `Solarsystemscope_texture_2k_moon.jpg` | 1024×512 | redimensionamento + WebP |
| `mars.webp` | `Solarsystemscope_texture_2k_mars.jpg` | 2048×1024 | WebP |
| `jupiter.webp` | `Solarsystemscope_texture_8k_jupiter.jpg` (4096×2048) | 2048×1024 | redimensionamento + WebP |
| `saturn.webp` | `Solarsystemscope_texture_8k_saturn.jpg` (4096×2048) | 2048×1024 | redimensionamento + WebP |
| `saturn_ring.webp` | `Solarsystemscope_texture_8k_saturn_ring_alpha.png` (8192×500) | 1024×64 | redimensionamento + WebP sem perdas (alpha preservado) |
| `uranus.webp` | `Solarsystemscope_texture_2k_uranus.jpg` | 2048×1024 | WebP |
| `neptune.webp` | `Solarsystemscope_texture_2k_neptune.jpg` | 2048×1024 | WebP |

## O que continua procedural

Gerados em `<canvas>` por `src/scene/textures.js` e usados em tempo de execução:

- brilho do Sol (sprites aditivos);
- campo estelar, Via Láctea estilizada e nebulosas;
- anéis de Urano;
- luas secundárias (Fobos, Deimos, Io, Europa, Ganimedes, Calisto, Titã e Tritão);
- **fallback** de todos os mapas acima (se um WebP local não carregar, a textura procedural
  correspondente permanece na superfície).
