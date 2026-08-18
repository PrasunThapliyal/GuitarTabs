# Automatic song discovery
+
+This site can auto-discover songs from the `media/` folder on a local web server.
+
+## How it works
+
+- `scripts/generate-songs.js` scans `media/` for directories.
+- Each directory becomes one song in `songs.json`.
+- `server.js` serves the site and regenerates `songs.json` when `/songs.json` is requested.
+
+## Folder convention
+
+Use a structure like this:
+
+```text
+media/
+  ShapeOfMyHeart/
+    Gallery01/
+      Tabs.png
+    Gallery02/
+      Tabs.png
+  AnotherSong/
+    Gallery01/
+      Tabs.png
+```
+
+The song folder name becomes the `id`, and the title is generated from the folder name.
+
+## Run it locally
+
+```bash
+node server.js
+```
+
+Then open `http://localhost:8080`.
+
+If you want to regenerate `songs.json` without starting the server, run:
+
+```bash
+node scripts/generate-songs.js
+```
+
+## Notes
+
+- Opening `index.html` directly in Chrome still works because the page includes an embedded fallback.
+- The automatic discovery approach is ideal when you are serving the site locally from a development machine.
