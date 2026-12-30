import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const OG_QUALITY = 84;

interface FrontmatterData {
  slug?: string;
  coverSrc?: string;
  focalX: number;
  focalY: number;
  published: boolean;
}

function parseStoryFrontmatter(content: string): FrontmatterData {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const fm = match?.[1] ?? '';

  const slug = fm.match(/^slug:\s*["']?([^"'\r\n]+)["']?/m)?.[1]?.trim();
  const published = /^published:\s*true\b/m.test(fm);

  const coverBlock = fm.match(/^cover:\r?\n((?:[ \t]+.*\r?\n?)*)/m)?.[1] ?? '';
  const coverSrc = coverBlock.match(/^[ \t]+src:\s*["']?([^"'\r\n]+)["']?/m)?.[1]?.trim();
  const fx = Number(coverBlock.match(/^[ \t]+x:\s*([0-9.]+)/m)?.[1] ?? 50);
  const fy = Number(coverBlock.match(/^[ \t]+y:\s*([0-9.]+)/m)?.[1] ?? 50);

  return {
    ...(slug ? { slug } : {}),
    ...(coverSrc ? { coverSrc } : {}),
    focalX: Number.isFinite(fx) ? Math.min(100, Math.max(0, fx)) : 50,
    focalY: Number.isFinite(fy) ? Math.min(100, Math.max(0, fy)) : 50,
    published,
  };
}

async function generateOgJpeg(
  inputPath: string,
  outputPath: string,
  focalX: number,
  focalY: number,
): Promise<number> {
  const meta = await sharp(inputPath).metadata();
  const srcW = meta.width ?? OG_WIDTH;
  const srcH = meta.height ?? OG_HEIGHT;
  const targetRatio = OG_WIDTH / OG_HEIGHT;
  const srcRatio = srcW / srcH;

  let extractW = srcW;
  let extractH = srcH;
  if (srcRatio > targetRatio) {
    extractW = Math.round(srcH * targetRatio);
  } else {
    extractH = Math.round(srcW / targetRatio);
  }

  const maxLeft = Math.max(0, srcW - extractW);
  const maxTop = Math.max(0, srcH - extractH);
  const left = Math.round(Math.min(maxLeft, Math.max(0, (srcW * focalX) / 100 - extractW / 2)));
  const top = Math.round(Math.min(maxTop, Math.max(0, (srcH * focalY) / 100 - extractH / 2)));

  const buffer = await sharp(inputPath)
    .rotate()
    .extract({ left, top, width: extractW, height: extractH })
    .resize(OG_WIDTH, OG_HEIGHT)
    .toColourspace('srgb')
    .jpeg({ quality: OG_QUALITY, mozjpeg: true })
    .toBuffer();

  await writeFile(outputPath, buffer);
  return buffer.byteLength;
}

async function main(): Promise<void> {
  const repoRoot = process.cwd();
  const storiesDir = path.join(repoRoot, 'src', 'content', 'stories');
  const outDir = path.join(repoRoot, 'public', 'og');
  await mkdir(outDir, { recursive: true });

  // Default OG share image from Hero Slide 1 (prefer src/assets/hero/01.jpg or first ordered hero markdown)
  const heroDir = path.join(repoRoot, 'src', 'content', 'hero');
  let defaultSrc = path.join(repoRoot, 'src', 'assets', 'hero', '01.jpg');
  let defaultFx = 50;
  let defaultFy = 44;
  if (existsSync(heroDir)) {
    const heroFiles = (await readdir(heroDir)).filter((f) => f.endsWith('.md')).sort();
    const firstHero = heroFiles[0];
    if (firstHero) {
      const heroPath = path.join(heroDir, firstHero);
      const heroContent = await readFile(heroPath, 'utf8');
      const heroFm = heroContent.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
      const imgMatch = heroFm.match(/^image:\s*["']?([^"'\r\n]+)["']?/m)?.[1]?.trim();
      const fx = Number(heroFm.match(/^[ \t]+x:\s*([0-9.]+)/m)?.[1] ?? 50);
      const fy = Number(heroFm.match(/^[ \t]+y:\s*([0-9.]+)/m)?.[1] ?? 44);
      if (imgMatch) {
        defaultSrc = path.resolve(path.dirname(heroPath), imgMatch);
      }
      if (Number.isFinite(fx)) defaultFx = Math.min(100, Math.max(0, fx));
      if (Number.isFinite(fy)) defaultFy = Math.min(100, Math.max(0, fy));
    }
  }
  if (existsSync(defaultSrc)) {
    const outPath = path.join(outDir, 'default.jpg');
    const bytes = await generateOgJpeg(defaultSrc, outPath, defaultFx, defaultFy);
    console.log(`  [ok] public/og/default.jpg (${(bytes / 1024).toFixed(1)} KB)`);
  }

  const files = (await readdir(storiesDir)).filter((f) => f.endsWith('.md')).sort();
  let count = 0;

  for (const file of files) {
    const filePath = path.join(storiesDir, file);
    const content = await readFile(filePath, 'utf8');
    const data = parseStoryFrontmatter(content);
    if (!data.published || !data.slug || !data.coverSrc) continue;

    const inputPath = path.resolve(path.dirname(filePath), data.coverSrc);
    if (!existsSync(inputPath)) {
      throw new Error(`Missing cover image for ${file}: ${inputPath}`);
    }

    const outPath = path.join(outDir, `${data.slug}.jpg`);
    const bytes = await generateOgJpeg(inputPath, outPath, data.focalX, data.focalY);
    console.log(`  [ok] public/og/${data.slug}.jpg (${(bytes / 1024).toFixed(1)} KB)`);
    count += 1;
  }

  console.log(`\nGenerated default OG image + ${count} story OG share image(s) (1200x630).`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
