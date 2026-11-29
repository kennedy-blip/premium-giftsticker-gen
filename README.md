# StickerForge — Python + Jinja2

A static site generated at build time with Python 3.11 and Jinja2. The build writes the complete site to `dist/`, preserving compatibility with a Render Static Site.

## Build

```bash
python3 -m pip install -r requirements.txt
python3 build.py
```

The existing Render build command can remain `npm install; npm run build`; the npm script installs the pinned Jinja2 dependency and runs the generator. Publish directory remains `dist`.

Features: Jinja2-rendered sticker and gift catalogues, client-side search and category filtering, favorites, responsive design, browser-based Puter AI image generation, and image save/copy/share controls. Gift prices are sample estimates; trend tiles are editorial inspiration, not live statistics. AI availability and account requirements are set by the provider.
