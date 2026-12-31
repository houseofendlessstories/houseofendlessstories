import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = path.resolve(
  'C:/Users/nithi/.gemini/antigravity/brain/b6ce3563-a464-4b36-83e3-700180bba8e2/scratch/e2e-shots',
);
mkdirSync(SCREENSHOT_DIR, { recursive: true });

const ROUTES = [
  '/',
  '/stories/',
  '/stories/birthday-story-two/',
  '/stories/harini-pradeep-gender-reveal/',
  '/stories/navya-sandeep-maternity/',
  '/stories/porshia-tanay-proposal/',
  '/stories/satyav-birthday/',
  '/book/',
  '/about/',
];

test('no horizontal overflow at 320, 360, 390, 430, and 1440px', async ({ page }, testInfo) => {
  const widths = testInfo.project.name === 'mobile-390' ? [320, 360, 390, 430] : [1440];

  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(
        overflow.scrollWidth,
        `Horizontal overflow on ${route} at ${width}px (${overflow.scrollWidth} > ${overflow.clientWidth})`,
      ).toBeLessThanOrEqual(overflow.clientWidth);
    }
  }
});

test('home page screenshots, transfer budget, hero slideshow, and order', async ({ page }, testInfo) => {
  const requests: Array<{ url: string; type: string; transferSize: number }> = [];
  page.on('response', async (response) => {
    try {
      const req = response.request();
      const url = response.url();
      const headers = response.headers();
      const len = Number(headers['content-length'] ?? 0);
      const bodyLen = len > 0 ? len : (await response.body()).byteLength;
      requests.push({ url, type: req.resourceType(), transferSize: bodyLen });
    } catch {
      // ignore aborted or redirected responses
    }
  });

  await page.goto('/', { waitUntil: 'networkidle' });

  // Verify full-width desktop header pins brand flush left and actions flush right, with "Contact" label
  await expect(page.locator('.site-header .header-link')).toHaveText('Contact');
  await expect(page.locator('body')).not.toContainText('Enquire');
  if (testInfo.project.name === 'desktop-1440') {
    const brandBox = await page.locator('.site-header .brand').boundingBox();
    const actionsBox = await page.locator('.site-header .header-actions').boundingBox();
    expect(brandBox?.x ?? 999).toBeLessThanOrEqual(48);
    expect((actionsBox?.x ?? 0) + (actionsBox?.width ?? 0)).toBeGreaterThanOrEqual(1440 - 48);
  }

  // Verify full-viewport desktop hero fills initial 900px viewport (no #frames section peeking!)
  if (testInfo.project.name === 'desktop-1440') {
    const framesBox = await page.locator('#frames').boundingBox();
    expect(framesBox?.y ?? 0).toBeGreaterThanOrEqual(899);
  }

  // Verify hero has 6 ordered slides and quiet print header (no gold CTA or service tagline in hero)
  const hero = page.locator('[data-hero-section]');
  await expect(hero).toBeVisible();
  await expect(hero.locator('[data-hero-slide]')).toHaveCount(6);
  await expect(hero.locator('.btn-primary')).toHaveCount(0);
  await expect(hero).not.toContainText('San Antonio and Austin');
  await expect(hero.locator('[data-hero-slide][data-slide-index="0"] .hero-headline')).toHaveText('Our next little chapter.');
  await expect(hero.locator('[data-hero-slide][data-slide-index="1"] .hero-headline')).toHaveText('When forever begins.');
  await expect(hero.locator('[data-hero-slide][data-slide-index="2"] .hero-headline')).toHaveText('Her very own superhero');
  await expect(hero.locator('[data-hero-slide][data-slide-index="2"] .hero-subtext')).toHaveText("In the arms she'll always know.");
  await expect(hero.locator('[data-hero-slide][data-slide-index="3"] .hero-headline')).toHaveText('A surprise worth celebrating.');
  await expect(hero.locator('[data-hero-slide][data-slide-index="4"] .hero-headline')).toHaveText('New beginnings, old traditions.');
  await expect(hero.locator('[data-hero-slide][data-slide-index="5"] .hero-headline')).toHaveText('A day all about you.');
  await expect(hero.locator('.hero-link .hero-link-arrow')).toHaveCount(6);

  // Verify full-bleed edge-to-edge hero image on mobile (~70-80% tall viewport presence) and flush-left on desktop
  const mediaBox = await hero.locator('[data-hero-slide][data-slide-index="0"] .hero-media').boundingBox();
  expect(mediaBox?.x ?? 999).toBeLessThanOrEqual(1);
  if (testInfo.project.name === 'mobile-390') {
    expect(Math.round(mediaBox?.width ?? 0)).toBeGreaterThanOrEqual(389);
    expect(Math.round(mediaBox?.height ?? 0)).toBeGreaterThanOrEqual(550);
  }

  // Verify updated section copy & order: Frames we love -> View all stories (6) -> What we photograph? -> Have a date in mind?
  await expect(page.locator('#frames-heading')).toHaveText('Frames we love');
  await expect(page.locator('[data-grid-frame]')).toHaveCount(14);
  await expect(page.locator('#frames')).toContainText('View all stories (7)');
  await expect(page.locator('#what-we-photograph .section-heading')).toHaveText('What we photograph?');
  await expect(page.locator('body')).not.toContainText('Some moments stay with us.');
  await expect(page.locator('body')).not.toContainText('A few kind words');
  await expect(page.locator('body')).not.toContainText('Quiet stories. Beautifully remembered.');
  await expect(page.locator('body')).not.toContainText('Check my date');
  await expect(page.locator('#what-we-photograph .service-name')).toHaveCount(6);
  await expect(page.locator('#what-we-photograph .service-desc')).toHaveCount(0);
  await expect(page.locator('#book .btn-primary')).toHaveText('Contact us');
  await expect(page.locator('[data-mobile-bar]')).toHaveCount(0);
  await expect(page.locator('.footer-quote')).toHaveText('Moments worth coming back to.');
  await expect(page.locator('footer .footer-action-link .link-arrow')).toHaveCount(4);
  await expect(page.locator('footer a[href*="instagram.com/house.of.endless.stories"]')).toBeVisible();

  const order = await page.evaluate(() => {
    const ids = ['frames', 'what-we-photograph', 'book'];
    return ids.map((id) => {
      const el = document.getElementById(id);
      return el ? el.getBoundingClientRect().top : -1;
    });
  });
  for (let i = 1; i < order.length; i += 1) {
    expect(order[i]).toBeGreaterThan(order[i - 1]!);
  }

  // Verify initial transfer budget on 390px mobile
  const totalBytes = requests.reduce((sum, r) => sum + r.transferSize, 0);
  const imageRequests = requests.filter((r) => r.type === 'image');
  const totalKB = Math.round(totalBytes / 1024);
  console.log(
    `[${testInfo.project.name}] Initial transfer: ${totalKB} KB across ${requests.length} requests (${imageRequests.length} image requests)`,
  );
  for (const img of imageRequests) {
    console.log(`  img: ${path.basename(new URL(img.url).pathname)} (${Math.round(img.transferSize / 1024)} KB)`);
  }

  if (testInfo.project.name === 'mobile-390') {
    expect(totalBytes, `Mobile home transfer ${totalKB} KB exceeds 1 MB`).toBeLessThan(1024 * 1024);
    const heroSlide1Img = await page.locator('[data-hero-slide][data-slide-index="0"] img').getAttribute('currentSrc');
    console.log(`  hero slide 1 resolved: ${heroSlide1Img ?? 'n/a'}`);
  }

  // Screenshot hero above-the-fold first
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `home-hero-${testInfo.project.name}.png`),
    fullPage: false,
  });

  // Pause and verify control strip Y stays LOCKED across Slide 1..Slide 6 (zero vertical jump!)
  const pauseBtn = page.locator('[data-hero-toggle]');
  await pauseBtn.click();
  await expect(pauseBtn).toHaveAttribute('aria-pressed', 'true');
  const railY0 = (await page.locator('.hero-controls').boundingBox())?.y ?? -1;

  // Manual next advances counter by 1 (wrapping 06 -> 01)
  const beforeCounter = (await page.locator('[data-hero-current]').textContent())?.trim() ?? '01';
  const expectedNext = String((Number(beforeCounter) % 6) + 1).padStart(2, '0');
  await page.locator('[data-hero-next]').click();
  await page.waitForTimeout(960);
  await expect(page.locator('[data-hero-current]')).toHaveText(expectedNext);
  const railY1 = (await page.locator('.hero-controls').boundingBox())?.y ?? -1;
  expect(Math.abs(railY1 - railY0)).toBeLessThanOrEqual(1);

  // Jump to Slide 5 (landscape house warming crop + longest copy check) and screenshot it
  while (((await page.locator('[data-hero-current]').textContent())?.trim() ?? '') !== '05') {
    await page.locator('[data-hero-next]').click();
    await page.waitForTimeout(960);
  }
  const railY4 = (await page.locator('.hero-controls').boundingBox())?.y ?? -1;
  expect(Math.abs(railY4 - railY0)).toBeLessThanOrEqual(1);
  const slide5Fits = await page.locator('[data-hero-slide][data-slide-index="4"] .hero-copy').evaluate((el) => ({
    scrollHeight: el.scrollHeight,
    clientHeight: el.clientHeight,
  }));
  expect(slide5Fits.scrollHeight, `Slide 5 hero-copy clipped (${slide5Fits.scrollHeight} > ${slide5Fits.clientHeight})`).toBeLessThanOrEqual(slide5Fits.clientHeight + 1);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `home-hero-slide5-${testInfo.project.name}.png`),
    fullPage: false,
  });

  // Jump to Slide 6 (longest headline + subtext) and confirm zero clipping & locked rail
  while (((await page.locator('[data-hero-current]').textContent())?.trim() ?? '') !== '06') {
    await page.locator('[data-hero-next]').click();
    await page.waitForTimeout(960);
  }
  const railY5 = (await page.locator('.hero-controls').boundingBox())?.y ?? -1;
  expect(Math.abs(railY5 - railY0)).toBeLessThanOrEqual(1);
  const slide6Fits = await page.locator('[data-hero-slide][data-slide-index="5"] .hero-copy').evaluate((el) => ({
    scrollHeight: el.scrollHeight,
    clientHeight: el.clientHeight,
  }));
  expect(slide6Fits.scrollHeight, `Slide 6 hero-copy clipped (${slide6Fits.scrollHeight} > ${slide6Fits.clientHeight})`).toBeLessThanOrEqual(slide6Fits.clientHeight + 1);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `home-hero-slide6-${testInfo.project.name}.png`),
    fullPage: false,
  });

  // Scroll thoroughly so all lazy grid images load before full-page screenshot
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 350) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    const imgs = Array.from(document.querySelectorAll('img'));
    await Promise.all(
      imgs.map((img) => {
        img.loading = 'eager';
        if (img.complete) return Promise.resolve();
        return new Promise((res) => {
          img.addEventListener('load', res, { once: true });
          img.addEventListener('error', res, { once: true });
          setTimeout(res, 2500);
        });
      }),
    );
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState('networkidle');
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `home-full-${testInfo.project.name}.png`),
    fullPage: true,
  });

  // Dedicated grid, occasions, and footer screenshots
  await page.locator('#frames').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `home-grid-${testInfo.project.name}.png`),
    fullPage: false,
  });

  await page.locator('#what-we-photograph').scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `occasions-${testInfo.project.name}.png`),
    fullPage: false,
  });

  await page.locator('footer.site-footer').scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `footer-${testInfo.project.name}.png`),
    fullPage: false,
  });

  // Verify 3.25s auto-advance interval on desktop (resume from paused on Slide 6, verify still 06 at 2.6s, advances by 3.9s)
  if (testInfo.project.name === 'desktop-1440') {
    await page.evaluate(() => window.scrollTo(0, 0));
    await pauseBtn.click(); // resume
    await page.mouse.move(10, 10);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.waitForTimeout(2600);
    await expect(page.locator('[data-hero-current]')).toHaveText('06');
    await page.waitForTimeout(1400);
    await expect(page.locator('[data-hero-current]')).toHaveText('01');
  }

  // Confirm menu drawer mirrors footer arrow cues (WhatsApp, phone, Instagram)
  await page.locator('[data-menu-open]').click();
  await expect(page.locator('#site-menu-dialog')).toBeVisible();
  await expect(page.locator('#site-menu-dialog .menu-action-link .link-arrow')).toHaveCount(4);
  await page.waitForTimeout(420);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `menu-${testInfo.project.name}.png`),
    fullPage: false,
  });
  await page.locator('[data-menu-close]').click();

  // Confirm testimonials live on /about/ and capture /about/ screenshot
  await page.goto('/about/', { waitUntil: 'networkidle' });
  await expect(page.locator('#about-words')).toHaveText('A few kind words');
  await expect(page.locator('#about-services')).toHaveText('What we photograph?');
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `about-${testInfo.project.name}.png`),
    fullPage: true,
  });
});

