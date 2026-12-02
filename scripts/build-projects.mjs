import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const publicDir = new URL("public/", root);
const origin = "https://polok.no";
const projects = JSON.parse(await readFile(new URL("content/projects.json", root), "utf8"))
  .sort((a, b) => a.order - b.order);

const languages = {
  nb: {
    home: "/", locale: "nb_NO", title: "Prosjekter", heading: "Ting jeg har", accent: "bygget.",
    intro: "Apper, verktøy og løsninger – fra egne idéer til praktiske behov.",
    sectionId: "prosjekter",
    view: "Se prosjektet", back: "Alle prosjekter", role: "Mitt bidrag", collaborators: "Samarbeid",
    sections: { problem: "Utgangspunktet", solution: "Løsningen", decision: "Et viktig valg", result: "Resultat",
      learning: "Det jeg lærte", next: "Neste steg" },
    links: { website: "Åpne nettsiden", app: "Åpne appen", repository: "GitHub", demo: "Se demo" },
    newTab: "(åpner i ny fane)",
    carousel: { label: "Bla i prosjektene", previous: "Forrige prosjekt", next: "Neste prosjekt", count: "Prosjekt", of: "av", pause: "Sett prosjektkarusellen på pause", play: "Start prosjektkarusellen" },
  },
  en: {
    home: "/en/", locale: "en_GB", title: "Projects", heading: "Things I’ve", accent: "built.",
    intro: "Apps, tools, and solutions shaped by my own ideas and practical needs.",
    sectionId: "projects",
    view: "View project", back: "All projects", role: "My contribution", collaborators: "Collaborators",
    sections: { problem: "The starting point", solution: "The solution", decision: "A design decision", result: "Outcome",
      learning: "What I learned", next: "Next steps" },
    links: { website: "Open website", app: "Open app", repository: "GitHub", demo: "View demo" },
    newTab: "(opens in a new tab)",
    carousel: { label: "Browse projects", previous: "Previous project", next: "Next project", count: "Project", of: "of", pause: "Pause project carousel", play: "Play project carousel" },
  },
};

const escape = (value) => value.replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const route = (lang, slug = "") => languages[lang].home + "projects/" + (slug ? slug + "/" : "");
const other = (lang) => lang === "nb" ? "en" : "nb";
const localize = (value, lang) => typeof value === "string" ? value : value?.[lang];

const icon = (paths) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
const arrow = '<span class="project-arrow" aria-hidden="true">→</span>';
const external = icon('<path d="M7 17 17 7M7 7h10v10"/>');

function image(item, lang, { card = false, lazy = false, supporting = false } = {}) {
  const path = "/assets/img/projects/" + item.file.replace("{lang}", lang);
  const sizes = card ? "(max-width: 899px) 90vw, (max-width: 1200px) 45vw, 540px"
    : supporting ? "(max-width: 899px) 90vw, 680px" : "(max-width: 1200px) 90vw, 1120px";
  return `<img src="${path}-720.webp" srcset="${path}-720.webp 720w, ${path}-1440.webp 1440w" sizes="${sizes}" width="${item.width}" height="${item.height}" alt="${escape(item.alt[lang])}" decoding="async"${lazy ? ' loading="lazy"' : ""}>`;
}

function links(project, lang, klass = "") {
  const labels = languages[lang];
  return Object.entries(labels.links).flatMap(([key, label]) => {
    const url = localize(project.links?.[key], lang);
    if (!url) return [];
    return `<a${klass ? ` class="${klass}"` : ""} href="${escape(url)}" target="_blank" rel="noopener noreferrer">${label}${external}<span class="sr-only"> ${labels.newTab}</span></a>`;
  }).join("\n");
}

function meta(copy) {
  return `<p class="project-meta">${escape(copy.type)} <span aria-hidden="true"></span> ${escape(copy.status)}</p>`;
}

function card(project, lang, index, onHomepage) {
  const copy = project[lang];
  const labels = languages[lang];
  const id = project.slug;
  const heading = onHomepage ? "h3" : "h2";
  const actions = links(project, lang);
  return `<article class="project-card" aria-labelledby="title-${id}" data-tilt>
      <div class="project-card__image">${image(project.images[0], lang, { card: true, lazy: onHomepage || index > 1 })}</div>
      <div class="project-card__body">
        ${meta(copy)}
        <${heading} id="title-${id}" class="project-card__title"><a href="${route(lang, id)}" aria-labelledby="view-${id} title-${id}">${escape(project.title)}</a></${heading}>
        <p class="project-card__text">${escape(copy.summary)}</p>${onHomepage ? "" : `
        <p class="project-card__role"><strong>${labels.role}</strong> · ${escape(copy.role)}</p>`}
        <ul class="project-tags">${copy.tags.map(tag => `<li class="chip">${escape(tag)}</li>`).join("")}</ul>
        <div class="project-card__actions">
          <span class="project-card__view" id="view-${id}">${labels.view} ${arrow}</span>
          ${actions}
        </div>
      </div>
    </article>`;
}

