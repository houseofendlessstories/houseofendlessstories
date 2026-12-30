# Content TODO

Items remaining before custom-domain launch. Remove entries as confirmed.

## Deployment & config
- [x] **`SITE_URL`** in `src/config/site.ts` — set to `https://houseofendlessstories.houseofendlessstories.workers.dev` (swap to a custom `.com` domain later when ready).
- [x] **`SITE.contact.instagramHandle`** — `house.of.endless.stories`.
- [x] **`SITE.contact.instagramUrl`** — `https://www.instagram.com/house.of.endless.stories`.

## Re-imported asset notes (current library: 122 web masters)
All stale repo images and manifests from earlier passes were cleared and freshly re-imported from the 8 source folders (`LandingPage`, `Selected Grid`, and `1.` through `7.` story folders):

- [x] **All 7 story covers matched explicitly to each folder's `Cover.jpg`:**
  1. `1.Navya & Sandeep` (`navya-sandeep-maternity`, `order: 1`) — `cover.jpg` (`2400×1600` stone bridge maternity shot) + `ns.jpg`, `ns-01`..`ns-10` (missing `03`).
  2. `2.Porshia & Tanay's Proposal` (`porshia-tanay-proposal`, `order: 2`) — `cover.jpg` (`2400×1600` illuminated red-brick embrace) + `pt.jpg`, `pt-02`..`pt-22` (missing `11`).
  3. `3.SagarHouse Warming` (`house-warming-story`, `order: 3`) — `cover.jpg` (`2400×2400` B&W embrace) + `shw-01`..`shw-16`.
  4. `4.Yashna's family celebration` (`birthday-story-two`, `order: 4`) — `cover.jpg` (`2400×1600` B&W father & toddler laugh) + `birthday.jpg`, `birthday-01`..`birthday-10`.
  5. `5.Shridhi's Birthday` (`birthday-story-one`, `order: 5`) — `cover.jpg` (`2400×1672` cake table) + `birthday-01`, `birthday-02`, `birthday-13`, `birthday-15`..`birthday-26`.
  6. `6.Harini & Pradeep's Gender Reveal` (`harini-pradeep-gender-reveal`, `order: 6`) — `cover.jpg` (`1590×2400` hallway portrait) + `hp.jpg`, `hp-02`, `hp-04`, `hp-06`, `hp-08`..`hp-20`, `hp-22`, `hp-23`.
  7. `7.Satyav` (`satyav-birthday`, `category: birthday`, `order: 7`) — `cover.jpg` (`2400×1600` boy in cream kurta) + `sat-01`..`sat-16`.
- [x] **Curated homepage grid (`Selected Grid` → `src/content/grid/`, 17 frames):**
  - 16 frames reuse existing story masters via SHA-256 deduplication in `scripts/prepare-images.ts` (including `16-grid.md` → `sat-04.jpg` and `17-grid.md` → `satyav-birthday/cover.jpg`), avoiding duplicate image bloat.
  - 1 unique standalone frame (`grid-00.jpg`) lives in `src/assets/grid/`.
  - [ ] `13-grid.md` reuses `src/assets/stories/house-warming-story/shw-14.jpg`, which shows house number **`248`** — updating/excluding `shw-14.jpg` updates both the story and homepage grid.
- [ ] **Story 7 confirmation (`src/content/stories/satyav-birthday.md`):** Confirm whether the title should stay *"Satyav's 5th Birthday"* (matching folder `7.Satyav`) or use the backdrop spelling, and confirm city (currently `Central TX`).
- [ ] **House Warming privacy review (`src/assets/stories/house-warming-story/`):**
  - [ ] `shw-14.jpg` (formerly `housewarming-17.jpg`) shows house number **`248`** on the brick next to the garage — crop, retouch, or exclude if preferred.
  - [ ] `shw-06.jpg` (formerly `housewarming-08.jpg`) shows the exterior front of the house with a white SUV.
- [ ] **House Warming title confirmation:** Currently titled *"A new home, blessed together"* (from `3.SagarHouse Warming/`). Confirm if you want it titled `"Sagar's House Warming"` instead.
- [x] **Gender Reveal diff tracked:** The 7 earlier removed Gender Reveal frames remain excluded; the repo matches the exact 20 current frames in `6.Harini & Pradeep's Gender Reveal/` (`cover.jpg` + `hp.jpg` + `hp-02..hp-23`).
- [x] **Repo filename hygiene:** All folders and filenames under `src/assets/` and `src/content/` are strict lowercase kebab-case. External originals stay read-only and untouched.

## Hero slideshow (`LandingPage` — 6 slides, `3250ms`)
- [x] Slide 1 (`01.jpg`, portrait) — **Our next little chapter.** → `navya-sandeep-maternity`
- [x] Slide 2 (`02.jpg`, portrait) — **When forever begins.** → `porshia-tanay-proposal`
- [x] Slide 3 (`03.jpg`, landscape) — **New beginnings, old traditions.** → `house-warming-story`
- [x] Slide 4 (`04.jpg`, portrait) — **A surprise worth celebrating.** → `harini-pradeep-gender-reveal`
- [x] Slide 5 (`05.jpg`, portrait) — **Her very own superhero** (*In the arms she'll always know.*) → `birthday-story-two`
- [x] Slide 6 (`06.jpg`, landscape) — **A day all about you.** → `birthday-story-one`

## Testimonials & copy
- [x] Testimonials (**A few kind words**) moved off the homepage onto `/about/` only so the homepage stays photo-led.
- [x] Section heading configurable in `src/config/site.ts`: `framesHeading` = `'Frames we love'`, `servicesHeading` = `'What we photograph?'`, `footerQuote` = `'Moments worth coming back to.'`.
- [x] Zero `"placeholder"` / `"temporary"` / `"draft"` labels, zero personal names.
