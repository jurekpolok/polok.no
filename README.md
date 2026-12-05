# polok.no

The Polok portfolio uses static HTML, CSS and a little JavaScript. The project generator writes pages to `public/` ahead of deployment. The site has no framework or runtime dependencies. GitHub Pages hosts it.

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
  CNAME                 the custom domain GitHub Pages serves the site on (polok.no)
content/projects/       one manifest per project with copy and screenshots for both languages
scripts/build-projects.mjs  regenerates project pages, homepage previews and sitemap
concepts/               throwaway prototypes of the two other directions
docs/                   design spec
.github/workflows/pages.yml  checks the generated pages and publishes public/ to GitHub Pages
package.json            the scripts, and playwright-core (pinned) for the cover maker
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

The build checks translations, link formats, and screenshot files. It updates both detail pages, both project listings, the homepages, next-project links, and the sitemap. Deleting or unpublishing a manifest removes its generated detail pages on the next build. Run the build after changes to the shared homepage header, language picker, or theme setup as well. Commit the manifest, images, and generated changes together. GitHub Pages serves `public/` as it is; the deploy stops if the generated pages are out of date.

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

GitHub Pages sets the caching itself: browsers keep every file for 10 minutes, and it cannot be changed per file. Every page still asks for the stylesheet and scripts with a fingerprint of their content (`site.css?v=…`), so a changed file reaches visitors at once instead of after the 10 minutes. Run `npm run projects:build` after changing `site.css` or a script, or the pages keep pointing at the old copy; `npm run projects:check` catches it, and so does the deploy.

For an AI coding assistant, use a prompt like:

> Add **[project name]** to the Polok portfolio using the project workflow. Use the attached screenshots in the order provided. Base the Norwegian and English copy on **[project notes]**, use only the supplied links, and run the project build and check.

The polok.no screenshots show the site as it was in December 2026, in dark mode at 1440 × 900. The Hearth images come from the [Hearth repository at commit 678ed7e](https://github.com/jurekpolok/hearth/tree/678ed7e0385be1167435d97456eb074588f996fe/docs/images).

## Deploy

GitHub Pages hosts the site. Every push to `main` runs `.github/workflows/pages.yml`: it checks that the generated pages are up to date (`node scripts/build-projects.mjs --check`) and publishes `public/` as it is. Nothing is built on the server. A deploy can also be started by hand under Actions → Deploy to GitHub Pages → Run workflow.

- Repository settings → Pages: Source is "GitHub Actions", the custom domain is `polok.no`, and "Enforce HTTPS" is on.
- `public/CNAME` holds the domain. Keep it: a deploy without it drops the custom domain.
- DNS is at Domeneshop. `polok.no` has the four GitHub Pages A records (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and AAAA records (2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153, 2606:50c0:8003::153), and `www` is a CNAME to `jurekpolok.github.io`, which GitHub sends on to polok.no.
- Folders are served with a trailing slash (`/projects/` → `projects/index.html`); GitHub redirects `/projects` to `/projects/`.

Canonical URLs, sitemap and Open Graph tags assume `https://polok.no/`.
