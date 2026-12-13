# Panelwake contributor guide

Panelwake is a static CSS library with an offline gallery. It has no application server, package dependencies or remote assets.

## Source of truth

- Edit the canonical styles in `full/` and the ordered names and stable slugs in `themes.json`.
- Edit the gallery in `gallery.html`. The build inserts the collection at its single data marker.
- Read `scripts/build.ts` for the editor field mapping. Regenerate `index.html` and `tweakcn/` with `bun scripts/build.ts`. Never hand-edit generated files.
- Preserve light and dark modes, keyboard focus, contrast and reduced motion. Check the gallery at desktop and phone sizes.

## Working agreement

Track work in the panelwake area (prefix `pw`). Keep private task notes out of the repository.
Use original artwork and generic examples. Keep secrets, personal details and machine-specific paths out of tracked files.
Enable the privacy check with `git config core.hooksPath .githooks`.

Check the current diff, preserve concurrent work and stage explicit paths. Run `bun scripts/build.ts --check` after generation and review the result. Report skipped checks.