function detail(project, lang) {
  const copy = project[lang];
  const labels = languages[lang];
  const actions = links(project, lang, "btn btn--outline");
  const figure = (item, supporting = false) => `<figure class="project-figure${supporting ? " project-figure--supporting" : ""}">
      <div class="project-figure__frame">${image(item, lang, { lazy: supporting, supporting })}</div>
      <figcaption>${escape(item.caption[lang])}</figcaption>
    </figure>`;
  return `<a class="project-back" href="${route(lang)}"><span aria-hidden="true">←</span> ${labels.back}</a>
    <header class="projects-intro">
      ${meta(copy)}
      <h1 id="project-content" tabindex="-1">${escape(project.title)}</h1>
      <p>${escape(copy.summary)}</p>
      ${actions ? `<div class="project-links">${actions}</div>` : ""}
    </header>
    <div class="project-gallery">
      ${project.images.map((item, index) => figure(item, index > 0)).join("\n      ")}
    </div>
    <dl class="project-facts">
      <div><dt>${labels.role}</dt><dd>${escape(copy.role)}</dd></div>
      ${copy.collaborators?.length ? `<div><dt>${labels.collaborators}</dt><dd>${escape(copy.collaborators.join(", "))}</dd></div>` : ""}
    </dl>
    <div class="project-story">
      ${Object.entries(labels.sections).filter(([key]) => copy[key]).map(([key, title]) =>
        `<section><h2>${title}</h2><p>${escape(copy[key])}</p></section>`
      ).join("\n      ")}
    </div>`;
}

function projectList(lang, items, onHomepage = false) {
  const controls = languages[lang].carousel;
  const count = items.length;
  const carousel = count > 1;
  return `<div class="projects-grid${carousel ? " projects-grid--carousel" : ""}" id="project-list"${onHomepage && carousel ? " data-project-loop" : ""}>
    ${items.map((project, index) => card(project, lang, index, onHomepage)).join("\n    ")}
    </div>${carousel && !onHomepage ? `
    <div class="projects-controls" role="group" aria-label="${controls.label}" hidden>
      <button type="button" class="btn btn--outline" aria-label="${controls.previous}" aria-controls="project-list" aria-disabled="true" data-project-step="-1">${icon('<path d="M19 12H5m7 7-7-7 7-7"/>')}</button>
      <span aria-hidden="true"><span data-project-index>1</span> / ${count}</span>
      <span class="sr-only" role="status" data-project-status data-prefix="${controls.count}" data-of="${controls.of}">${controls.count} 1 ${controls.of} ${count}</span>
      <button type="button" class="btn btn--outline" aria-label="${controls.next}" aria-controls="project-list" aria-disabled="false" data-project-step="1">${icon('<path d="M5 12h14m-7-7 7 7-7 7"/>')}</button>
    </div>` : ""}`;
}

function overview(lang) {
  const labels = languages[lang];
  return `<header class="projects-intro">
      <h1 id="project-content" tabindex="-1">${labels.heading} <span>${labels.accent}</span></h1>
      <p>${labels.intro}</p>
    </header>
    ${projectList(lang, projects)}`;
}

function homepageProjects(lang) {
  const labels = languages[lang];
  return `          <section class="scene scene--projects" id="${labels.sectionId}" data-from="2" data-to="2" data-pos="below" aria-labelledby="home-projects-title">
            <header class="home-projects__header">
              <h2 class="scene__title" id="home-projects-title">${labels.title}<span class="dot">.</span></h2>
              <a class="btn btn--outline" href="${route(lang)}">${labels.back}${icon('<path d="M5 12h14m-7-7 7 7-7 7"/>')}</a>
              ${projects.length > 1 ? `<button type="button" class="btn btn--outline project-loop-toggle" aria-controls="project-list" data-project-rotation data-pause="${labels.carousel.pause}" data-play="${labels.carousel.play}" hidden>${labels.carousel.pause}</button>` : ""}
            </header>
            ${projectList(lang, projects.slice(0, 2), true)}
          </section>`;
}

