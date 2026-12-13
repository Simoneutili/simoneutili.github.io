# Simone Utili • Robotics & Embodied AI

A static portfolio built with Node.js 22+ and vanilla JavaScript. Images, video, fonts and PDFs are served locally.

## Development

- `npm ci` installs the test dependencies.
- `npm run dev` builds the site and watches `src/` and `public/` at http://localhost:4173.
- `npm run check` builds and tests the generated pages, links, media and interactions.
- `npm run build` generates the static site in `dist/`. Pushing to `main` triggers GitHub Pages.

## Editing the portfolio

Edit `src/content.mjs` to update the profile, projects, publications and experience. Each project has a short name and focus for the home page, a display order and a full case study. Keep the original media in `public/assets/media/` and documents in `public/documents/`.

The templates are in `src/render.mjs`, styling in `src/styles.css` and interface behavior in `src/main.js`. The home page loads `src/arm.js` separately. It samples a procedural robot into a point cloud and draws the articulated model on a canvas.

Check the grid, list, project galleries, theme and mobile navigation in Chrome. Drag the arm horizontally or use the arrow keys to rotate it. Home resets the view. With reduced motion enabled, the arm starts paused and previews wait for explicit input.
