# House of Endless Stories

Editorial event and portrait photography portfolio serving **San Antonio**, **Austin**, and **Central Texas**.

*(Full plain-language setup, deploy, domain, and backup guide will be completed in Phase 6.)*

## Swapping a story's landing / cover image

Every published event lives in its own Markdown file under `src/content/stories/<slug>.md`. To swap the image shown on the homepage, stories index, next-story card, and social share preview, edit the `cover:` block near the top of that file:

```yaml
cover:
  src: ../../assets/stories/harini-pradeep-gender-reveal/h-p-240.jpg
  alt: Harini and Pradeep releasing a burst of blue smoke beside the moon-and-star backdrop during the gender reveal
  focalPoint:
    x: 52
    y: 42
```

- Point `src:` to any prepared image under `src/assets/stories/<slug>/` (always lowercase, hyphenated filenames).
- Update `alt:` to accurately describe the new photo.
- Adjust `focalPoint` (`0`–`100` percentage from left/top) if a cropped preview (`1200×630` share card or hero frame) needs to shift focus.
- Run `npm run og` after swapping a cover so `public/og/<slug>.jpg` regenerates to match.

To swap a **hero slideshow** frame, edit the corresponding file in `src/content/hero/` (one file per event). Hero slides are decoupled from full story albums — `storySlug:` is optional. When present, the slide shows **View this story** linking to `/stories/<slug>/`; when omitted (for a standalone photograph), no story link is rendered.
