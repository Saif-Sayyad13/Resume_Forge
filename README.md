# ResumeForge

**Build a professional résumé in your browser — live preview on real A4 pages, 9 templates, one-click PDF download. No sign-up, no build step, nothing ever leaves your computer.**

Type on the left and watch the résumé update on the right, then download a sharp, searchable PDF. Fonts and the PDF libraries are bundled in the folder, so it works fully offline and your data never leaves your machine.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

## Key features

- **Live preview** — content flows onto pages 2 and 3 automatically and never gets cut in half
- **9 templates** — Aurora, Slate, Classic, Minimal, Executive, Elegant, Compact (ATS-optimized), Bold, Timeline; thumbnails render your own content
- **Design controls** — 12 accent colours plus any custom colour, 6 fonts, text size, line spacing, page margins, photo on/off and shape
- **All sections** — personal details, summary, experience, education, projects, skills, certifications, achievements, languages, and unlimited custom sections; reorder, rename or hide any section
- **Score tab** — 12-point résumé checklist with tips and strong action verbs to start bullet points
- **One-click PDF** — 3× resolution, clickable email and links, invisible selectable text layer so recruiters and ATS software can read it
- **Print / Save as text PDF** — the browser's own print output, fully real text (best for job portals)
- **PNG export** and **save / open .json data files** for backups
- **Undo and redo** (Ctrl+Z / Ctrl+Y), autosave to your browser, light and dark mode, works on phones

## Architecture

ResumeForge is a single-page, zero-dependency client application. There is no build step and no server requirement — open `index.html` and go.

- `js/app.js` — state, undo/redo history, autosave, keyboard and UI wiring
- `js/templates.js` — template registry, A4 page renderer and page-splitting logic
- `js/editor.js` — editor panels (content, design, sections, score)
- `js/export.js` — PDF (canvas raster + invisible text layer + live links), PNG, print, JSON import/export
- `js/sample.js` — sample data and defaults
- `css/app.css` — editor interface
- `css/resume.css` — résumé templates rendered into the PDF
- `vendor/` — html2canvas and jsPDF, bundled for offline use
- `fonts/` — Inter, Poppins, Source Sans 3, Montserrat, Lora, Playfair Display, Figtree, Bricolage Grotesque
- `server.js` — optional tiny zero-dependency Node server for local development

## Tech stack

HTML5 · CSS3 · JavaScript (ES6+) · html2canvas · jsPDF · Node.js (local server only)

## Local setup

No install required — double-click `index.html` in any browser.

Optional local server (Node.js 14 or newer):

```
cd Resume_Forge
npm start                 # opens http://localhost:5173
PORT=8080 npm start       # use a different port
```

### Environment variables

None required. There are no API keys, secrets, or backend services. `PORT` is optional and only changes the local development server's port. Import the repo into Vercel (or any static host) and deploy — no environment variables to configure.

## Adding your own template

1. In `js/templates.js`, add one object to `RB.TEMPLATES` (id, name, layout `'stack'` or `'side'`, default font and colour).
2. In `css/resume.css`, add rules starting with `.tpl-yourid`. Copy any existing template block as a starting point.

Use plain hex or `rgba()` colours in the resume CSS — the PDF exporter cannot read newer colour functions like `color-mix()`.

## Troubleshooting

- **Download button does nothing / "PDF libraries did not load"**: keep the `vendor` folder next to `index.html`.
- **A pop-up or download is blocked**: allow downloads for the page in your browser.
- **Print dialog shows headers and footers**: untick "Headers and footers" in the print dialog.
- **Start over**: three-dots menu → **Clear everything** (you can undo it) or **Load sample resume**.

## License

MIT — free to use and modify.
