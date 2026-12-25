# Arjuna Putra Yandi — Portfolio (Systems in Frame)

Static HTML/CSS/JavaScript portfolio. No build step and no framework, so it
stays easy to maintain and works on GitHub Pages under `/portfolio/`
(all asset paths are relative).

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000/
```

## Structure

- `index.html` — page content (English)
- `assets/styles.css` — design system and responsive layout
- `assets/main.js` — mobile navigation and project/certificate dialogs
- `assets/sculpture.js` — APY Gate Sculpture, original procedural WebGL
  (no GLB, no 3D library). Poster fallback shows when WebGL is unavailable;
  reduced-motion keeps it still; drag, touch and arrow keys rotate it.
- `assets/img/` — optimized WebP images
- `assets/Arjuna-Putra-Yandi-CV.pdf` — clean CV without a phone number

## Replace the portrait later

The About section currently uses an intentional APY monogram panel.
To use a real portrait, add the photo to `assets/img/portrait.webp` and
replace the `.monogram-panel` block in `index.html` with an `<img>` using
the same panel sizing (`object-fit: cover`).

## Replace the CV

Overwrite `assets/Arjuna-Putra-Yandi-CV.pdf` keeping the same filename;
all Download CV buttons keep working.

## Deploy later (needs owner approval)

This folder is not published. When approved, copy its contents to the
`juna12567/portfolio` repository (keeping relative paths), review the diff,
then push so GitHub Pages serves it at
`https://juna12567.github.io/portfolio/`. Do not publish a CV or photo
containing private phone numbers, signatures, or QR codes.
