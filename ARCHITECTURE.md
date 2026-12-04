# Thesis Defense — architecture v10

A dependency-free, mobile-first static PWA. No build step or backend is required for GitHub Pages.

## Source map

- `index.html`: minimal HTML shell.
- `src/main.js`: application boot and shared state.
- `src/config/app.js`: stable route IDs, language and theme registry, content sets, navigation, storage keys, semantic tones.
- `src/core/`: DOM helpers, router, i18n, theme, storage and content loading.
- `src/i18n/ar.json`, `en.json`: semantic interface translation keys. Arabic is the default fallback.
- `src/themes/tokens.css`: shared typography, spacing, dimensions and radii. Light, dark and paper palettes are separate; all UI components consume semantic CSS variables.
- `src/components/`: reusable icons, cards, pagination and navigation.
- `src/pages/`: independent view functions (home, library, study, questions, presentations, files).
- `src/utils/`: search normalization, pagination and semantic highlighting.
- `src/services/offline.js`: installation and scoped local-data removal.
- `src/services/export/`: native Office Open XML generation, ZIP writer and PDF print view.
- `src/config/export.js`: document/export appearance and filenames.
- `content/ar/`: 14 study section JSON files, 8 question JSON batches (176 unique question IDs), semantic highlight dictionary and 20 presentation records with layout metadata. Each presentation record contains committee content and its personal speaking script.
- `assets/icons/`: SVG and 192/512px raster application icons.
- `sw.js`, `src/config/precache.js`: versioned offline cache.

## Editing a text

Edit the corresponding JSON translation key or study content record. Preserve IDs. Question mastery is keyed by `q-001`, etc.; never renumber existing questions. Paragraphs and presentation text are content, not code.

## Adding a language

Copy `src/i18n/ar.json` into a new locale file and translate all keys. Register the locale, direction and content set in `src/config/app.js`; add a `language.<id>` label to each interface catalog. The language picker is generated from the registry. A language may point to existing Arabic study content; translated scientific content requires its own matching JSON set with the same lesson/question IDs. English currently translates the interface only, not the thesis. Run `npm run precache` after adding files.

## Adding a theme

Create a CSS file following `light.css`, defining the semantic variables for `:root[data-theme="<id>"]`. Register the theme ID, add its translated label, import the CSS in `src/themes/index.css`, then regenerate precache. The components do not contain individual palette hex values. System follows the operating system light/dark preference.

## Release

Run `npm test`, then `npm run precache`. Increment VERSION in `src/config/app.js` and regenerate precache. The worker reads its cache name from the generated release manifest. The service worker preloads the complete static app, both interface catalogs, all study data, and the export code. The generated DOCX and PPTX do not depend on a remote library. The study guide PDF is saved using the browser's print dialog. Both presentation PDFs are directly generated locally from the shared slide canvas as image-based PDF pages. Browser-downloaded copies outside the site's storage are not removed by clearing site data.

The original pre-refactor code is available in Git history. The active project uses stable route IDs rather than translated labels.

## Presentation pipeline (v10)

`content/ar/presentations.json` -> `slide-layout.js` -> shared positioned model -> `slide-canvas.js` (web preview and PDF JPEG pages) or `pptx.js` (editable PowerPoint shapes and text runs, embedded original PNG art, native transitions and title entrance). `pdf.js` writes PDF objects and cross-reference offsets. `src/config/slides.js` owns the presentation palette and motion settings. The visual-map component consumes structured map metadata from maps.json, not embedded Arabic text.
