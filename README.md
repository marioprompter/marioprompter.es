# marioprompter.es

El código de [marioprompter.es](https://marioprompter.es/), una web personal sobre cómo funciona la IA por dentro.

[![Portada de marioprompter.es: un edificio ilustrado donde varios personajes responden a una pregunta palabra a palabra](public/og.png)](https://marioprompter.es/)

La portada muestra cómo responde un modelo de lenguaje. Un personaje corta la pregunta en trozos, una araña busca cuáles se relacionan y otros tres proponen la palabra siguiente. Es una simplificación: las respuestas están escritas a mano y no hay ningún modelo detrás.

## Arrancar

Hace falta Node 22.12 o posterior.

```sh
npm install
npm run dev
```

`npm run build` genera la web estática en `dist/`.

## Dónde está cada cosa

- `src/scripts/edificio.js`: la animación, dibujada en Canvas sin librerías. Las preguntas están en la constante `Q`.
- `src/components/Edificio.astro`: la portada que contiene la animación.
- `src/layouts/BaseLayout.astro`: cabecera, pie, metadatos y estilos comunes.
- `src/marca.ts`: nombre, descripción y perfiles.
- `src/content/blog/`: los artículos, en MDX.

Hecho con [Astro](https://astro.build/) y la tipografía [Gabarito](https://fonts.google.com/specimen/Gabarito).
