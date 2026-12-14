# Tedooo group purchase · case study site

Static site. `public/` is what gets deployed (Vercel, output directory `public`).

- `src/` — the 15 hi-fi screens exported from the design canvas (source of truth).
- `tools/build_screens.py` — converts `src/*.html` into standalone prototype screens in `public/screens/`. Re-run after changing a screen.
- `public/assets/proto.js` — prototype controller (scenarios, captions, iPhone frame).
