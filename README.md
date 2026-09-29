# polok.no

Website for Polok IT Consulting. Static HTML, CSS and a little JavaScript: no framework, no build step, no dependencies.

Design: the Polok IT Consulting design system (paper, ink, brass, IBM Plex Sans). Decisions and the three directions considered are in [`docs/superpowers/specs/2026-09-28-polok-website-design.md`](docs/superpowers/specs/2026-09-28-polok-website-design.md).

## Structure

```
public/                 web root, deploy this folder
  index.html            Norwegian (default)
  en/index.html         English
  assets/css/site.css   tokens, layout, motion
  assets/js/site.js     entrance, the steps (sentence, sidebar, parts), copy email
  assets/fonts/         IBM Plex Sans, variable woff2 (OFL)
  assets/img/           Open Graph images and the portrait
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
- The whole site is one pinned screen with eight scroll steps (`.story__mark`, numbered by `--k`): 0 the landing, 1 to 4 the services, 5 how I work, 6 about, 7 Kontakt, which is the business card. Every part says which steps it is on show for with `data-from` and `data-to`. The sentence endings in the `<h1>` follow steps 0 to 4.
- The sidebar (`.sidebar`) appears from step 1. Its names are plain links, like the button on the landing and the menu; each jumps to its step, and `#kontakt` goes straight to the card. On phones the sidebar is a bar along the foot of the screen.
- The card (`.bcard`) is the whole contact step: the heading "En kort e-post er nok." and its line, the four services with their icons, the name, role and email. Each `.bcard__row` falls into it from above, lowest first (`--i`), and flies back up when you scroll away; the email line only drops a short way, so tabbing to it never scrolls the page. The services on the card are taken from the service panels when the pages are built, so change them there. Its type is sized in container units, so it reads the same at every size.
- Cards with `data-tilt` (the cells in How I work, and the card) lean towards a mouse pointer with a soft shine under it. Touch screens and reduced motion get no lean.
- Icons are Lucide (ISC licence), inlined as SVG. To swap one, copy another icon's paths from lucide.dev into the same `<svg class="icon" viewBox="0 0 24 24">`.
- Portraits: `assets/img/jurek.webp` and `jurek-410.webp` (the dark one, on ink) are cut from `jurek-bg.webp`; `jurek-light.webp` and `jurek-light-410.webp` (the bright one, laid on the paper colour) are cut from `light-jurek-bg.png`. Both are cut the same way, so they line up. About shows the one for the theme; the card always shows the dark one.
- Theme: the toggle in the header (`.theme-toggle`, "Classic" from toggles.dev by Alfie Jones, MIT licence) follows the system until a visitor picks, and remembers the pick in `localStorage` (`polok-theme`); the script in `<head>` applies it before the first paint. The new theme opens out from the toggle in a circle (View Transitions); without support, or with reduced motion, it switches at once.
- About: certifications go in the `about__chips` list under "Sertifiseringer" (there is a commented-out example), before the "Flere kommer" chip. GitHub and LinkedIn are the chips under "Finn meg på".
- Phone and org number are prepared as HTML comments. Search for `uncomment`.

## Deploy

Any static host works. Point it at `public/` as the publish directory:

- Cloudflare Pages / Netlify / Vercel: build command empty, output directory `public`.
- GitHub Pages: deploy `public/` with a Pages workflow (branch deploys only serve `/` or `/docs`).

Canonical URLs, sitemap and Open Graph tags assume `https://polok.no/`.