function sharedMarkup(homepage, lang, slug) {
  // The two homepages own the navigation, flags, and pre-paint theme script.
  const head = homepage.match(/  <link rel="icon"[\s\S]+?<script src="[^"]+particles\.js" defer><\/script>/)[0]
    .replace(/(href|src)="(?:\.\.\/)?(?=(?:favicon|apple-touch-icon|assets\/))/g, '$1="/');
  const header = homepage.match(/<header class="header">[\s\S]+?<\/header>/)[0]
    .replace(/^ {8}/gm, "")
    .replace('class="header"', 'class="header projects-header"')
    .replace(' data-hero', '')
    .replace(' data-from="0" data-to="0"', '')
    .replace(/href="#/g, `href="${languages[lang].home}#`)
    .replace('class="brand" href="./"', `class="brand" href="${languages[lang].home}"`)
    .replace(/class="nav__projects" href="[^"]+"/, `class="nav__projects" href="${route(lang)}" aria-current="${slug ? "location" : "page"}"`)
    .replace(/(<nav class="lang lang--flags"[^>]*>[\s\S]+?<\/nav>)/, markup => {
      const targets = [route("nb", slug), route("en", slug)].values();
      return markup.replace(/href="[^"]+"/g, () => `href="${targets.next().value}"`);
    });
  const skip = homepage.match(/<a class="skip" href="[^"]+">[^<]+<\/a>/)[0]
    .replace(/href="[^"]+"/, 'href="#project-content"');
  const copyright = homepage.match(/<p>© [^<]+<\/p>/)[0];
  return { head, header, skip, copyright };
}

function page(homepage, lang, project) {
  const labels = languages[lang];
  const slug = project?.slug;
  const shared = sharedMarkup(homepage, lang, slug);
  const title = escape((project?.title ?? labels.title) + " · Polok");
  const description = escape(project?.[lang].summary ?? labels.intro);
  const social = (project ?? projects[0]).socialImage;
  const canonical = origin + route(lang, slug);
  return `<!doctype html>
<!-- Generated by scripts/build-projects.mjs. Edit content/projects.json or the generator. -->
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="nb" href="${origin + route("nb", slug)}">
  <link rel="alternate" hreflang="en" href="${origin + route("en", slug)}">
  <link rel="alternate" hreflang="x-default" href="${origin + route("nb", slug)}">
  <meta name="theme-color" content="#f7f6f1" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#1a2e2a" media="(prefers-color-scheme: dark)">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Polok IT Consulting">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${origin + social.path.replace("{lang}", lang)}">
  <meta property="og:image:width" content="${social.width}">
  <meta property="og:image:height" content="${social.height}">
  <meta property="og:image:alt" content="${escape(social.alt[lang])}">
  <meta property="og:locale" content="${labels.locale}">
  <meta property="og:locale:alternate" content="${languages[other(lang)].locale}">
  <meta name="twitter:card" content="summary_large_image">
${shared.head}
</head>
<body>
  ${shared.skip}
  ${shared.header}
  <main class="wrap projects-page${project ? " projects-page--detail" : ""}">
    ${project ? detail(project, lang) : overview(lang)}
  </main>
  <footer class="footer">
    <div class="wrap footer__inner">${shared.copyright}</div>
  </footer>
</body>
</html>
`;
}

async function write(path, html) {
  const dir = new URL("." + path, publicDir);
  await mkdir(fileURLToPath(dir), { recursive: true });
  await writeFile(new URL("index.html", dir), html);
}

const pages = [undefined, ...projects];
for (const [lang, { home }] of Object.entries(languages)) {
  const file = new URL("." + home + "index.html", publicDir);
  const source = await readFile(file, "utf8");
  const homepage = source.replace(
    /(<!-- Home projects start -->)\n[\s\S]*?(          <!-- Home projects end -->)/,
    (_match, start, end) => start + "\n" + homepageProjects(lang) + "\n" + end
  );
  if (homepage !== source) await writeFile(file, homepage);
  for (const project of pages) await write(route(lang, project?.slug), page(homepage, lang, project));
}

const routePairs = [
  [languages.nb.home, languages.en.home],
  ...pages.map(project => [route("nb", project?.slug), route("en", project?.slug)]),
];
const sitemap = routePairs.flatMap(([nb, en]) => [nb, en].map(path => `  <url>
    <loc>${origin + path}</loc>
    <xhtml:link rel="alternate" hreflang="nb" href="${origin + nb}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${origin + en}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${origin + nb}"/>
  </url>`));
await writeFile(new URL("sitemap.xml", publicDir), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemap.join("\n")}
</urlset>
`);
