# House of Endless Stories

Editorial event and portrait photography portfolio serving **San Antonio**, **Austin**, and **Central Texas**.

Built with **Astro 7** (static output, strict TypeScript), self-hosted **Newsreader** and **Instrument Sans** fonts, **PhotoSwipe 5**, and **Cloudflare Workers static assets** (no backend, no database, no SSR adapter).

---

## 1. Local commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the local dev server with live reload. |
| `npm run images -- --source "<path>"` | Reads original photos (read-only), decodes every pixel, strips EXIF/GPS, converts to sRGB, normalizes filenames, and writes max-2400px JPEG web masters into `src/assets/`. Idempotent. |
| `npm run og` | Regenerates `1200×630` social share preview JPEGs in `public/og/` from each published story's `cover:` (plus `default.jpg`). |
| `npm run check` | Runs `astro check`, builds `dist/` in preview mode, and validates every internal link, image, `srcset`, `alt`, dimension, slug, OG tag, and contact URL format. |
| `npm run test:e2e` | Runs Playwright tests at `320 / 360 / 390 / 430 / 1440px` (overflow, hero, filters, no-JS visibility, justified ratios, PhotoSwipe lightbox, WhatsApp URL format, transfer budgets). |
| `npm run build` | **Production build.** Fails intentionally if any placeholder remains in `src/config/site.ts`. |
| `npm run preview` | Serves the built `dist/` folder locally at `http://127.0.0.1:4321/`. |

---

## 2. How to add a new shoot

1. Put the shoot folder inside your **outside-the-repo originals folder** (never commit raw originals into Git).
2. Run the image pipeline:
   ```powershell
   npm run images -- --source "D:\path\to\your\originals"
   ```
   - Originals are **never modified**.
   - Zero-byte, tiny, or corrupt files are skipped and reported.
   - Duplicate/excluded folders (like `uncompressed/`) are ignored automatically.
   - Clean lowercase hyphenated web masters are written under `src/assets/stories/<slug>/`.
   - *(Optional: add custom folder-to-slug mappings to `FOLDER_MAP` in `scripts/prepare-images.ts`.)*