test('stories filters sync with URL, back button works, and all stories show without JS', async ({
  page,
  browser,
}, testInfo) => {
  await page.goto('/stories/', { waitUntil: 'networkidle' });
  await expect(page.locator('[data-story-card]:visible')).toHaveCount(7);

  // Confirm exact refreshed story sequence 1..7 and active category filters
  const storyTitles = await page.locator('[data-story-card] .story-title').allTextContents();
  expect(storyTitles.map((t) => t.trim())).toEqual([
    'Navya & Sandeep',
    "Porshia & Tanay's Proposal",
    'A new home, blessed together',
    "Yashna's family celebration",
    "Shridhi's Birthday",
    "Harini & Pradeep's Gender Reveal",
    "Satyav's Birthday",
  ]);

  const filterLabels = await page.locator('[data-filter-link]').allTextContents();
  expect(filterLabels.map((t) => t.replace(/\s+/g, ' ').trim())).toEqual([
    'All (7)',
    'Birthdays',
    'House warmings',
    'Gender reveals',
    'Maternity',
    'Proposals',
  ]);

  await page.locator('[data-filter-link="gender-reveal"]').click();
  await expect(page).toHaveURL(/\/stories\/\?category=gender-reveal$/);
  await expect(page.locator('[data-story-card]:visible')).toHaveCount(1);

  await page.goBack();
  await expect(page).toHaveURL(/\/stories\/$/);
  await expect(page.locator('[data-story-card]:visible')).toHaveCount(7);

  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `stories-${testInfo.project.name}.png`),
    fullPage: true,
  });

  // Check with JavaScript disabled
  const noJsCtx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const noJsPage = await noJsCtx.newPage();
  await noJsPage.goto('http://127.0.0.1:4321/stories/', { waitUntil: 'load' });
  await expect(noJsPage.locator('[data-story-card]')).toHaveCount(7);
  for (const card of await noJsPage.locator('[data-story-card]').all()) {
    await expect(card).toBeVisible();
  }
  await noJsCtx.close();
});

