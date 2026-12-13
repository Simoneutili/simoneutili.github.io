# Simone Utili • Robotics & Embodied AI

A static portfolio built with Node.js 22+ and vanilla JavaScript. Images, video, web fonts and PDFs are served locally. The interface uses the native San Francisco system font on Apple devices and Inter Variable 4.1 on other platforms. The web build ships only Inter Variable and its license.

## Development

- `npm ci` installs the test dependencies.
- `npm run dev` builds the site and watches `src/` and `public/` at http://localhost:4173.
- `npm run check` builds and tests the generated pages, links, media and interactions.
- `npm run build` generates the static site in `dist/`. GitHub Pages serves the root of `gh-pages`. The current deployment rules block direct deployment from `main`.

## Production

Keep the source on `main`. To publish a reviewed revision, run `npm run check` and commit the contents of `dist/`, including `.nojekyll`, on a release branch based on `gh-pages`. Merge that release into `gh-pages` and verify the Pages deployment and the public site at https://simoneutili.github.io/.

## Editing the portfolio

Edit `src/content.mjs` to update the profile, projects, publications and experience. Each project uses its name and focus in the grid, its full title and summary in the list, and a dedicated page for the case study. Gallery items can supply a shortLabel for compact controls. The research and hackathon sections follow the order within each category. The first section uses the portrait list, biography and thesis availability from the profile. Publication covers are thumbnails of the first page of each PDF. Keep the original media in `public/assets/media/` and documents in `public/documents/`.

The templates are in `src/render.mjs`, styling in `src/styles.css` and interface behavior in `src/main.js`.

Scroll down and back up through Projects, Publications and Hackathons to check how each card scales into view. Hover or tab to a project preview to check the green outline and summary. Escape dismisses the label. The grid uses the focus line, and the tooltip, list and details panel share the same summary. Use the labelled buttons or arrow keys to switch previews. Switch between grid and list to check that the selected media stays in place. The plus button opens details and media. Expand the skills and coursework under Experience and Education.

The three opening portraits fan out as the page loads and fold together on scroll. Select a side photo, swipe or use the arrow keys to change the featured image. Select the central photo to open the full image and check that closing the viewer keeps the last image selected. Reduced motion disables the transitions.
