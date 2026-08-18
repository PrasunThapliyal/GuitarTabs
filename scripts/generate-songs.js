const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const mediaDir = path.join(rootDir, 'media');

function slugToTitle(value) {
  return value
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function discoverSongs() {
  if (!fs.existsSync(mediaDir)) {
    return [];
  }

  const entries = fs.readdirSync(mediaDir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => ({
      id: entry.name,
      title: slugToTitle(entry.name),
    }))
    .sort((a, b) => a.title.localeCompare(b.title));
}

const outputPath = path.join(rootDir, 'songs.json');
const data = JSON.stringify({ songs: discoverSongs() }, null, 2) + '\n';
fs.writeFileSync(outputPath, data, 'utf8');
console.log(`Wrote ${outputPath}`);
console.log(data);
