# polok.no

The Polok portfolio uses static HTML, CSS and a little JavaScript. The project generator writes pages to `public/` ahead of deployment. The site has no framework or runtime dependencies. Wrangler handles deployment.

Design: the Polok IT Consulting design system (paper, ink, brass, IBM Plex Sans). Decisions and the three directions considered are in [`docs/superpowers/specs/2026-09-28-polok-website-design.md`](docs/superpowers/specs/2026-09-28-polok-website-design.md).

## Structure

```
public/                 web root, deploy this folder
  index.html            Norwegian (default)
  en/index.html         English
  projects/             Norwegian project overview and detail pages
  en/projects/          English project overview and detail pages
  assets/css/site.css   tokens, layout, motion
  assets/js/site.js     entrance, the steps (sentence, sidebar, parts, beats), lean, theme, copy email
  assets/js/particles.js decorative pointer-reactive background
  assets/js/project-gallery.js  detail page screenshot carousel
  assets/fonts/         IBM Plex Sans, variable woff2 (OFL)
  assets/img/           Open Graph images and the portrait
  favicon.svg, favicon.ico, apple-touch-icon.png, robots.txt, sitemap.xml
content/projects/       one manifest per project with copy and screenshots for both languages
scripts/build-projects.mjs  regenerates project pages, homepage previews and sitemap
concepts/               throwaway prototypes of the two other directions
docs/                   design spec
wrangler.jsonc          Cloudflare Workers: deploys public/ as static assets
.node-version           the Node.js the Cloudflare build runs wrangler on
package.json            wrangler, pinned; package-lock.json pins everything it pulls in
```

## Preview locally

```sh
npx serve public
```

Then open http://localhost:3000. (Opening the files directly also works, but the copy button needs http.)

`npx` runs on your own Node.js: keep it at 22.23.4, 24.22.1, 26.12.1 or later in its line, the releases that fix CVE-2026-111497 (Brotli decoder).

## Edit

