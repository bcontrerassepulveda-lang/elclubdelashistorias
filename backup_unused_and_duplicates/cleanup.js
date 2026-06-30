const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const projectRoot = path.resolve(__dirname); // this script resides in project root
const backupDir = path.join(projectRoot, 'backup_unused_and_duplicates');

// Ensure backup directory exists
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir);
}

// Whitelist of files we never delete
const whitelist = new Set([
  'README.md',
  '.firebaserc',
  'firebase.json',
  'firestore.rules',
  'storage.rules',
  'firebase-config.js',
  'firebase-config.example.js',
]);

// Helper to get all files recursively
function getAllFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...getAllFiles(fullPath));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }
  return files;
}

// Compute SHA256 hash for a file
function hashFile(filePath) {
  const data = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(data).digest('hex');
}

// Step 1: Gather file info
const allFiles = getAllFiles(projectRoot);
const fileInfos = allFiles.map(fp => {
  const rel = path.relative(projectRoot, fp).replace(/\\/g, '/');
  const stats = fs.statSync(fp);
  return { fullPath: fp, relPath: rel, size: stats.size, hash: hashFile(fp) };
});

// Step 2: Detect duplicates (same hash, different paths)
const hashMap = {};
for (const info of fileInfos) {
  if (!hashMap[info.hash]) hashMap[info.hash] = [];
  hashMap[info.hash].push(info);
}
const duplicateGroups = Object.values(hashMap).filter(g => g.length > 1);

// Step 3: Build usage map by scanning HTML/JS/CSS for filenames
const referenceSet = new Set();
const textExts = ['.html', '.js', '.css'];
for (const info of fileInfos) {
  const ext = path.extname(info.fullPath).toLowerCase();
  if (!textExts.includes(ext)) continue;
  const content = fs.readFileSync(info.fullPath, 'utf8');
  // Simple regex to capture src/href/url strings
  const regex = /(?:src|href)\s*=\s*['"]([^'\"]+)['"]/gi;
  let match;
  while ((match = regex.exec(content)) !== null) {
    const referenced = match[1];
    const cleaned = referenced.split('?')[0].split('#')[0];
    referenceSet.add(path.normalize(cleaned));
  }
  // Also capture url(...) in CSS
  const cssUrlRegex = /url\(\s*['"]?([^'\")]+)['"]?\s*\)/gi;
  while ((match = cssUrlRegex.exec(content)) !== null) {
    const referenced = match[1];
    const cleaned = referenced.split('?')[0].split('#')[0];
    referenceSet.add(path.normalize(cleaned));
  }
}

// Helper to resolve a referenced path relative to the file where it appears
function resolveReference(ref, fromFile) {
  if (ref.startsWith('http://') || ref.startsWith('https://') || ref.startsWith('//')) return null;
  // If absolute path (starts with /) treat as relative to project root
  if (path.isAbsolute(ref) || ref.startsWith('/')) {
    return path.join(projectRoot, ref);
  }
  // Otherwise relative to directory of the file
  return path.join(path.dirname(fromFile), ref);
}

// Build set of used relative paths
const usedFiles = new Set();
for (const info of fileInfos) {
  const ext = path.extname(info.fullPath).toLowerCase();
  if (!textExts.includes(ext)) continue;
  const content = fs.readFileSync(info.fullPath, 'utf8');
  const regexAll = /(?:src|href)\s*=\s*['"]([^'\"]+)['"]|url\(\s*['"]?([^'\")]+)['"]?\s*\)/gi;
  let match;
  while ((match = regexAll.exec(content)) !== null) {
    const raw = match[1] || match[2];
    const resolved = resolveReference(raw, info.fullPath);
    if (resolved) {
      const rel = path.relative(projectRoot, resolved).replace(/\\/g, '/');
      usedFiles.add(rel);
    }
  }
}

// Step 4: Determine duplicates to keep and remove
const filesToDelete = new Set();
for (const group of duplicateGroups) {
  // Keep the first file alphabetically as canonical
  const sorted = group.map(g => g.relPath).sort();
  const keep = sorted[0];
  for (const g of group) {
    if (g.relPath !== keep) {
      filesToDelete.add(g.relPath);
    }
  }
}

// Step 5: Determine unused files (excluding whitelist and files already marked for deletion)
for (const info of fileInfos) {
  const rel = info.relPath;
  if (whitelist.has(rel) || filesToDelete.has(rel)) continue;
  // If not referenced anywhere, consider unused
  if (!usedFiles.has(rel)) {
    filesToDelete.add(rel);
  }
}

// Step 6: Move files to backup and delete originals
for (const rel of filesToDelete) {
  const src = path.join(projectRoot, rel);
  const dest = path.join(backupDir, rel);
  // Ensure destination directory exists
  const destDir = path.dirname(dest);
  if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
  try {
    fs.copyFileSync(src, dest);
    fs.unlinkSync(src);
    console.log(`Moved & deleted: ${rel}`);
  } catch (e) {
    console.error(`Failed to remove ${rel}:`, e.message);
  }
}

console.log('Cleanup complete.');