3. Create a Markdown file in `src/content/stories/<slug>.md`:
   - Required frontmatter: `title`, `slug`, `category`, `city` (metro area only — never a home address or children's full names), `hook`, `cover` (`src`, `alt`, `focalPoint`), `photos` (`src`, `alt`, optional 2–3 word `caption`, optional `presentation: 'editorial' | 'letterbox' | 'feature'`), `featured`, `order`, and `published`.
   - Leave `published: false` while drafting. Only `published: true` stories render on the site, appear in the sitemap, or generate category filter buttons.
4. Run `npm run og` to create `public/og/<slug>.jpg`.
5. Run `npm run check` to confirm zero missing images, missing `alt` text, unknown categories, or duplicate slugs.

---

## 3. How to swap a story's landing / cover image

Open `src/content/stories/<slug>.md` and update the `cover:` block:

```yaml
cover:
  src: ../../assets/stories/harini-pradeep-gender-reveal/h-p-240.jpg
  alt: Harini and Pradeep releasing a burst of blue smoke beside the moon-and-star backdrop during the gender reveal
  focalPoint:
    x: 52
    y: 42
```

- Point `src:` to any prepared JPEG under `src/assets/stories/<slug>/`.
- Update `alt:` to accurately describe the new image.
- Adjust `focalPoint` (`0`–`100` from left/top) if a cropped preview (`1200×630` share card) should shift framing.
- Run `npm run og` and `npm run check` to regenerate the share preview and verify paths.

---

## 4. How to add or swap a hero slideshow image

Top slideshow images live in their own decoupled folder so they **do not** require a full story album:

- Images: `src/assets/hero/` — drop prepared web images here directly (lowercase kebab-case names), **or** run `npm run images -- --hero "D:\path\to\hero-photos"` (any `Slide Show/` or `hero/` subfolder in your originals folder also maps here automatically).
- Slide entries: `src/content/hero/*.md` (sorted ascending by `order`).

```yaml
---
headline: Every second of her growing up.
subtext: The quiet laugh in his arms today is the memory she'll carry for life. Keep the frames that feel like home.
image: ../../assets/hero/slide-04.jpg
alt: Black-and-white candid portrait of a father holding his smiling toddler daughter near a bright window
focalPoint:
  x: 42
  y: 40
layout: full
# Optional: omit storySlug for a standalone photo with no album link
storySlug: birthday-story-two
order: 1
published: true
---
```

- **Linked slide:** Include `storySlug: <slug>` to show a quiet **View this story** link to `/stories/<slug>/`.
- **Standalone slide:** Omit `storySlug` to render the photograph and headline cleanly with **no story link** and no fake route.
- **Layouts:** `full` (landscape), `diptych` (two vertical portraits side by side using `companionImage` + `companionAlt`), or `portrait` (single vertical frame centered without cropping).
- Only Slide 1 loads eagerly with `fetchpriority="high"`; all other slides lazy-load.

---

## 5. Preview locally

```powershell
npm run check
npm run preview
```

Then open **http://127.0.0.1:4321/**.

---

## 6. Deploy to Cloudflare Workers (static assets — NOT Pages)

This project deploys as **Cloudflare Workers static assets** using `wrangler.jsonc` (no `main` Worker script, `assets.directory: "./dist"`, `assets.not_found_handling: "404-page"`).

1. Replace the remaining placeholders in `src/config/site.ts` (`SITE_URL`, `instagramHandle`, `instagramUrl`) and clear the matching items in `CONTENT_TODO.md`.
2. Run the production build (this verifies zero placeholders remain):
   ```powershell
   npm run build
   ```
3. Run the validator one last time:
   ```powershell
   npm run check
   ```
4. Deploy with Wrangler (log in once via `npx wrangler login`):
   ```powershell
   npx wrangler deploy
   ```
5. `public/_headers` is copied automatically to `dist/_headers`, giving `/_astro/*` long immutable caching (`max-age=31536000, immutable`) plus security headers (`HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `CSP`).

---

## 7. Add or change a custom domain (one-line code change)

1. In the Cloudflare dashboard, open **Workers & Pages → `houseofendlessstories` → Settings → Domains & Routes → Add Custom Domain** and enter your domain (e.g. `houseofendlessstories.com`).
2. Change **one line** in `src/config/site.ts`:
   ```ts
   export const SITE_URL = 'https://houseofendlessstories.com';
   ```
   Canonical URLs, Open Graph tags, JSON-LD, `robots.txt`, and `sitemap-index.xml` all read from this single setting.
3. Run `npm run build` and `npx wrangler deploy`.

---

## 8. Restore from original backups

- Keep your raw originals in at least two separate backup locations outside Git (for example, external drive + cloud storage).
- Because `src/assets/` stores clean 2400px web masters (never modifying originals), restoring the entire image library from backup is a single command:
  ```powershell
  npm run images -- --source "D:\backup\originals" --force
  npm run og
  npm run check
  ```
- `--force` re-decodes and regenerates every web master cleanly from the backup folder.

---

## 9. How to manage later

- **Static hosting is not a CMS:** Cloudflare Workers static assets serves pre-built files from `dist/` — there is no database, admin backend, or runtime upload API.
- **Today (Git + files):** Add or remove a shoot by running `npm run images`, adding/editing/deleting its `.md` file in `src/content/stories/` (or `published: false` to hide it), running `npm run og` + `npm run check`, and pushing/deploying.
- **Clean local naming:** Repo folders and filenames under `src/assets/` and `src/content/` are strictly lowercase kebab-case; your external originals folder is never modified.
- **Browser-based editing later:** Because every story and hero slide is a plain frontmatter Markdown file with standard fields, you can drop in **Sveltia CMS** later (`public/admin/config.yml` pointing at `src/content/stories` and `src/content/hero`) with zero changes to Astro templates.
- **Deploy trigger:** Push changes and run `npx wrangler deploy` (or connect Cloudflare Workers Builds to `main`) whenever you update content.
