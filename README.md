# Tedooo group purchase · case study site

Static site. `docs/` is the site. It is published by GitHub Pages from the `gh-pages` branch: after changes on main run `git subtree split --prefix docs -b gh-pages-new && git push -f origin gh-pages-new:gh-pages`.

- `src/` — the 15 hi-fi screens exported from the design canvas (source of truth).
- `tools/build_screens.py` — converts `src/*.html` into standalone prototype screens in `docs/screens/`. Re-run after changing a screen.
- `docs/assets/proto.js` — prototype controller (scenarios, captions, iPhone frame).
