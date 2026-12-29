import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const STORIES_DIR = path.resolve(process.cwd(), 'src', 'content', 'stories');

async function walkHtml(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkHtml(full)));
    } else if (entry.name.endsWith('.html')) {
      files.push(full);
    }
  }
  return files.sort();
}

function resolveDistPath(urlPath: string): string | null {
  const clean = urlPath.split('#')[0]?.split('?')[0] ?? '';
  if (!clean || !clean.startsWith('/')) return null;

  const decoded = decodeURIComponent(clean);
  const direct = path.join(DIST_DIR, decoded.slice(1));
  if (existsSync(direct) && !decoded.endsWith('/')) {
    return direct;
  }
  const indexHtml = path.join(DIST_DIR, decoded.slice(1), 'index.html');
  if (existsSync(indexHtml)) {
    return indexHtml;
  }
  if (existsSync(direct)) {
    return direct;
  }
  return null;
}

function extractAttr(tag: string, name: string): string | null {
  const regex = new RegExp(`\\b${name}="([^"]*)"`, 'i');
  return tag.match(regex)?.[1] ?? null;
}

async function checkDuplicateSlugs(errors: string[]): Promise<void> {
  const files = (await readdir(STORIES_DIR)).filter((f) => f.endsWith('.md')).sort();
  const seen = new Map<string, string>();
  for (const file of files) {
    const raw = await readFile(path.join(STORIES_DIR, file), 'utf8');
    const slug = raw.match(/^slug:\s*["']?([^"'\r\n]+)["']?/m)?.[1]?.trim();
    if (!slug) {
      errors.push(`Story "${file}" is missing a frontmatter slug.`);
      continue;
    }
    const prev = seen.get(slug);
    if (prev) {
      errors.push(`Duplicate story slug "${slug}" in "${prev}" and "${file}".`);
    }
    seen.set(slug, file);
  }
}

