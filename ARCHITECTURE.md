# Architecture

- `index.html`: application shell and ordered script entry points.
- `content/ar/`: fourteen independent study sections and eight question batches, in original order (176 questions).
- `src/i18n/ar.js`: stable section IDs mapped to Arabic labels.
- `src/core/content.js`: content registry; `content-adapter.js`: compatibility adapter; `app.js`: routing and shared state.
- `src/pages/study.js`: paginated study and question views.
- `src/components/navigation.js`: shared header and contextual controls.
- `src/utils/highlight.js`: semantic text formatting.
- `src/themes/`: base, study, pager and compact styles.
- `src/services/offline.js`: installation and local storage controls.
- `sw.js`: offline cache; update CORE and cache version when adding modules.

This is the first migration stage. UI strings and some colors remain in legacy modules; section keys are separated but full locale switching is not implemented. Original root modules remain as migration backups and are not loaded by index.html. No build step required.
