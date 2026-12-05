# Portfolio projects

Use the workflow in README.md when adding or editing a project.

- Create new entries with `npm run project:new -- <slug> "<title>"`. Edit the manifest in `content/projects/`; put the user's screenshots in the matching folder under `public/assets/img/projects/`.
- Write concise Norwegian and English copy and captions based on the material the user supplies. List screenshots in display order with the cover first. Keep incomplete entries as drafts and include only verified destinations.
- Set `featured` when the project should appear on the homepage. The generator includes every published project in both project indexes.
- Run `npm run projects:build` and `npm run projects:check`. Keep generated files with the manifest and image changes. Change the generator to edit the shared page templates.
- For an app with both a desktop and a phone view, make the cover with `npm run cover -- <slug>`: icon, name and a short line on the left, a desktop screenshot on a tilted screen and a phone screenshot in a burgundy phone frame on the right. Put the screenshots and `cover.json` in `content/covers/<slug>/` (see README.md), and list `cover-{lang}-1440.webp` first in the manifest's images.
- Screenshots of private apps use made-up data only: fictional names, `@example` addresses, invented amounts. No real people, emails or internal details.
- Every part of the story (problem, solution, decision, result and so on) has a picture beside it, set in `storyImages`: an index into `images`, or an image entry of its own. The page shows each part beside its picture, on alternating sides, and the pictures open full screen. Pick the picture that shows what the text says; for the starting point, draw the manual work the project replaced if there is no screenshot of it.
- Set `category` on every project: `app`, `guide` or `website`. It shows as a coloured label on the card and the project page, and the full project list can be filtered by it.
- Every project page ends with a "Vil du vite mer? / Want to find out more?" panel when the project has a public `website`, `app`, `demo` or `repository` link, then "Neste prosjekt". The generator adds it from `links`; leave `links` empty for projects without a public link, and the panel is left out.
- After changing `site.css` or any file in `public/assets/js/`, run `npm run projects:build`. It stamps a fingerprint of each file into every page (`site.css?v=…`), so a changed file reaches visitors at once; a page with an old fingerprint would keep the old file. `npm run projects:check` fails when a fingerprint is out of date, and so does the GitHub Pages deploy.
- GitHub Pages hosts the site: every push to `main` publishes `public/` (`.github/workflows/pages.yml`). Keep `public/CNAME`.
