const path = require('path');
const fs = require('fs');

const ROOT_DIR = path.resolve(__dirname, '../../');
const UPLOADS_DIR = path.join(ROOT_DIR, 'uploads');
const DOWNLOADS_DIR = path.join(ROOT_DIR, 'downloads');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function ensureBaseDirs() {
  ensureDir(UPLOADS_DIR);
  ensureDir(DOWNLOADS_DIR);
}

function timestampedBaseName(originalName) {
  const ext = path.extname(originalName);
  const base = path.basename(originalName, ext);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  return `${base}-${stamp}`;
}

module.exports = {
  ROOT_DIR,
  UPLOADS_DIR,
  DOWNLOADS_DIR,
  ensureBaseDirs,
  timestampedBaseName,
};


