import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp, { type OutputInfo } from 'sharp';

const SUPPORTED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff', '.avif', '.heic', '.heif']);
const MIN_FILE_BYTES = 1024;
const MIN_DIMENSION_PX = 200;
const MAX_LONG_EDGE_PX = 2400;
const JPEG_QUALITY = 85;

/**
 * Folder name mapping from the read-only originals directory to normalized
 * repo asset subfolders under src/assets/.
 * Any unlisted top-level folder is slugified under src/assets/stories/<slug>.
 */
const FOLDER_MAP = new Map<string, string>([
  ['1.navya & sandeep', 'stories/navya-sandeep'],
  ['2.porshia & tanay\'s proposal', 'stories/porshia-tanay-proposal'],
  ['3.sagarhouse warming', 'stories/house-warming-story'],
  ['4.yashna\'s family celebration', 'stories/birthday-story-two'],
  ['5.shridhi\'s birthday', 'stories/birthday-story-one'],
  ['6.harini & pradeep\'s gender reveal', 'stories/harini-pradeep-gender-reveal'],
  ['7.satyav', 'stories/satyav-birthday'],
  ['satyav', 'stories/satyav-birthday'],
  ['sagarhouse warming', 'stories/house-warming-story'],
  ["yashna's family celebration", 'stories/birthday-story-two'],
  ["porshia & tanay's proposal", 'stories/porshia-tanay-proposal'],
  ['navya & sandeep', 'stories/navya-sandeep'],
  ["shridhi's birthday", 'stories/birthday-story-one'],
  ["harini & pradeep's gender reveal", 'stories/harini-pradeep-gender-reveal'],
  ['landingpage', 'hero'],
  ['slide show', 'hero'],
  ['hero', 'hero'],
  ['selected grid', 'grid'],
  ['selectedgrid', 'grid'],
  ['grid', 'grid'],
]);

const DEFAULT_EXCLUDED_DIRS = new Set(['uncompressed']);

interface ManifestEntry {
  sourceRel: string;
  sourceBytes: number;
  sourceSha256: string;
  outputRel: string;
  outputBytes: number;
  width: number;
  height: number;
  orientation: 'landscape' | 'portrait' | 'square';
}

interface ManifestFile {
  version: 1;
  maxLongEdge: number;
  jpegQuality: number;
  entries: Record<string, ManifestEntry>;
}

interface SkipRecord {
  sourceRel: string;
  bytes: number;
  reason: string;
}

function parseArgs(argv: string[]): {
  sourceDir: string | undefined;
  force: boolean;
  excluded: Set<string>;
  targetHero: boolean;
  targetGrid: boolean;
} {
  let sourceDir = process.env.ORIGINALS_DIR;
  let force = false;
  let targetHero = false;
  let targetGrid = false;
  const excluded = new Set(DEFAULT_EXCLUDED_DIRS);

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--source' && argv[i + 1]) {
      sourceDir = argv[i + 1];
      i += 1;
    } else if (arg === '--hero' && argv[i + 1]) {
      sourceDir = argv[i + 1];
      targetHero = true;
      i += 1;
    } else if (arg === '--grid' && argv[i + 1]) {
      sourceDir = argv[i + 1];
      targetGrid = true;
      i += 1;
    } else if (arg === '--force') {
      force = true;
    } else if (arg === '--exclude' && argv[i + 1]) {
      excluded.add(argv[i + 1]!.trim().toLowerCase());
      i += 1;
    }
  }

  return { sourceDir, force, excluded, targetHero, targetGrid };
}

