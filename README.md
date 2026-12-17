# iTVT - home

Static landing page of iTVT (https://itvt.xyz). No framework; one stylesheet, one script, an SVG icon sprite.

## Structure

| Path | Purpose |
|---|---|
| `index.html`, `404.html` | Pages (shared nav, styles and script) |
| `src/app.css`, `src/app.js` | Readable sources - edit these |
| `min/app.min.css`, `min/app.min.js` | Generated, loaded by the pages - commit after each build |
| `scripts/build.mjs` | Minifier (Node, no dependencies) |
| `assets/icons.svg` | Icon sprite, used as `<svg class="ico"><use href="assets/icons.svg#name"></use></svg>` |
| `assets/logo-itvt.svg` | White vector logo used in the navbar |

## Build

```
node scripts/build.mjs
```

## Local preview

```
python3 -m http.server 8000
```

## Conventions

- Animate only `transform` and `opacity`; infinite animations are paused outside the viewport (`.in-view`).
- Colours come from the `:root` variables and `.tone-*` classes in `src/app.css`.
- Icons are SVG, no emoji.
