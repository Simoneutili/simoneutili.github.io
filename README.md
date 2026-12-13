# Simone Utili • Robotics & Embodied AI

A static portfolio built with Node.js 22+ and vanilla JavaScript. Images, video, fonts and PDFs are served locally.

## Development

- `npm ci` installs the test dependencies.
- `npm run dev` builds the site and watches `src/` and `public/` at http://localhost:4173.
- `npm run check` builds and tests the generated pages, links, media and interactions.
- `npm run build` generates the static site in `dist/`. Pushing to `main` triggers GitHub Pages.

## Editing the portfolio

Edit `src/content.mjs` to update the profile, projects, publications and experience. Each project has a short name and focus for the home page and a full case study. The research and hackathon sections follow the order within each category. The three photos in the introduction and About section share the same portrait list. Keep the original media in `public/assets/media/` and documents in `public/documents/`.

The templates are in `src/render.mjs`, styling in `src/styles.css` and interface behavior in `src/main.js`. The home page loads `src/arm.js` separately. It samples a procedural robot into a point cloud and draws the articulated model on a canvas.

Scroll from the top in Chrome to test the arm turning into the Projects heading, stacking cards, the illustration beside Publications and the horizontal Hackathons gallery. Scroll back to check the reverse transitions. The navigation links skip to individual sections, and both project collections offer a list view.

Drag the arm horizontally or use the arrow keys to rotate it. Home resets the view. With reduced motion enabled the arm starts paused, the galleries use a grid, and the page skips pinned transitions.
