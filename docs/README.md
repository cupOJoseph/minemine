# MineMine Docs site

The public Docusaurus pages live in `docs/content/`. Existing Markdown files directly in `docs/` are engineering and planning notes; the site intentionally does not publish them verbatim.

Run `npm ci --prefix docs` and `npm run build --prefix docs` from the repository root. `npm run start --prefix docs` previews the site locally. The Pages workflow builds `docs/build/` and stages it under `/minemine/docs/` alongside the landing and playtest.

Keep player-facing pages accurate: distinguish playable solo features, locally verified shared-world prototypes, and planned work. Link upstream Luanti docs for inherited engine behavior rather than copying them. Check the [roadmap](ROADMAP.md) and implementation before updating public status.
