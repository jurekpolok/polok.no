import { readFile, readdir, stat } from "node:fs/promises";

export const contentDir = new URL("../content/projects/", import.meta.url);
export const publicDir = new URL("../public/", import.meta.url);
export const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const locales = ["nb", "en"];
const isText = (value) => typeof value === "string" && value.trim().length > 0;
export const localize = (value, lang) => typeof value === "string" ? value.replaceAll("{lang}", lang) : value?.[lang];

function assetPath(src, slug) {
  return src.startsWith("/") ? src : `/assets/img/projects/${slug}/${src}`;
}

export async function loadProjects() {
  const files = (await readdir(contentDir)).filter((file) => file.endsWith(".json")).sort();
  const projects = [];
  for (const file of files) {
    const project = JSON.parse(await readFile(new URL(file, contentDir), "utf8"));
    const fail = (message) => { throw new Error(`content/projects/${file}: ${message}`); };
    if (!project || !isText(project.slug) || !validSlug.test(project.slug) || file !== `${project.slug}.json`) {
      fail("The lowercase slug must match the filename.");
    }
    for (const key of ["draft", "featured"]) {
      if (project[key] !== undefined && typeof project[key] !== "boolean") fail(`${key} must be true or false.`);
    }
    if (project.draft) continue;
    // A title is one text for both languages, or { "nb": …, "en": … }.
    if (!isText(project.title) && !locales.every((lang) => isText(project.title?.[lang]))) fail("Add a title.");
    if (!Number.isFinite(project.order)) fail("Set order to a number.");
    if (!["app", "guide", "website"].includes(project.category)) {
      fail('Set category to "app", "guide" or "website".');
    }
    for (const lang of locales) {
      const copy = project[lang];
      for (const key of ["summary", "type", "status"]) {
        if (!isText(copy?.[key])) fail(`Add ${lang}.${key}.`);
      }
      for (const key of ["problem", "solution", "decision", "result", "learning", "next"]) {
        if (copy[key] !== undefined && !isText(copy[key])) fail(`${lang}.${key} must contain text or be omitted.`);
      }
      if (copy.collaborators !== undefined && (!Array.isArray(copy.collaborators) || !copy.collaborators.every(isText))) {
        fail(`${lang}.collaborators must be a list of text values.`);
      }
    }
    for (const [key, value] of Object.entries(project.links ?? {})) {
      if (!["website", "app", "repository", "demo"].includes(key)) fail(`Unknown link type: ${key}.`);
      for (const lang of locales) {
        const url = localize(value, lang);
        if (url === undefined && typeof value === "object" && value !== null) continue;
        if (!isText(url) || !/^https?:\/\//i.test(url) || !URL.canParse(url)) fail(`links.${key} must be an HTTP or HTTPS URL.`);
      }
    }
    const verifyAsset = async (asset, field) => {
      if (!isText(asset) || !/^\/?(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+\.(avif|webp|png|jpe?g|gif)$/i.test(asset)) {
        fail(`${field} must point to a local image.`);
      }
      const path = assetPath(asset, project.slug);
      const info = await stat(new URL("." + path, publicDir)).catch(() => null);
      if (!info?.isFile()) fail(`${field}: missing public${path}.`);
      return path;
    };
    if (!Array.isArray(project.images) || !project.images.length) fail("Add at least one screenshot to images.");
    for (const [index, image] of project.images.entries()) {
      if (!image || typeof image !== "object") fail(`images[${index}] must be an image entry.`);
      const sources = {};
      const smallSources = {};
      for (const lang of locales) {
        for (const field of ["alt", "caption"]) {
          if (!isText(image[field]?.[lang])) fail(`Add images[${index}].${field}.${lang}.`);
        }
        sources[lang] = await verifyAsset(localize(image.src, lang), `images[${index}].src (${lang})`);
        if (image.small !== undefined) {
          smallSources[lang] = await verifyAsset(localize(image.small, lang), `images[${index}].small (${lang})`);
        }
      }
      image.src = sources;
      if (image.small !== undefined) image.small = smallSources;
    }
    // A picture beside a section of the story: an index into images, or an image entry of its own (alt text required,
    // no caption, since the section's text says what it shows).
    const storyKeys = ["problem", "solution", "decision", "result", "learning", "next"];
    // Every part of the story that has text gets a picture beside it.
    for (const key of storyKeys) {
      if (locales.some((lang) => isText(project[lang][key])) && project.storyImages?.[key] === undefined) {
        fail(`Add storyImages.${key}: a picture for that part of the story (an image index or an image entry).`);
      }
    }
    for (const [key, value] of Object.entries(project.storyImages ?? {})) {
      if (!storyKeys.includes(key)) fail(`Unknown story section in storyImages: ${key}.`);
      if (Number.isInteger(value)) {
        if (!project.images[value]) fail(`storyImages.${key} points to a missing image.`);
        project.storyImages[key] = project.images[value];
        continue;
      }
      if (!value || typeof value !== "object") fail(`storyImages.${key} must be an image index or an image entry.`);
      const sources = {};
      const smallSources = {};
      for (const lang of locales) {
        if (!isText(value.alt?.[lang])) fail(`Add storyImages.${key}.alt.${lang}.`);
        sources[lang] = await verifyAsset(localize(value.src, lang), `storyImages.${key}.src (${lang})`);
        if (value.small !== undefined) smallSources[lang] = await verifyAsset(localize(value.small, lang), `storyImages.${key}.small (${lang})`);
      }
      value.src = sources;
      if (value.small !== undefined) value.small = smallSources;
    }
    if (project.socialImage) {
      const paths = {};
      for (const lang of locales) {
        if (!isText(project.socialImage.alt?.[lang])) fail(`Add socialImage.alt.${lang}.`);
        paths[lang] = await verifyAsset(localize(project.socialImage.path, lang), `socialImage.path (${lang})`);
      }
      project.socialImage.path = paths;
    }
    projects.push(project);
  }
  if (!projects.length) throw new Error("Publish at least one project to generate the portfolio.");
  return projects.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}
