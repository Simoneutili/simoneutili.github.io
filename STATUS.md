# Portfolio

The approved redesign is live at https://simoneutili.github.io/. GitHub Pages deployed the build from source `2e9f48b` through `gh-pages` at `2a5c5b8`. All 10 tests passed. All 23 sampled public files matched the build, including the homepage, project pages and CV. Live browser checks covered desktop and mobile navigation, the photo gallery, project previews, video and details.

The local preview at http://localhost:4173 serves a cached copy of the release. Stop both listeners with `systemctl --user stop simone-portfolio-4173 simone-portfolio-4173-ipv6` before using that port for development.

The source branch is `codex/portfolio-kinetic-20261213`. Retire its worktree at `/mnt/data/worktrees/simoneutili.github.io/kinetic` after merging into `main`. No release decisions are pending.
