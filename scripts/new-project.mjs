import { mkdir, writeFile } from "node:fs/promises";
import { contentDir, publicDir, validSlug } from "./project-content.mjs";

const [slug, title] = process.argv.slice(2);
if (!slug || !validSlug.test(slug) || !title?.trim()) {
  console.error('Usage: npm run project:new -- my-project "My Project"');
  process.exitCode = 1;
} else {
  const copy = () => ({ summary: "", type: "", status: "", problem: "", solution: "", decision: "", result: "" });
  const project = {
    slug,
    title: title.trim(),
    draft: true,
    featured: true,
    category: "app", // app, guide or website
    order: Date.now(),
    links: {},
    images: [{ src: "cover.webp", alt: { nb: "", en: "" }, caption: { nb: "", en: "" } }],
    // A picture beside each part of the story: an index into images, or an image entry of its own.
    storyImages: { problem: 0, solution: 0, decision: 0, result: 0 },
    nb: copy(),
    en: copy(),
  };
  try {
    await mkdir(new URL(`assets/img/projects/${slug}/`, publicDir), { recursive: true });
    await writeFile(new URL(`${slug}.json`, contentDir), JSON.stringify(project, null, 2) + "\n", { flag: "wx" });
    console.log(`Created draft content/projects/${slug}.json. Add screenshots to public/assets/img/projects/${slug}/.`);
    console.log('Fill both languages, give each part of the story a fitting picture in storyImages, remove unused empty fields, set "draft": false, and run npm run projects:build.');
  } catch (error) {
    console.error(error.code === "EEXIST" ? `That project already exists: ${slug}` : error.message);
    process.exitCode = 1;
  }
}
