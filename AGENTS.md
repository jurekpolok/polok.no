# Portfolio projects

Use the workflow in README.md when adding or editing a project.

- Create new entries with `npm run project:new -- <slug> "<title>"`. Edit the manifest in `content/projects/`; put the user's screenshots in the matching folder under `public/assets/img/projects/`.
- Write concise Norwegian and English copy and captions based on the material the user supplies. List screenshots in display order with the cover first. Keep incomplete entries as drafts and include only verified destinations.
- Set `featured` when the project should appear on the homepage. The generator includes every published project in both project indexes.
- Run `npm run projects:build` and `npm run projects:check`. Keep generated files with the manifest and image changes. Change the generator to edit the shared page templates.
