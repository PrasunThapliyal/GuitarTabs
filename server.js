const http = require('http');
const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
const mediaDir = path.join(rootDir, 'media');
const port = process.env.PORT || 8080;

function slugToTitle(value) {
  return value
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function discoverSongs() {
  if (!fs.existsSync(mediaDir)) return [];
  const entries = fs.readdirSync(mediaDir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => ({
      id: entry.name,
      title: slugToTitle(entry.name),
    }))
    .sort((a, b) => a.title.localeCompare(b.title));
}

function generateSongsJson() {
  return JSON.stringify({ songs: discoverSongs() }, null, 2) + '\n';
}

function writeSongsJson() {
  fs.writeFileSync(path.join(rootDir, 'songs.json'), generateSongsJson(), 'utf8');
}

function serveStaticFile(filePath, res) {
  const resolvedPath = path.resolve(rootDir, filePath.replace(/^\//, ''));
  if (!resolvedPath.startsWith(rootDir)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(resolvedPath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const ext = path.extname(resolvedPath).toLowerCase();
    const contentTypes = {
      '.html': 'text/html; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.json': 'application/json; charset=utf-8',
      '.svg': 'image/svg+xml',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.webp': 'image/webp',
    };

    res.writeHead(200, { 'Content-Type': contentTypes[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  if (pathname === '/songs.json') {
    writeSongsJson();
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(generateSongsJson());
    return;
  }

  const safePath = pathname === '/' ? '/index.html' : pathname;
  serveStaticFile(safePath, res);
});

writeSongsJson();
server.listen(port, () => {
  console.log(`Guitar tabs server is running at http://localhost:${port}`);
  console.log('Auto-discovered songs are generated from the /media folder.');
});
