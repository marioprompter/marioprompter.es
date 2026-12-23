# marioprompter.es

El código de [marioprompter.es](https://marioprompter.es/), una web personal sobre cómo funciona la IA por dentro.

[![Me mola la IA. Por eso no me fío. La frase «no me fío» está rodeada a boli](public/og.png)](https://marioprompter.es/)

La portada muestra a una IA que contesta palabra a palabra y a alguien que la corrige a boli. Las respuestas están escritas a mano y no hay ningún modelo detrás.

## Arrancar

Hace falta Node 22.12 o posterior.

```sh
npm install
npm run dev
```

`npm run build` genera la web estática en `dist/`.

## Dónde está cada cosa

- `src/scripts/boli.js`: la animación, con texto y trazos SVG, sin librerías. Las preguntas están en la constante `Q`.
- `src/components/Boli.astro`: la portada que contiene la animación.
- `src/layouts/BaseLayout.astro`: cabecera, pie, metadatos y estilos comunes.
- `src/marca.ts`: nombre, descripción y perfiles.
- `src/content/blog/`: los artículos, en MDX.

Hecho con [Astro](https://astro.build/) y las tipografías [Gabarito](https://fonts.google.com/specimen/Gabarito) y [Reenie Beanie](https://fonts.google.com/specimen/Reenie+Beanie).