- Copy lives in `public/index.html` and `public/en/index.html`. Keep both in step.
- The whole site is one pinned screen with six scroll steps (`.story__mark`, numbered by `--k`): 0 the landing, 1 the services, 2 about, 3 how I work, 4 projects, 5 Kontakt, which is the business card. Every part says which steps it is on show for with `data-from` and `data-to`. While the sentence is on show (the landing and the services page) its ending (`.phrase__item`) rolls through the services every 2.1 seconds, in brass like the full stop (`--accent-text`: the brass on ink, a darker brass on paper so it reads); without JavaScript or with reduced motion it is "IT-en". The sentence is big on the landing only; from the services on it is the size of the other headings (`--scene-size`), and site.js measures each step with it at its own size. With a mouse or trackpad the wheel moves one step per push, about 400px of wheel travel (four notches): one notch does nothing, a burst moves one step, and a trackpad's momentum does not count as a second push. Touch and the keys scroll to the snap points as before.
- The services page (`.panel__item`) lists the four services (`.offer`) and beside them shows a mock-up of an admin page (`.mock`, hidden from screen readers): a side menu and a tile for each service. The page arrives with the mock-up in a mess (`data-sorted="false"`; every part carries how far off it lies, `--dx` and `--dy` in hundredths of the window's size, and how far it is turned, `--r`) and site.js starts sorting it as soon as the page shows (the parts take 1.4 s each, `--i` deciding the order), then the shields and ticks appear; coming back from further on it is already sorted, and scrolling back up to the landing sets the mess up again. It keeps to the same column as every other part. Nothing in it is smaller than 12px type or a 16px icon: a short window drops its bars of text, a narrow one its side menu, and short phones show the list only.
- The sidebar (`.sidebar`) appears from step 1: an icon and a name for every part, the one on show marked. Each is a plain link that jumps to the part's step, and `#kontakt` goes straight to the card. On phones the sidebar is a tab bar along the foot of the screen, the names under the icons, and it stays on Kontakt. The header menu on the landing lists the same parts.
- Kontakt is the heading "Ta kontakt!" and its line, centred, over a business card (`.bcard`): ID-1 proportions, 640px at most, on ink in both themes, no portrait (About has that). It holds the wordmark, the four services with their icons, the name, role and email. The whole card is the email link (the address spreads over it with a pseudo-element); only the copy button stands above it. The button on the landing says "Finn ut mer". Each `.bcard__row` falls into it from above, lowest first (`--i`), and flies back up when you scroll away; the email line only drops a short way, so tabbing to it never scrolls the page. Its type is sized in container units, so it reads the same at every size. On phones the card is as wide as the screen and as tall as what it holds, and the heading and the card sit together in the middle over the tab bar.
- Things with `data-tilt` (the cells in How I work, the mock-up window, the portrait in About, and the card) lean towards a mouse pointer; the value is the angle at the edge, in degrees. All but the portrait also get a soft shine under the pointer. Touch screens and reduced motion get no lean.
- How I work (`.how`): three cells, the first in brass and twice the height of the others. On phones they stack with the icon beside the words; on a tall phone (761px and more) the brass cell grows to fill the screen, icon at the top and words at the foot.
- Icons are Lucide (ISC licence), inlined as SVG. To swap one, copy another icon's paths from lucide.dev into the same `<svg class="icon" viewBox="0 0 24 24">`.
- Portraits: `assets/img/jurek.webp` and `jurek-410.webp` (the dark one, on ink) are cut from `jurek-bg.webp`; `jurek-light.webp` and `jurek-light-410.webp` (the bright one, laid on the paper colour) are cut from `light-jurek-bg.png`. Both are cut the same way, so they line up. About shows the one for the theme; the card always shows the dark one.
- Theme: the toggle in the header (`.theme-toggle`, "Classic" from toggles.dev by Alfie Jones, MIT licence) follows the system until a visitor picks, and remembers the pick in `localStorage` (`polok-theme`); the script in `<head>` applies it before the first paint. The new theme opens out from the toggle in a circle (View Transitions), measured in percentages of the snapshot so a high-density screen gets it in the right place; without support, or with reduced motion, it switches at once.
- About: certifications go in the `about__chips` list under "Sertifiseringer" (there is a commented-out example), before the "Flere kommer" chip; the first chip names the PECB Information Security Officer badge and links to it on Credly. In a desktop window under 1280px the portrait is smaller so each row of chips keeps to one line, and in a short one the "Flere kommer" chip is hidden. GitHub and LinkedIn are the chips under "Finn meg på". On phones the portrait is a small round one beside the heading, the lead runs full width, the three points spread over the room, and the chips sit at the foot.
- Phone and org number are prepared as HTML comments. Search for `uncomment`.

## Projects

### Add a project

```sh
npm run project:new -- my-project "My Project"
```

This creates a draft in `content/projects/my-project.json` and a folder at `public/assets/img/projects/my-project/`. Drop in screenshots and list them in the manifest in the order you want visitors to see them. A screenshot can be a PNG, WebP, JPG, or AVIF. Give each image Norwegian and English alt text and a caption. The first image is the project cover and the social preview unless you provide a separate `socialImage`.

Fill in the Norwegian (`nb`) and English (`en`) summary, type, and status. Keep the remaining case-study copy short and omit fields you do not need. Add verified `website`, `app`, `repository`, or `demo` links as available. You can use a shared URL or separate URLs per language. Set `category` to `app`, `guide` or `website`; it shows as a label on the card and the project page, and the project list can be filtered by it. Set `featured` to `false` to leave the project out of the homepage carousel. Lower `order` values appear earlier.

When the project is ready, set `draft` to `false` and run:

```sh
npm run projects:build
npm run projects:check
```

The build checks translations, link formats, and screenshot files. It updates both detail pages, both project listings, the homepages, next-project links, and the sitemap. Deleting or unpublishing a manifest removes its generated detail pages on the next build. Run the build after changes to the shared homepage header, language picker, or theme setup as well. Commit the manifest, images, and generated changes together. Cloudflare still serves `public/` directly.

### Pictures beside the story

Every part of the story that has text needs a picture, set in `storyImages`. The detail page shows each part beside its picture, on alternating sides, and a click opens the pictures full screen. A value is either the index of one of the project's `images`, or an image entry of its own (with `src`, `small`, `width`, `height` and `alt`, but no caption):

```json
"storyImages": {
  "problem": { "src": "/assets/img/projects/my-project/before-{lang}-1440.webp", "small": "/assets/img/projects/my-project/before-{lang}-720.webp", "width": 1440, "height": 900, "alt": { "nb": "…", "en": "…" } },
  "solution": 1,
  "decision": 0,
  "result": 2
}
```

For the starting point, show the manual work the project replaced. If there is no screenshot of it, draw a simple, unbranded illustration.

### Cover for apps with a desktop and a phone view

Projects with both a desktop and a phone view get a standard cover: the app's icon, name and a short line on the left, and on the right a desktop screenshot on a tilted screen with a phone screenshot in front of it, in a burgundy phone frame. Put the screenshots in `content/covers/<slug>/` with a `cover.json`:

```json
{
  "name": "Kantine<br>App",
  "tagline": { "nb": "Lunsjpåmelding,<br>gjort på sekunder.", "en": "Lunch sign-up,<br>done in seconds." },
  "icon": "<path d=\"…\"/>",
  "background": "#0e3f37",
  "iconBackground": "#0b5a4c",
  "desktop": "desktop-{lang}.png",
  "phone": "phone-{lang}.png"
}
```

- `desktop` is a 1440 × 900 screenshot; `phone` is a 390-point-wide phone screenshot taken at 2×. Use `{lang}` (`nb` or `en`) for one per language, or a plain file name to share one.
- `icon` is the inner SVG of a 24 × 24 stroke icon (Lucide works well); use `iconText` instead for a letter mark.
- `statusBar: "dark"` and `screenBackground` suit an app with a dark screen.

Then run `npm run cover -- <slug>`. It needs Google Chrome, and writes `public/assets/img/projects/<slug>/cover-nb-1440.webp`, `cover-en-1440.webp` and their 720 versions. List `/assets/img/projects/<slug>/cover-{lang}-1440.webp` (with the 720 version as `small`) first in the manifest's images, and run the project build.

### Caching

`public/_headers` tells Cloudflare how long browsers keep each file. The stylesheet, scripts and fonts are kept for a year, pictures for a day, and pages are always checked. Because the stylesheet and scripts are kept so long, every page asks for them with a fingerprint of their content (`site.css?v=…`). Run `npm run projects:build` after changing `site.css` or a script, or the pages keep pointing at the old copy; `npm run projects:check` catches it.

For an AI coding assistant, use a prompt like:

> Add **[project name]** to the Polok portfolio using the project workflow. Use the attached screenshots in the order provided. Base the Norwegian and English copy on **[project notes]**, use only the supplied links, and run the project build and check.

The polok.no screenshots show the site as it was in December 2026, in dark mode at 1440 × 900. The Hearth images come from the [Hearth repository at commit 678ed7e](https://github.com/jurekpolok/hearth/tree/678ed7e0385be1167435d97456eb074588f996fe/docs/images).

## Deploy

Any static host works. Point it at `public/` as the publish directory:

- Cloudflare Workers (the Git integration, deploy command `npx wrangler deploy`): `wrangler.jsonc` in the root uploads `public/` as static assets. Its `name` must match the Worker's name in the dashboard. `workers_dev: false` keeps the site off `polok-no.<subdomain>.workers.dev`, and `preview_urls: false` off the workers.dev address each version and branch would get; polok.no is a custom domain set in the dashboard (Settings → Domains & Routes), which wrangler leaves alone while `wrangler.jsonc` lists no routes. `.node-version` pins the Node.js the build runs on to 24.22.1, which fixes CVE-2026-111497; the build image's default (24.18.0 when this was written) does not. Pinned, it no longer follows the build image's updates, so raise it when Node.js puts out a security release. The build installs `wrangler` from `package-lock.json` (4.152.0 and every package under it, each with a checksum), so `npx wrangler deploy` runs that copy, not the latest from npm. To move to a new version, run `npm install --save-exact --save-dev wrangler@<version>` and commit both files. `allowScripts` in `package.json` keeps the install scripts of `esbuild` and `workerd` off; neither is needed, as their binaries come in their own packages.
- Cloudflare Pages / Netlify / Vercel: build command empty, output directory `public`.
- GitHub Pages: deploy `public/` with a Pages workflow (branch deploys only serve `/` or `/docs`).

Canonical URLs, sitemap and Open Graph tags assume `https://polok.no/`.