test('story gallery keeps portrait ratios and PhotoSwipe lightbox opens, navigates, and closes', async ({
  page,
}, testInfo) => {
  // Also capture Yashna's gallery rhythm (warm paper, offset mobile rhythm, letterbox + feature frames)
  await page.goto('/stories/birthday-story-two/', { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 50));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState('networkidle');
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `gallery-rhythm-${testInfo.project.name}.png`),
    fullPage: true,
  });

  // Back to Gender Reveal for portrait ratio + PhotoSwipe checks
  await page.goto('/stories/harini-pradeep-gender-reveal/', { waitUntil: 'networkidle' });
  const firstLink = page.locator('a.gallery-link').first();
  await expect(firstLink).toBeVisible();

  // Check portrait photo displays uncropped (natural ratio ~= rendered ratio)
  const firstImgMetrics = await firstLink.locator('img').evaluate((img: HTMLImageElement) => ({
    natRatio: img.naturalWidth / img.naturalHeight,
    renRatio: img.getBoundingClientRect().width / img.getBoundingClientRect().height,
  }));
  expect(Math.abs(firstImgMetrics.natRatio - firstImgMetrics.renRatio)).toBeLessThan(0.05);

  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `story-top-${testInfo.project.name}.png`),
    fullPage: false,
  });

  // Open PhotoSwipe lightbox and wait for fade transition to finish
  await firstLink.click();
  const pswp = page.locator('.pswp.pswp--open');
  await expect(pswp).toBeVisible({ timeout: 5000 });
  await page.waitForTimeout(400);
  await expect(page.locator('.pswp__button--close')).toBeVisible();
  await expect(page.locator('.pswp__button--arrow--next')).toBeVisible();
  await expect(page.locator('.pswp__button--arrow--prev')).toBeVisible();

  // Check >= 44x44px tap targets on close and arrow buttons
  const closeBox = await page.locator('.pswp__button--close').boundingBox();
  expect(closeBox?.width ?? 0).toBeGreaterThanOrEqual(44);
  expect(closeBox?.height ?? 0).toBeGreaterThanOrEqual(44);

  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `lightbox-${testInfo.project.name}.png`),
    fullPage: false,
  });

  // Advance with ArrowRight and close with Escape
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(250);
  await page.keyboard.press('Escape');
  await expect(pswp).toBeHidden();
});