function slugifySegment(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[()[\]{}]/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function toCleanFilename(originalFilename: string): string {
  const ext = path.extname(originalFilename);
  const base = path.basename(originalFilename, ext);
  const slug = slugifySegment(base).replace(/(^|-)(\d)(?=-|$)/g, '$10$2');
  const safeSlug = slug || 'photo';
  return `${safeSlug}.jpg`;
}

function mapTargetFolder(relDir: string): string {
  const normalized = relDir.replace(/\\/g, '/').trim();
  const topKey = normalized.split('/')[0]?.toLowerCase() ?? '';
  const mappedTop = FOLDER_MAP.get(topKey);
  if (mappedTop) {
    const rest = normalized.split('/').slice(1).map(slugifySegment).filter(Boolean);
    return rest.length > 0 ? path.posix.join(mappedTop, ...rest) : mappedTop;
  }
  const slugParts = normalized.split('/').map(slugifySegment).filter(Boolean);
  return path.posix.join('stories', ...(slugParts.length > 0 ? slugParts : ['misc']));
}

function classifyOrientation(width: number, height: number): 'landscape' | 'portrait' | 'square' {
  if (width > height) return 'landscape';
  if (height > width) return 'portrait';
  return 'square';
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function sha256(buffer: Buffer): string {
  return createHash('sha256').update(buffer).digest('hex');
}

async function collectFiles(
  rootDir: string,
  currentDir: string,
  excludedDirs: Set<string>,
  ignoredDirsCount: { count: number },
): Promise<string[]> {
  const entries = await readdir(currentDir, { withFileTypes: true });
  const results: string[] = [];

  entries.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      if (excludedDirs.has(entry.name.toLowerCase())) {
        ignoredDirsCount.count += 1;
        console.log(`  [ignore-dir] ${path.relative(rootDir, fullPath)} (duplicate/excluded folder)`);
        continue;
      }
      const nested = await collectFiles(rootDir, fullPath, excludedDirs, ignoredDirsCount);
      results.push(...nested);
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

async function loadManifest(manifestPath: string): Promise<ManifestFile> {
  if (!existsSync(manifestPath)) {
    return {
      version: 1,
      maxLongEdge: MAX_LONG_EDGE_PX,
      jpegQuality: JPEG_QUALITY,
      entries: {},
    };
  }
  try {
    const raw = await readFile(manifestPath, 'utf8');
    const parsed = JSON.parse(raw) as ManifestFile;
    if (
      parsed.version === 1 &&
      parsed.maxLongEdge === MAX_LONG_EDGE_PX &&
      parsed.jpegQuality === JPEG_QUALITY &&
      parsed.entries &&
      typeof parsed.entries === 'object'
    ) {
      return parsed;
    }
  } catch {
    // Rebuild manifest cleanly if malformed.
  }
  return {
    version: 1,
    maxLongEdge: MAX_LONG_EDGE_PX,
    jpegQuality: JPEG_QUALITY,
    entries: {},
  };
}

async function main(): Promise<void> {
  const { sourceDir, force, excluded, targetHero, targetGrid } = parseArgs(process.argv.slice(2));
  if (!sourceDir) {
    console.error(
      'Missing originals directory. Pass --source "<path>" or set ORIGINALS_DIR env var.\n' +
        'Example: npm run images -- --source "D:\\path\\to\\originals"',
    );
    process.exit(1);
  }

  const resolvedSource = path.resolve(sourceDir);
  if (!existsSync(resolvedSource)) {
    console.error(`Originals directory not found: ${resolvedSource}`);
    process.exit(1);
  }

  const repoRoot = process.cwd();
  const assetsRoot = path.join(repoRoot, 'src', 'assets');
  const manifestPath = path.join(assetsRoot, '.image-manifest.json');
  await mkdir(assetsRoot, { recursive: true });

  const previousManifest = await loadManifest(manifestPath);
  const nextEntries: Record<string, ManifestEntry> =
    targetHero || targetGrid ? { ...previousManifest.entries } : {};
  const existingBySha = new Map<string, ManifestEntry>();
  for (const existing of Object.values(previousManifest.entries)) {
    if (existing.outputRel.startsWith('stories/') && existsSync(path.join(assetsRoot, ...existing.outputRel.split('/')))) {
      existingBySha.set(existing.sourceSha256, existing);
    }
  }

  console.log(`Scanning read-only originals: ${resolvedSource}`);
  const ignoredDirsCount = { count: 0 };
  const allFiles = await collectFiles(resolvedSource, resolvedSource, excluded, ignoredDirsCount);

  let processedCount = 0;
  let unchangedCount = 0;
  const skipped: SkipRecord[] = [];
  const usedOutputs = new Set<string>();
  const orientationCounts = { landscape: 0, portrait: 0, square: 0 };
  const folderCounts = new Map<string, number>();
  let bytesBefore = 0;
  let bytesAfter = 0;

  for (const fullPath of allFiles) {
    const sourceRel = path.relative(resolvedSource, fullPath).replace(/\\/g, '/');
    const ext = path.extname(fullPath).toLowerCase();
    const fileStat = await stat(fullPath);

    if (!SUPPORTED_EXTENSIONS.has(ext)) {
      skipped.push({ sourceRel, bytes: fileStat.size, reason: `unsupported extension (${ext || 'none'})` });
      continue;
    }

    if (fileStat.size === 0) {
      skipped.push({ sourceRel, bytes: 0, reason: 'zero-byte file' });
      continue;
    }

    if (fileStat.size < MIN_FILE_BYTES) {
      skipped.push({ sourceRel, bytes: fileStat.size, reason: `tiny file (< ${MIN_FILE_BYTES} bytes, likely corrupt)` });
      continue;
    }

    const relDir = path.dirname(sourceRel) === '.' ? '' : path.dirname(sourceRel);
    const targetFolder = targetHero ? 'hero' : targetGrid ? 'grid' : mapTargetFolder(relDir);
    let cleanName = toCleanFilename(path.basename(fullPath));
    let outputRel = path.posix.join(targetFolder, cleanName);

    // Avoid accidental collisions if two source files normalize to the same slug
    if (usedOutputs.has(outputRel)) {
      const base = path.posix.basename(cleanName, '.jpg');
      let suffix = 2;
      while (usedOutputs.has(path.posix.join(targetFolder, `${base}-dup-${suffix}.jpg`))) {
        suffix += 1;
      }
      cleanName = `${base}-dup-${suffix}.jpg`;
      outputRel = path.posix.join(targetFolder, cleanName);
    }
    usedOutputs.add(outputRel);

    const outputAbs = path.join(assetsRoot, ...outputRel.split('/'));
    const inputBuffer = await readFile(fullPath);
    const digest = sha256(inputBuffer);

    // For curated grid imports, reuse matching story masters by SHA-256 to avoid duplicate bloat
    if (targetFolder === 'grid') {
      const match = existingBySha.get(digest);
      if (match) {
        console.log(`  [reuse] ${sourceRel} -> src/assets/${match.outputRel} (${match.width}x${match.height})`);
        unchangedCount += 1;
        bytesBefore += fileStat.size;
        bytesAfter += match.outputBytes;
        orientationCounts[match.orientation] += 1;
        folderCounts.set('reused-stories', (folderCounts.get('reused-stories') ?? 0) + 1);
        continue;
      }
    }

    const prev = previousManifest.entries[outputRel];
    if (
      !force &&
      prev &&
      prev.sourceSha256 === digest &&
      prev.sourceRel === sourceRel &&
      existsSync(outputAbs)
    ) {
      const outStat = await stat(outputAbs);
      if (outStat.size === prev.outputBytes) {
        unchangedCount += 1;
        bytesBefore += prev.sourceBytes;
        bytesAfter += prev.outputBytes;
        orientationCounts[prev.orientation] += 1;
        folderCounts.set(targetFolder, (folderCounts.get(targetFolder) ?? 0) + 1);
        nextEntries[outputRel] = prev;
        continue;
      }
    }

    // Full decode: fails immediately on truncated or corrupt files.
    // Converting to raw pixels also strips ALL EXIF, GPS, IPTC, and XMP metadata.
    let decoded: { data: Buffer; info: OutputInfo };
    try {
      decoded = await sharp(inputBuffer, { failOn: 'error', limitInputPixels: false })
        .rotate()
        .toColourspace('srgb')
        .raw()
        .toBuffer({ resolveWithObject: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      skipped.push({ sourceRel, bytes: fileStat.size, reason: `failed full decode (${message})` });
      continue;
    }

    if (decoded.info.width < MIN_DIMENSION_PX || decoded.info.height < MIN_DIMENSION_PX) {
      skipped.push({
        sourceRel,
        bytes: fileStat.size,
        reason: `tiny dimensions (${decoded.info.width}x${decoded.info.height}, min ${MIN_DIMENSION_PX}px)`,
      });
      continue;
    }

    const encoded = await sharp(decoded.data, {
      raw: {
        width: decoded.info.width,
        height: decoded.info.height,
        channels: decoded.info.channels,
      },
    })
      .resize({
        width: MAX_LONG_EDGE_PX,
        height: MAX_LONG_EDGE_PX,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
      .toBuffer({ resolveWithObject: true });

    await mkdir(path.dirname(outputAbs), { recursive: true });
    await writeFile(outputAbs, encoded.data);

    const orientation = classifyOrientation(encoded.info.width, encoded.info.height);
    const entry: ManifestEntry = {
      sourceRel,
      sourceBytes: fileStat.size,
      sourceSha256: digest,
      outputRel,
      outputBytes: encoded.data.byteLength,
      width: encoded.info.width,
      height: encoded.info.height,
      orientation,
    };

    nextEntries[outputRel] = entry;
    if (targetFolder.startsWith('stories/')) {
      existingBySha.set(digest, entry);
    }
    processedCount += 1;
    bytesBefore += entry.sourceBytes;
    bytesAfter += entry.outputBytes;
    orientationCounts[orientation] += 1;
    folderCounts.set(targetFolder, (folderCounts.get(targetFolder) ?? 0) + 1);
    console.log(
      `  [ok] ${sourceRel} -> src/assets/${outputRel} (${encoded.info.width}x${encoded.info.height}, ${orientation}, ${formatBytes(fileStat.size)} -> ${formatBytes(encoded.data.byteLength)})`,
    );
  }

  const manifest: ManifestFile = {
    version: 1,
    maxLongEdge: MAX_LONG_EDGE_PX,
    jpegQuality: JPEG_QUALITY,
    entries: nextEntries,
  };
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  const savingsPct = bytesBefore > 0 ? (((bytesBefore - bytesAfter) / bytesBefore) * 100).toFixed(1) : '0.0';

  console.log('\n=== Image Pipeline Report ===');
  console.log(`Processed: ${processedCount}`);
  console.log(`Unchanged (idempotent): ${unchangedCount}`);
  console.log(`Skipped: ${skipped.length}`);
  console.log(`Ignored directories: ${ignoredDirsCount.count}`);
  console.log(
    `Orientation (valid masters): ${orientationCounts.landscape} landscape, ${orientationCounts.portrait} portrait, ${orientationCounts.square} square`,
  );
  console.log(`Bytes before: ${formatBytes(bytesBefore)}`);
  console.log(`Bytes after:  ${formatBytes(bytesAfter)} (${savingsPct}% smaller)`);

  console.log('\nBy output folder:');
  for (const [folder, count] of [...folderCounts.entries()].sort()) {
    console.log(`  src/assets/${folder}: ${count} image(s)`);
  }

  if (skipped.length > 0) {
    console.log('\nSkipped files:');
    for (const item of skipped) {
      console.log(`  - ${item.sourceRel} (${formatBytes(item.bytes)}): ${item.reason}`);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
