# Content TODO

Items remaining before production launch. Remove entries as confirmed.

## Blocking production build (`npm run build`)
- [ ] **`SITE_URL`** in `src/config/site.ts` — currently staging placeholder `https://TODO-DOMAIN.houseofendlessstories.workers.dev`. Replace with the live `.workers.dev` URL or custom `.com` domain.
- [x] **`SITE.contact.instagramHandle`** — `house.of.endless.stories`.
- [x] **`SITE.contact.instagramUrl`** — `https://www.instagram.com/house.of.endless.stories`.

## Re-imported asset notes (current library: 104 web masters)
All stale repo images from earlier passes were cleared and freshly re-imported from the 7 re-sequenced source folders (`LandingPage` + 6 story folders):

- [ ] **`Porshia & Tanay's Proposal` cover ambiguity:** This folder had **no `Cover.jpg`** file. Selected `pbn00608.jpg` (matching `Landing (1).jpg`) provisionally as `cover:` in `src/content/stories/porshia-tanay-proposal.md` — drop a `Cover.jpg` or change that one line if you prefer another frame (e.g. `pbn00377.jpg`).
- [ ] **House Warming privacy review (`src/assets/stories/house-warming-story/`):**
  - [ ] `shw-14.jpg` (formerly `housewarming-17.jpg`) shows house number **`248`** on the brick next to the garage — crop, retouch, or exclude before launch if preferred.
  - [ ] `shw-06.jpg` (formerly `housewarming-08.jpg`) shows the exterior front of the house with a white SUV.
- [ ] **House Warming title confirmation:** Currently titled *"A new home, blessed together"* (from `SagarHouse Warming/`). Confirm if you want it titled `"Sagar's House Warming"` instead.
- [x] **Gender Reveal reconciled:** Re-imported cleanly to the exact 20 frames in `Harini & Pradeep's Gender Reveal/` (`cover.jpg` + `hp-02`–`hp-23`). Earlier removed frames are gone from the repo.
- [x] **Repo filename hygiene:** All folders and filenames under `src/assets/` and `src/content/` are strict lowercase kebab-case. External originals stay read-only and untouched.

## Hero slideshow (`LandingPage` — 6 slides, `2500ms`)
- [x] Slide 1 (`landing-01.jpg`) — **When forever begins.** → `porshia-tanay-proposal`
- [x] Slide 2 (`landing-02.jpg`) — **Maternity: Our next little chapter.** → `navya-sandeep-maternity`
- [x] Slide 3 (`landing-03.jpg`) — **Her very own superhero** (standalone portrait, no subtext, no story link)
- [x] Slide 4 (`landing-04.jpg`) — **A surprise worth celebrating.** → `harini-pradeep-gender-reveal`
- [x] Slide 5 (`landing-05.jpg`) — **A day all about you.** → `birthday-story-one`
- [x] Slide 6 (`landing-06.jpg`) — **New beginnings, old traditions.** → `house-warming-story`

## Testimonials & About copy
- [x] Updated in `src/config/site.ts` with clean approved copy (zero `"placeholder"` / `"temporary"` / `"draft"` labels, zero personal name).
