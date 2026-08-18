# Guitar Tabs Static Site

This small static site displays guitar tab screenshots organized into song pages and galleries.

Structure:
- `index.html` — landing page listing songs (driven by `songs.json`).
- `song.html` — per-song page that discovers galleries under `media/<SongFolder>/GalleryXX/`.
- `assets/` — CSS and JS for the site.
- `songs.json` — data-driven list of songs. Add entries with `id` matching folder name in `media/`.

How to add a song:
1. Create folder `media/<SongFolder>/Gallery01/`, `Gallery02/`, ...
2. Place screenshots named `Tabs.png`, `Tabs (1).png`, `Tabs (2).png`, … inside each gallery folder.
3. Add an entry to `songs.json` with `id` equal to `<SongFolder>` and `title` the display name.

Serving the site:
- Use any static server. Example using Node:

```bash
npx http-server . -p 8080
# or Python 3
python -m http.server 8080
```

File:// support and fallback:
- For convenience, the site includes an embedded `songs` JSON fallback inside `index.html` so you can open `index.html` directly in Chrome (file://) and still see the sample song list. When running a server, `songs.json` is used as the source of truth.

Placeholders:
- The repository includes example placeholder images under `media/ShapeOfMyHeart/` so you can preview the gallery without uploading real screenshots.

Then open `http://localhost:8080` (or open `index.html` directly in a browser).
