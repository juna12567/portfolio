# Arjuna Putra Yandi — Portfolio (Revision V2, Work Index)

Static HTML/CSS/JavaScript portfolio. No build step and no framework, so it
stays easy to maintain and works on GitHub Pages under `/portfolio/`
(all asset paths are relative).

Revision V2 (branch `revision/v2-work-index`, design approved 2026-12-26):
light paper/ink layout with one teal accent, two font families
(Archivo + IBM Plex Mono), projects directly after the hero with images at
their natural aspect ratio, and no public technical storyboard or 3D panel.
Not yet deployed; publication needs separate owner approval. When it is
deployed, old repository files (including the previous sculpture script
and Fraunces fonts) are not deleted without owner permission.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000/
```

## Structure

- `index.html` — page content (English)
- `assets/styles.css` — design system and responsive layout
- `assets/main.js` — mobile navigation and project/certificate dialogs
- `assets/img/` — optimized WebP images, shown at natural aspect ratio
- `assets/Arjuna-Putra-Yandi-CV.pdf` — clean CV without a phone number

## Replace the CV

Overwrite `assets/Arjuna-Putra-Yandi-CV.pdf` keeping the same filename;
all Download CV buttons keep working.
