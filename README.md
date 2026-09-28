# polok.no

Website for Polok IT Consulting. Static HTML, CSS and a little JavaScript: no framework, no build step, no dependencies.

Design: the Polok IT Consulting design system (paper, ink, brass, IBM Plex Sans). Decisions and the three directions considered are in [`docs/superpowers/specs/2026-09-28-polok-website-design.md`](docs/superpowers/specs/2026-09-28-polok-website-design.md).

## Structure

```
public/                 web root, deploy this folder
  index.html            Norwegian (default)
  en/index.html         English
  assets/css/site.css   tokens, layout, motion
  assets/js/site.js     entrance, scroll reveals, the rolling sentence, the finale card, copy email
  assets/fonts/         IBM Plex Sans, variable woff2 (OFL)
  assets/img/           Open Graph images
  favicon.svg, favicon.ico, apple-touch-icon.png, robots.txt, sitemap.xml
concepts/               throwaway prototypes of the two other directions
docs/                   design spec
```

## Preview locally

```sh
npx serve public
```

Then open http://localhost:3000. (Opening the files directly also works, but the copy button needs http.)

## Edit

- Copy lives in `public/index.html` and `public/en/index.html`. Keep both in step.
- The rolling sentence: each `.phrase__item` in the `<h1>` pairs with the block that has the same `data-phrase` number. Each service is one screen; the links in the Tjenester row point at their ids.
- The finale card (`.finale`) repeats the essentials in short form. If you change a service, principle or the about text, update its row in the card too.
- Photo, phone and org number are prepared as HTML comments. Search for `uncomment`.

## Deploy

Any static host works. Point it at `public/` as the publish directory:

- Cloudflare Pages / Netlify / Vercel: build command empty, output directory `public`.
- GitHub Pages: deploy `public/` with a Pages workflow (branch deploys only serve `/` or `/docs`).

Canonical URLs, sitemap and Open Graph tags assume `https://polok.no/`.