async function main(): Promise<void> {
  if (!existsSync(DIST_DIR)) {
    console.error('dist/ directory not found. Run build first.');
    process.exit(1);
  }

  const errors: string[] = [];
  await checkDuplicateSlugs(errors);

  const htmlFiles = await walkHtml(DIST_DIR);
  const seenTitles = new Map<string, string>();

  let checkedLinks = 0;
  let checkedImages = 0;
  let checkedSources = 0;

  for (const file of htmlFiles) {
    const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/');
    const html = await readFile(file, 'utf8');
    const is404 = rel === '404.html';

    // Title & meta checks
    const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? '';
    if (!title) {
      errors.push(`[${rel}] Missing <title>.`);
    } else if (!is404) {
      const prev = seenTitles.get(title);
      if (prev) {
        errors.push(`[${rel}] Duplicate <title> "${title}" (also on ${prev}).`);
      }
      seenTitles.set(title, rel);
    }

    const description = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1]?.trim() ?? '';
    if (!description) {
      errors.push(`[${rel}] Missing or empty meta description.`);
    }

    if (!/<link\s+rel="canonical"\s+href="https?:\/\/[^"]+"/i.test(html)) {
      errors.push(`[${rel}] Missing canonical link.`);
    }

    // Exactly one h1 per page
    const h1Count = (html.match(/<h1\b/gi) ?? []).length;
    if (h1Count !== 1) {
      errors.push(`[${rel}] Expected exactly 1 <h1>, found ${h1Count}.`);
    }

    // JSON-LD must not contain streetAddress for privacy
    const ldBlocks = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi) ?? [];
    for (const block of ldBlocks) {
      if (/streetAddress/i.test(block)) {
        errors.push(`[${rel}] JSON-LD must NOT include streetAddress (privacy rule).`);
      }
    }

    // Check OG image resolves in dist/
    const ogImageMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i)?.[1];
    if (!ogImageMatch) {
      errors.push(`[${rel}] Missing og:image meta tag.`);
    } else {
      try {
        const ogPath = new URL(ogImageMatch).pathname;
        if (!resolveDistPath(ogPath)) {
          errors.push(`[${rel}] Broken og:image asset: ${ogPath}`);
        }
      } catch {
        errors.push(`[${rel}] Invalid og:image URL: ${ogImageMatch}`);
      }
    }

    // Check zero leaked TODO_ markers in rendered HTML
    if (/TODO_/i.test(html)) {
      errors.push(`[${rel}] Found unresolved TODO_ marker in rendered HTML.`);
    }

    // Check links (internal routes, WhatsApp format, tel format)
    const anchorTags = html.match(/<a\b[^>]*>/gi) ?? [];
    for (const tag of anchorTags) {
      const href = extractAttr(tag, 'href');
      if (!href) continue;

      if (href.startsWith('https://wa.me/')) {
        if (!/^https:\/\/wa\.me\/1\d{10}(\?text=.*)?$/.test(href)) {
          errors.push(`[${rel}] Invalid WhatsApp link format: ${href}`);
        }
        continue;
      }

      if (href.startsWith('tel:')) {
        if (!/^tel:\+1\d{10}$/.test(href)) {
          errors.push(`[${rel}] Invalid tel: link format: ${href}`);
        }
        continue;
      }

      if (href.startsWith('mailto:') || href.startsWith('http://') || href.startsWith('https://')) {
        continue;
      }

      if (href.startsWith('#')) {
        const targetId = href.slice(1);
        if (targetId && !html.includes(`id="${targetId}"`)) {
          errors.push(`[${rel}] Broken same-page anchor: ${href}`);
        }
        checkedLinks += 1;
        continue;
      }

      if (href.startsWith('/')) {
        checkedLinks += 1;
        if (!resolveDistPath(href)) {
          errors.push(`[${rel}] Broken internal link: ${href}`);
        }
      }
    }

    // Check favicon and local stylesheet/script assets
    const linkTags = html.match(/<link\b[^>]*>/gi) ?? [];
    for (const tag of linkTags) {
      const relAttr = extractAttr(tag, 'rel') ?? '';
      if (relAttr === 'canonical') continue;
      const href = extractAttr(tag, 'href');
      if (href && href.startsWith('/')) {
        if (!resolveDistPath(href)) {
          errors.push(`[${rel}] Broken <link> asset: ${href}`);
        }
      }
    }

    // Check all <img> tags: src exists, non-empty alt, explicit width & height
    const imgTags = html.match(/<img\b[^>]*>/gi) ?? [];
    for (const tag of imgTags) {
      checkedImages += 1;
      const src = extractAttr(tag, 'src');
      const alt = extractAttr(tag, 'alt');
      const width = extractAttr(tag, 'width');
      const height = extractAttr(tag, 'height');

      if (!src) {
        errors.push(`[${rel}] <img> missing src.`);
      } else if (src.startsWith('/') && !resolveDistPath(src)) {
        errors.push(`[${rel}] Broken <img> src: ${src}`);
      }

      if (alt === null || alt.trim().length === 0) {
        errors.push(`[${rel}] <img> missing or empty alt attribute (${src ?? 'unknown'}).`);
      }
      if (!width || !height) {
        errors.push(`[${rel}] <img> missing explicit width/height (${src ?? 'unknown'}).`);
      }
    }

    // Check all <source srcset="..."> URLs exist
    const sourceTags = html.match(/<source\b[^>]*>/gi) ?? [];
    for (const tag of sourceTags) {
      const srcset = extractAttr(tag, 'srcset');
      if (!srcset) continue;
      const candidates = srcset
        .split(',')
        .map((part) => part.trim().split(/\s+/)[0] ?? '')
        .filter(Boolean);
      for (const candidate of candidates) {
        if (candidate.startsWith('/')) {
          checkedSources += 1;
          if (!resolveDistPath(candidate)) {
            errors.push(`[${rel}] Broken <source> srcset asset: ${candidate}`);
          }
        }
      }
    }
  }

  // Check robots.txt and sitemap exist
  if (!existsSync(path.join(DIST_DIR, 'robots.txt'))) {
    errors.push('Missing dist/robots.txt.');
  }
  if (!existsSync(path.join(DIST_DIR, 'sitemap-index.xml'))) {
    errors.push('Missing dist/sitemap-index.xml.');
  }

  console.log(
    `Checked ${htmlFiles.length} HTML page(s): ${checkedLinks} internal links, ${checkedImages} <img> tags, ${checkedSources} srcset candidates.`,
  );

  if (errors.length > 0) {
    console.error(`\nSite check FAILED with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log('Site check PASSED: all links, images, alts, dimensions, slugs, OG tags, and contact URL formats verified.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
