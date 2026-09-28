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
- The whole site is one pinned screen with nine scroll steps (`.story__mark`, numbered by `--k`): 0 the intro, 1 to 4 the services, 5 how I work, 6 about, 7 contact, 8 the card. Steps 0 to 7 each pair with one `.panel__item`, in order. The sentence endings in the `<h1>` follow steps 0 to 4, and steps 5 to 8 reuse the last one. Links to a panel id (the slider names, the menu) move the slider to that step.
- The card (`.finale`) repeats the essentials in short form. If you change a service, principle or the about text, update its line in the card too. The card's contact part is the contact panel itself, moved into place by `site.js`.
- Icons are Lucide (ISC licence), inlined as SVG. To swap one, copy another icon's paths from lucide.dev into the same `<svg class="icon" viewBox="0 0 24 24">`.
- Portrait: About shows `assets/img/portrait-placeholder.svg` until the real photo is in. Save the photo with a transparent background as `assets/img/jurek.webp` (about 720 x 920) and point the `<img>` in both pages at it.
- Phone and org number are prepared as HTML comments. Search for `uncomment`.

## Deploy

Any static host works. Point it at `public/` as the publish directory:

- Cloudflare Pages / Netlify / Vercel: build command empty, output directory `public`.
- GitHub Pages: deploy `public/` with a Pages workflow (branch deploys only serve `/` or `/docs`).

Canonical URLs, sitemap and Open Graph tags assume `https://polok.no/`.
