# Content TODO

Every item below is a temporary placeholder, draft, or missing confirmation. Nothing has been fabricated as final fact. Remove items here as final copy, handles, and photos are confirmed.

## Blocking production build (`npm run build`)
The placeholder gate in `scripts/check-placeholders.ts` intentionally blocks `npm run build` until these values in `src/config/site.ts` are replaced with confirmed production values:

- [ ] **`SITE_URL`** — currently staging placeholder `https://TODO-DOMAIN.houseofendlessstories.workers.dev`. Replace with the live `.workers.dev` URL or final custom `.com` domain.
- [ ] **`SITE.contact.instagramHandle`** — currently `TODO_INSTAGRAM_HANDLE`. Confirm the official Instagram handle.
- [ ] **`SITE.contact.instagramUrl`** — currently `TODO_INSTAGRAM_URL`. Confirm the full `https://instagram.com/...` URL.

## Temporary assets & missing reference frames
- [ ] **Temporary source folder:** All images currently under `src/assets/hero/` and `src/assets/stories/` were processed from the temporary desktop source folder (`Vercel.app Images`). Confirm final gallery selections before launch.
- [ ] **Ignored duplicate folder:** The `uncompressed/` subfolder inside the originals folder was excluded to prevent double-importing duplicates.
- [ ] **Slide Show duplicates:** Top-level `Slide Show/` contains full-resolution copies matching selected images from `Birthday-1`, `Birthday-2`, and `House Warming`. Confirm the final 5–10 hero slides once the full library is curated.
- [ ] **Corrupt file check:** The previously noted 2-byte `Birthday-A (2).jpg` appears intact (multi-MB) in this temporary source folder. Confirm against your primary backup before deleting any old folders.
- [ ] **Reference frames NOT yet in the temporary source folder:**
  - [ ] Monochrome father & daughter portrait (*"Every second of her growing up."*)
  - [ ] Couple walking down the hallway (`H&P-28` — *"Side by side in the in-between."*)
  - [ ] Gender reveal & celebration (`H&P-210 / 215 / 230 / 237` — *"Joy that can't stay inside the lines."*)
  - [ ] Archival / inverted candid frame (*"Seen from a different angle."*)
- [ ] **Categories without photos yet** (booking lists all 6 services; gallery filters stay hidden for empty categories until published stories are added):
  - [ ] Graduation photos (`graduation`)
  - [ ] Baby showers (`baby-shower`)
  - [ ] Gender reveals (`gender-reveal`)
  - [ ] Fashion (`fashion`)

## Draft stories & metadata to confirm
All currently published stories use `published: true` / `featured: true` strictly for the temporary preview set:

- [ ] **Birthday story one (`birthday-story-one`)** — confirm final title, slug, metro city (`Austin, TX` / `San Antonio, TX` / `Central TX`), optional date, hook, and photo captions. Never add home addresses or children's full names.
- [ ] **Birthday story two (`birthday-story-two`)** — confirm final title, slug, metro city, optional date, hook, and photo captions. Never add home addresses or children's full names.
- [ ] **House warming story (`house-warming-story`)** — confirm final title, slug, metro city, optional date, hook, and photo captions. Never add home addresses or children's full names.
  - [ ] **Privacy review:** `housewarming-17.jpg` (and duplicate `hero/slide-10.jpg`) shows house number `248` on the brick next to the garage — crop/retouch or exclude before final launch if you prefer. Review `housewarming-08.jpg` (exterior with white SUV) as well.

## Draft hero headlines & subtexts
These draft headlines were supplied as initial direction and should be paired against final confirmed photos once missing frames arrive:

- [ ] *"Every second of her growing up."* — awaiting monochrome father & daughter portrait.
- [ ] *"High enough to touch the sky."* — paired provisionally with `Birthday-B 5` / `6`.
- [ ] *"Blessings before the walls settle."* — paired with `HouseWarming 6`.
- [ ] *"New keys, same anchor."* — paired with `HouseWarming 19`.
- [ ] *"Side by side in the in-between."* — awaiting `H&P-28`.
- [ ] *"Joy that can't stay inside the lines."* — awaiting `H&P-210 / 215 / 230 / 237`.
- [ ] *"Seen from a different angle."* — awaiting inverted candid frame.

## Temporary testimonials & About copy
All testimonials below are explicit placeholders (no personal name used):

- [ ] **Baby Shower (Austin, TX)** — replace `"Placeholder review — felt calm and unhurried from start to finish..."` (`Client placeholder`).
- [ ] **Graduation Portraits (San Antonio, TX)** — replace `"Placeholder review — easy direction on location, clean lighting..."` (`Client placeholder`).
- [ ] **House Warming / Birthday (Central TX)** — replace `"Placeholder review — captured the warmth of the room..."` (`Client placeholder`).
- [ ] **About page & homepage short About** — replace the temporary draft in `SITE.aboutDraft` (`src/config/site.ts`) with approved final studio copy (3–5 sentences, no personal name).

## Copy edits / old errors checklist
- [x] Use **House of Endless Stories** everywhere (no personal name anywhere in site copy, headings, metadata, About, or testimonials).
- [x] Normalize phrasing: *"Birthdays and graduation photos"*, *"What we photograph"*, *"Yashna's family"* (when/if that story is confirmed — not used until confirmed).
- [ ] Review all final story alt texts and selective optional 2–3 word captions (only placed on curated frames, never forced under every photo) for accuracy and privacy before launch.