test('booking form builds exact WhatsApp and email URLs with San Antonio default', async ({
  page,
}, testInfo) => {
  await page.goto('/book/', { waitUntil: 'networkidle' });
  await expect(page.locator('.direct-contact')).toHaveCount(0);
  await expect(page.locator('.site-header .header-link')).toHaveText('Contact');
  await expect(page.locator('.ig-dm-link .link-arrow')).toHaveCount(1);
  await expect(page.locator('#booking-city')).toHaveValue('San Antonio, TX');
  await expect(page.locator('#booking-event-type option[value="other"]')).toHaveText('Other');

  await page.selectOption('#booking-event-type', 'other');
  const otherWaHref = await page.locator('[data-booking-whatsapp]').getAttribute('href');
  expect(decodeURIComponent(otherWaHref!.split('?text=')[1]!)).toContain('Event type: Other');

  await page.selectOption('#booking-event-type', 'graduation');
  await page.fill('#booking-date', '2027-05-15');
  await page.fill('#booking-note', 'Outdoor family portraits near campus.');

  const waHref = await page.locator('[data-booking-whatsapp]').getAttribute('href');
  const mailHref = await page.locator('[data-booking-email]').getAttribute('href');

  expect(waHref).toMatch(/^https:\/\/wa\.me\/19452144051\?text=/);
  const decodedWa = decodeURIComponent(waHref!.split('?text=')[1]!);
  expect(decodedWa).toContain('Graduation portraits');
  expect(decodedWa).toContain('2027-05-15');
  expect(decodedWa).toContain('San Antonio, TX');
  expect(decodedWa).toContain('Outdoor family portraits near campus.');

  expect(mailHref).toMatch(/^mailto:houseofendlessstories@gmail\.com\?subject=/);

  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `book-${testInfo.project.name}.png`),
    fullPage: true,
  });
});
