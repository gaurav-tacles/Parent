import { expect, test } from '@playwright/test';

declare global {
  interface Window {
    __parentAnimationFrameCallbacks: number;
    __parentNativeAnimationFrame: typeof requestAnimationFrame;
    __parentWebGLContextExtension?: { restoreContext: () => void };
  }
}

const localOrigin = 'http://127.0.0.1:4322';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.__parentAnimationFrameCallbacks = 0;
    window.__parentNativeAnimationFrame = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => {
      return window.__parentNativeAnimationFrame((timestamp) => {
        window.__parentAnimationFrameCallbacks += 1;
        callback(timestamp);
      });
    };
  });
});

async function waitForAnimationFrames(page: import('@playwright/test').Page, count = 3) {
  await page.evaluate(
    (frameCount) =>
      new Promise<void>((resolve) => {
        let remaining = frameCount;
        const tick = () => {
          remaining -= 1;
          if (remaining === 0) resolve();
          else window.__parentNativeAnimationFrame(tick);
        };
        window.__parentNativeAnimationFrame(tick);
      }),
    count
  );
}

test('homepage renders, navigates, and loads local assets without page errors', async ({ page }) => {
  const pageErrors: string[] = [];
  const failedLocalAssets: string[] = [];

  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('requestfailed', (request) => {
    if (new URL(request.url()).origin === localOrigin) {
      failedLocalAssets.push(`${request.url()} (${request.failure()?.errorText ?? 'failed'})`);
    }
  });
  page.on('response', (response) => {
    if (new URL(response.url()).origin === localOrigin && response.status() >= 400) {
      failedLocalAssets.push(`${response.url()} (HTTP ${response.status()})`);
    }
  });

  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: /Building What Comes Next\./ })).toBeVisible();
  const primaryNavigation = page.getByRole('navigation', { name: 'Primary navigation' });
  await expect(primaryNavigation.getByRole('link', { name: 'Products' })).toBeVisible();

  await page.waitForLoadState('networkidle');
  expect(pageErrors).toEqual([]);
  expect(failedLocalAssets).toEqual([]);

  await expect(page.getByRole('link', { name: 'Explore Current Initiatives' })).toHaveAttribute(
    'href',
    '/products'
  );
  await primaryNavigation.getByRole('link', { name: 'Products' }).click();
  await expect(page).toHaveURL(/\/products\/?$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Current ventures and projects.' })).toBeVisible();

  await page.goto('/');
  await page.getByRole('link', { name: 'About ASCEDENCY' }).click();
  await expect(page).toHaveURL(/\/about\/?$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('products overview links to each initiative', async ({ page }) => {
  await page.goto('/products');
  await expect(page.getByRole('heading', { level: 1, name: 'Current ventures and projects.' })).toBeVisible();

  const products = [
    ['Scarous AI', '/products/scarous'],
    ['DevLead Labs', '/products/devlead-labs'],
    ['DEBPTH', '/products/debpth'],
    ['RegexVault', '/products/regexvault'],
    ['Slycie', '/products/slycie'],
    ['Mycie', '/products/mycie'],
    ['Roamly', '/products/roamly'],
    ['NearNest', '/products/nearnest'],
  ];
  const jumpNavigation = page.getByRole('navigation', { name: 'Jump to product summary' });

  for (const [name, path] of products) {
    await expect(jumpNavigation.getByRole('link', { name })).toHaveAttribute('href', path);
    await expect(page.locator(`#${path.split('/').pop()}`)).toBeVisible();
  }
});

const productPages = [
  ['Scarous AI', '/products/scarous'],
  ['DevLead Labs', '/products/devlead-labs'],
  ['DEBPTH', '/products/debpth'],
  ['RegexVault', '/products/regexvault'],
  ['Slycie', '/products/slycie'],
  ['Mycie', '/products/mycie'],
  ['Roamly', '/products/roamly'],
  ['NearNest', '/products/nearnest'],
] as const;

for (const [name, path] of productPages) {
  test(`${name} detail page renders and returns to the product overview`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Products' }).click();
    await expect(page).toHaveURL(/\/products\/?$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Current ventures and projects.' })).toBeVisible();
  });
}

test('all 8 portfolio initiatives appear accurately across homepage, footer, and product detail pages', async ({ page }) => {
  const newProducts = [
    {
      name: 'Slycie',
      path: '/products/slycie',
      description: 'awaiting founder confirmation between documented slash-command insertion and image-enhancement directions.',
    },
    { name: 'Mycie', path: '/products/mycie', description: 'Browser extension for prompt enhancement.' },
    {
      name: 'Roamly',
      path: '/products/roamly',
      description: 'Web application for planning trips, discovering places, finding accommodation, and organizing travel routes.',
    },
    {
      name: 'NearNest',
      path: '/products/nearnest',
      description: 'Web application for local borrowing and lending of items within nearby communities or zones.',
    },
  ];

  await page.goto('/');
  const venturesSection = page.locator('#ventures');
  const footerPortfolio = page.getByRole('navigation', { name: 'Footer portfolio links' });

  for (const item of newProducts) {
    await expect(venturesSection.getByRole('heading', { level: 3, name: item.name })).toBeVisible();
    await expect(venturesSection).toContainText(item.description);
    await expect(footerPortfolio.getByRole('link', { name: item.name })).toHaveAttribute('href', item.path);
  }

  for (const viewport of [
    { width: 1365, height: 900 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    for (const item of newProducts) {
      await page.goto(item.path);
      await expect(page.getByRole('heading', { level: 1, name: item.name })).toBeVisible();
      await expect(page.locator('main')).toContainText(item.description);
      await expect(page.locator('main')).toContainText('Pre-release — not yet launched');
      const dims = await page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      }));
      expect(dims.scrollWidth).toBeLessThanOrEqual(dims.clientWidth);
    }
  }
});

test('FAQ category filters update state and support keyboard activation', async ({ page }) => {
  await page.goto('/faq');
  await expect(page.getByRole('heading', { level: 1, name: 'Frequently asked questions.' })).toBeVisible();

  const filters = page.getByRole('group', { name: 'Filter questions by topic' });
  const portfolioFilter = filters.getByRole('button', { name: 'Portfolio', exact: true });
  await portfolioFilter.focus();
  await page.keyboard.press('Space');
  await expect(portfolioFilter).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: /What is ASCEDENCY\?/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /What are the current initiatives under ASCEDENCY\?/ })).toBeVisible();

  const allFilter = filters.getByRole('button', { name: 'All', exact: true });
  await allFilter.focus();
  await page.keyboard.press('Enter');
  await expect(allFilter).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: /What is ASCEDENCY\?/ })).toBeVisible();
});

test('FAQ questions expand and collapse accessibly', async ({ page }) => {
  await page.goto('/faq');
  const question = page.getByRole('button', { name: /What is ASCEDENCY\?/ });
  await expect(question).toHaveAttribute('aria-expanded', 'true');

  const panelId = await question.getAttribute('aria-controls');
  expect(panelId).toBeTruthy();
  const answer = page.locator(`#${panelId}`);
  await expect(answer).toBeVisible();

  await question.focus();
  await page.keyboard.press('Space');
  await expect(question).toHaveAttribute('aria-expanded', 'false');
  await expect(answer).toBeHidden();

  await page.keyboard.press('Enter');
  await expect(question).toHaveAttribute('aria-expanded', 'true');
  await expect(answer).toBeVisible();
});

test('Earth globe initializes with WebGL and loads its color texture', async ({ page }) => {
  const colorTextureResponse = page.waitForResponse((response) =>
    /\/textures\/earth\/earth_atmos_\d+\.jpg$/.test(response.url())
  );
  await page.goto('/');
  const response = await colorTextureResponse;
  expect(response.ok()).toBe(true);

  const canvas = page.locator('#earth-webgl-mount canvas');
  await expect(canvas).toBeAttached();
  await expect(page.locator('#earth-fallback')).toHaveCount(0);

  const stage = page.locator('#earth-stage');
  await expect(stage).toHaveAttribute('role', 'img');
  await expect(stage).toHaveAttribute('tabindex', '0');
  await expect(stage).toHaveAttribute('aria-roledescription', 'interactive 3D globe');
  await expect(stage).toHaveAttribute('aria-label', /Interactive 3D photorealistic Earth globe/i);
  await expect(page.locator('#earth-interaction-hint')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText(/Drag or use arrow keys to rotate/i);

  await stage.focus();
  await expect(stage).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(stage).toBeFocused();

  await expect.poll(() => page.evaluate(() => window.__parentAnimationFrameCallbacks)).toBeGreaterThan(0);
  await expect.poll(() =>
    canvas.evaluate((element) => {
      const webglCanvas = element as HTMLCanvasElement;
      const context = webglCanvas.getContext('webgl2') ?? webglCanvas.getContext('webgl');
      return Boolean(context && !context.isContextLost());
    })
  ).toBe(true);
});

test('fatal Earth texture failure displays fallback and stops render frames', async ({ page }) => {
  let releaseTextureRequest!: () => void;
  const textureRequestGate = new Promise<void>((resolve) => {
    releaseTextureRequest = resolve;
  });

  await page.route('**/textures/earth/earth_atmos_*.jpg', async (route) => {
    await textureRequestGate;
    await route.abort();
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const canvas = page.locator('#earth-webgl-mount canvas');
  await expect(canvas).toBeAttached();
  await expect.poll(() => page.evaluate(() => window.__parentAnimationFrameCallbacks)).toBeGreaterThan(0);

  releaseTextureRequest();
  const fallback = page.locator('#earth-fallback');
  await expect(fallback).toBeVisible();
  await expect(fallback.getByRole('img', { name: 'Photorealistic Earth from space' })).toBeVisible();
  await expect.poll(() => fallback.locator('img').evaluate((image) => (image as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  await expect(canvas).toHaveCount(0);

  const stage = page.locator('#earth-stage');
  await expect(stage).not.toHaveAttribute('tabindex', /.*/);
  await expect(stage).not.toHaveAttribute('role', /.*/);
  await expect(stage).not.toHaveAttribute('aria-roledescription', /.*/);
  await expect(stage).not.toHaveAttribute('aria-label', /.*/);
  await expect(stage).toHaveCSS('pointer-events', 'none');

  const frameCountAtFallback = await page.evaluate(() => window.__parentAnimationFrameCallbacks);
  await waitForAnimationFrames(page);
  expect(await page.evaluate(() => window.__parentAnimationFrameCallbacks)).toBe(frameCountAtFallback);
});

test('Earth WebGL context loss shows fallback and restoration resumes rendering', async ({ page }) => {
  const colorTextureResponse = page.waitForResponse((response) =>
    /\/textures\/earth\/earth_atmos_\d+\.jpg$/.test(response.url())
  );
  await page.goto('/');
  expect((await colorTextureResponse).ok()).toBe(true);

  const canvas = page.locator('#earth-webgl-mount canvas');
  await expect(canvas).toBeAttached();
  const canSimulateContextLoss = await canvas.evaluate((element) => {
    const webglCanvas = element as HTMLCanvasElement;
    const context = webglCanvas.getContext('webgl2') ?? webglCanvas.getContext('webgl');
    const extension = context?.getExtension('WEBGL_lose_context');
    if (!extension) return false;
    window.__parentWebGLContextExtension = extension;
    extension.loseContext();
    return true;
  });

  test.skip(!canSimulateContextLoss, 'Chromium did not expose WEBGL_lose_context');
  const fallback = page.locator('#earth-fallback');
  const stage = page.locator('#earth-stage');
  await expect(fallback).toBeVisible();
  await expect(stage).not.toHaveAttribute('tabindex', /.*/);
  await expect(stage).not.toHaveAttribute('aria-roledescription', /.*/);
  const frameCountAtLoss = await page.evaluate(() => window.__parentAnimationFrameCallbacks);

  await page.evaluate(() => window.__parentWebGLContextExtension?.restoreContext());
  await expect(fallback).toHaveCount(0);
  await expect(canvas).toBeAttached();
  await expect(stage).toHaveAttribute('role', 'img');
  await expect(stage).toHaveAttribute('tabindex', '0');
  await expect(stage).toHaveAttribute('aria-roledescription', 'interactive 3D globe');
  await expect(stage).toHaveCSS('pointer-events', 'auto');
  await expect.poll(() => page.evaluate(() => window.__parentAnimationFrameCallbacks)).toBeGreaterThan(frameCountAtLoss);
});

test('desktop and mobile layouts remain navigable without horizontal overflow', async ({ page }) => {
  for (const viewport of [
    { width: 1365, height: 900 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    for (const path of ['/', '/products', '/faq']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const dimensions = await page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      }));
      expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
    }

    if (viewport.width < 1024) {
      const menuToggle = page.getByRole('button', { name: 'Open navigation menu' });
      await expect(menuToggle).toBeVisible();
      await menuToggle.click();
      await expect(page.getByRole('button', { name: 'Close navigation menu' })).toHaveAttribute(
        'aria-expanded',
        'true'
      );
      await expect(
        page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Products' })
      ).toBeVisible();
    } else {
      await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();
    }

    const faqFilters = page.getByRole('group', { name: 'Filter questions by topic' });
    const collaborationFilter = faqFilters.getByRole('button', { name: 'Collaboration', exact: true });
    await expect(collaborationFilter).toBeVisible();
    await collaborationFilter.focus();
    await page.keyboard.press('Enter');
    await expect(collaborationFilter).toHaveAttribute('aria-pressed', 'true');
  }
});

test('unknown routes show the 404 page and recovery navigation works', async ({ page }) => {
  const response = await page.goto('/this-route-does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'This page does not exist.' })).toBeVisible();

  await page.getByRole('navigation', { name: 'Recovery navigation' }).getByRole('link', { name: 'Products' }).click();
  await expect(page).toHaveURL(/\/products\/?$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Current ventures and projects.' })).toBeVisible();
});

test('Join Us composer inputs meet WCAG contrast for placeholders and boundaries with clear focus rings', async ({ page }) => {
  await page.goto('/join-us');
  const form = page.getByRole('form', { name: 'Local introduction draft composer' });
  await expect(form).toBeVisible();

  const metrics = await form.evaluate((formEl) => {
    const parseRgb = (css: string): [number, number, number] => {
      const m = css.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!m) throw new Error(`Unsupported color: ${css}`);
      return [Number(m[1]), Number(m[2]), Number(m[3])];
    };
    const lum = ([r, g, b]: [number, number, number]) => {
      const ch = [r, g, b].map((v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
    };
    const contrast = (c1: string, c2: string) => {
      const l1 = lum(parseRgb(c1));
      const l2 = lum(parseRgb(c2));
      return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
    };

    const cardBg = getComputedStyle(formEl).backgroundColor;
    const controls = [...formEl.querySelectorAll('input, select, textarea')];
    return controls.map((el) => {
      const cs = getComputedStyle(el);
      const placeholderColor =
        el.tagName === 'SELECT' ? null : getComputedStyle(el, '::placeholder').color;
      return {
        tag: el.tagName,
        textContrast: contrast(cs.color, cs.backgroundColor),
        placeholderContrast: placeholderColor ? contrast(placeholderColor, cs.backgroundColor) : null,
        borderVsField: contrast(cs.borderTopColor, cs.backgroundColor),
        borderVsCard: contrast(cs.borderTopColor, cardBg),
      };
    });
  });

  expect(metrics).toHaveLength(3);
  for (const m of metrics) {
    expect(m.borderVsField).toBeGreaterThanOrEqual(3);
    expect(m.borderVsCard).toBeGreaterThanOrEqual(3);
    if (m.placeholderContrast !== null) {
      expect(m.placeholderContrast).toBeGreaterThanOrEqual(4.5);
      expect(m.textContrast).toBeGreaterThan(m.placeholderContrast);
    }
  }

  // Verify keyboard focus visibility across input, select, and textarea
  const controls = [
    page.getByLabel('Your Name'),
    page.getByLabel('Area of Interest'),
    page.getByLabel('Brief Note'),
  ];
  await controls[0].focus();
  await expect(controls[0]).toBeFocused();
  for (let i = 0; i < controls.length; i++) {
    if (i > 0) await page.keyboard.press('Tab');
    await expect(controls[i]).toBeFocused();
    const outlineStyle = await controls[i].evaluate((el) => getComputedStyle(el).outlineStyle);
    const outlineWidth = await controls[i].evaluate((el) => parseFloat(getComputedStyle(el).outlineWidth));
    expect(outlineStyle).not.toBe('none');
    expect(outlineWidth).toBeGreaterThanOrEqual(2);
  }
});

test('renderer initialization failure activates static fallback with working scroll transition and no loop', async ({ page }) => {
  await page.addInitScript(() => {
    const nativeGetContext = HTMLCanvasElement.prototype.getContext;
    let glCalls = 0;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      contextId: string,
      options?: unknown
    ): RenderingContext | null {
      if (contextId === 'webgl2' || contextId === 'webgl') {
        glCalls += 1;
        // Let the initial probe succeed so Three.js runtime attempts WebGLRenderer init, then fail renderer creation
        if (glCalls > 1) return null;
      }
      return nativeGetContext.call(this, contextId as never, options as never);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });

  await page.goto('/');

  const layer = page.locator('#earth-persistent-layer');
  const stage = page.locator('#earth-stage');
  const fallback = page.locator('#earth-fallback');

  await expect(layer).toHaveAttribute('data-globe-engine', 'static-fallback');
  await expect(layer).toHaveAttribute('data-globe-state', 'hero');
  await expect(fallback).toBeVisible();
  await expect.poll(() =>
    fallback.locator('img').evaluate((el) => ({
      w: (el as HTMLImageElement).naturalWidth,
      h: (el as HTMLImageElement).naturalHeight,
    }))
  ).toEqual({ w: 520, h: 520 });
  await expect(page.locator('#earth-webgl-mount canvas')).toHaveCount(0);
  await expect(stage).not.toHaveAttribute('tabindex', /.*/);
  await expect(stage).not.toHaveAttribute('role', /.*/);

  const framesBeforeScroll = await page.evaluate(() => window.__parentAnimationFrameCallbacks);
  const heroTransform = await stage.evaluate((el) => getComputedStyle(el).transform);

  await page.evaluate(() => window.scrollTo(0, 520));
  await expect(layer).toHaveAttribute('data-globe-state', 'background');
  await expect(layer).toHaveAttribute('aria-hidden', 'true');
  await expect.poll(() => stage.evaluate((el) => parseFloat(getComputedStyle(el).opacity))).toBeLessThan(0.5);
  expect(await stage.evaluate((el) => getComputedStyle(el).transform)).not.toBe(heroTransform);

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(layer).toHaveAttribute('data-globe-state', 'hero');
  await expect.poll(() => stage.evaluate((el) => parseFloat(getComputedStyle(el).opacity))).toBeGreaterThan(0.9);
  await waitForAnimationFrames(page);
  expect(await page.evaluate(() => window.__parentAnimationFrameCallbacks)).toBe(framesBeforeScroll);
});

test('fatal texture failure fallback transitions on scroll while keeping RAF stopped', async ({ page }) => {
  await page.route('**/textures/earth/earth_atmos_*.jpg', (route) => route.abort());
  await page.goto('/');

  const layer = page.locator('#earth-persistent-layer');
  const stage = page.locator('#earth-stage');
  const fallback = page.locator('#earth-fallback');

  await expect(layer).toHaveAttribute('data-globe-engine', 'static-fallback');
  await expect(fallback).toBeVisible();
  await expect(page.locator('#earth-webgl-mount canvas')).toHaveCount(0);

  const framesAfterStop = await page.evaluate(() => window.__parentAnimationFrameCallbacks);
  const heroTransform = await stage.evaluate((el) => getComputedStyle(el).transform);

  await page.evaluate(() => window.scrollTo(0, 520));
  await expect(layer).toHaveAttribute('data-globe-state', 'background');
  await expect.poll(() => stage.evaluate((el) => parseFloat(getComputedStyle(el).opacity))).toBeLessThan(0.5);
  expect(await stage.evaluate((el) => getComputedStyle(el).transform)).not.toBe(heroTransform);
  await expect(stage).not.toHaveAttribute('tabindex', /.*/);

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(layer).toHaveAttribute('data-globe-state', 'hero');
  await expect.poll(() => stage.evaluate((el) => parseFloat(getComputedStyle(el).opacity))).toBeGreaterThan(0.9);
  await waitForAnimationFrames(page);
  expect(await page.evaluate(() => window.__parentAnimationFrameCallbacks)).toBe(framesAfterStop);
});

test('background context restoration keeps stage unfocusable until scrolling back to hero', async ({ page }) => {
  const colorTextureResponse = page.waitForResponse((response) =>
    /\/textures\/earth\/earth_atmos_\d+\.jpg$/.test(response.url())
  );
  await page.goto('/');
  expect((await colorTextureResponse).ok()).toBe(true);

  const layer = page.locator('#earth-persistent-layer');
  const stage = page.locator('#earth-stage');
  const canvas = page.locator('#earth-webgl-mount canvas');

  await expect(canvas).toBeAttached();

  // Scroll into background mode
  await page.evaluate(() => window.scrollTo(0, 520));
  await expect(layer).toHaveAttribute('data-globe-state', 'background');
  await expect(layer).toHaveAttribute('aria-hidden', 'true');
  await expect(stage).toHaveAttribute('tabindex', '-1');

  // Lose context while backgrounded
  const lost = await canvas.evaluate((element) => {
    const webglCanvas = element as HTMLCanvasElement;
    const context = webglCanvas.getContext('webgl2') ?? webglCanvas.getContext('webgl');
    const extension = context?.getExtension('WEBGL_lose_context');
    if (!extension) return false;
    window.__parentWebGLContextExtension = extension;
    extension.loseContext();
    return true;
  });
  test.skip(!lost, 'Chromium did not expose WEBGL_lose_context');

  await expect(layer).toHaveAttribute('data-globe-engine', 'static-fallback');
  const framesAtLoss = await page.evaluate(() => window.__parentAnimationFrameCallbacks);

  // Restore WebGL while still scrolled in background mode
  await page.evaluate(() => window.__parentWebGLContextExtension?.restoreContext());
  await expect(layer).toHaveAttribute('data-globe-engine', 'threejs-webgl');
  await expect(layer).toHaveAttribute('data-globe-state', 'background');
  await expect(layer).toHaveAttribute('aria-hidden', 'true');
  await expect(stage).toHaveAttribute('tabindex', '-1');
  await expect.poll(() => page.evaluate(() => window.__parentAnimationFrameCallbacks)).toBeGreaterThan(framesAtLoss);

  // Scroll back to hero and confirm stage accessibility restores
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(layer).toHaveAttribute('data-globe-state', 'hero');
  await expect(layer).toHaveAttribute('aria-hidden', 'false');
  await expect(stage).toHaveAttribute('tabindex', '0');
  await expect(stage).toHaveCSS('pointer-events', 'auto');
});

test('Join Us form controls preserve error border under hover/focus and distinguish disabled state', async ({ page }) => {
  await page.goto('/join-us');
  const nameInput = page.getByLabel('Your Name');
  const noteArea = page.getByLabel('Brief Note');

  // Valid hover state darkens border vs default
  const defaultBorder = await nameInput.evaluate((el) => getComputedStyle(el).borderTopColor);
  await nameInput.hover();
  await expect(nameInput).toHaveCSS('border-top-color', 'rgb(91, 99, 109)');
  expect('rgb(91, 99, 109)').not.toBe(defaultBorder);

  // Invalid state retains error border color even when hovered past transition duration
  await noteArea.evaluate((el) => el.setAttribute('aria-invalid', 'true'));
  await expect(noteArea).toHaveCSS('border-top-color', 'rgb(155, 44, 44)');
  await noteArea.hover();
  await page.waitForTimeout(200);
  await expect(noteArea).toHaveCSS('border-top-color', 'rgb(155, 44, 44)');

  // Keyboard-focused invalid control keeps error border and error focus outline
  await noteArea.focus();
  await expect(noteArea).toBeFocused();
  await expect(noteArea).toHaveCSS('border-top-color', 'rgb(155, 44, 44)');
  await expect(noteArea).toHaveCSS('outline-color', 'rgb(155, 44, 44)');
  const invalidFocusOutline = await noteArea.evaluate((el) => {
    const cs = getComputedStyle(el);
    return {
      outlineStyle: cs.outlineStyle,
      outlineWidth: parseFloat(cs.outlineWidth),
    };
  });
  expect(invalidFocusOutline.outlineStyle).not.toBe('none');
  expect(invalidFocusOutline.outlineWidth).toBeGreaterThanOrEqual(2);

  // Disabled control uses distinct muted styling and cannot take focus
  await nameInput.evaluate((el) => ((el as HTMLInputElement).disabled = true));
  await expect(nameInput).toHaveCSS('background-color', 'rgb(242, 241, 237)');
  await expect(nameInput).toHaveCSS('border-top-color', 'rgb(135, 137, 132)');
  await expect(nameInput).toHaveCSS('cursor', 'not-allowed');
  const disabledOpacity = await nameInput.evaluate((el) => parseFloat(getComputedStyle(el).opacity));
  expect(disabledOpacity).toBeLessThan(1);

  await nameInput.focus();
  await expect(nameInput).not.toBeFocused();
});

test('Earth skeleton hands off smoothly to textured WebGL stage', async ({ page }) => {
  await page.goto('/');
  const webglMount = page.locator('#earth-webgl-mount');
  await expect(webglMount).toHaveCSS('opacity', '1');
  await expect(page.locator('#earth-skeleton')).toHaveCount(0);
});

test('cookie storage notice saves essential acknowledgment, persists across reloads, and traps dialog focus without analytics toggles', async ({ page }) => {
  await page.goto('/');
  const banner = page.locator('#cookie-consent-banner');
  await expect(banner).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('ascedency_cookie_consent_v1'))).toBeNull();

  await banner.getByRole('button', { name: 'Storage Details' }).click();
  await expect(page.getByRole('dialog', { name: 'Browser Storage & Cookie Notice' })).toBeVisible();
  await expect(banner.getByRole('checkbox')).toHaveCount(0);
  await expect(banner).toContainText('Not Used');

  await banner.getByRole('button', { name: 'Acknowledge & Save' }).click();
  await expect(banner).toHaveCount(0);

  const savedRaw = await page.evaluate(() => localStorage.getItem('ascedency_cookie_consent_v1'));
  expect(savedRaw).toBeTruthy();
  const saved = JSON.parse(savedRaw!);
  expect(saved.version).toBe(1);
  expect(saved.essentialOnly).toBe(true);

  await page.reload();
  await expect(banner).toHaveCount(0);

  // Revisit from footer button: verify Tab/Shift+Tab focus trap and Escape focus restoration
  const footerCookieTrigger = page.getByRole('button', { name: 'Cookie Preferences' });
  await footerCookieTrigger.click();
  await expect(page.getByRole('dialog', { name: 'Browser Storage & Cookie Notice' })).toBeVisible();

  await page.keyboard.press('Shift+Tab');
  await expect(banner.getByRole('button', { name: 'Close', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(banner.getByRole('link', { name: 'Read Cookie Policy' })).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(banner).toHaveCount(0);
  await expect(footerCookieTrigger).toBeFocused();

  // Navigate to /cookie-policy, open via button, test Close focus restore
  await page.getByRole('navigation', { name: 'Legal and policy links' }).getByRole('link', { name: 'Cookie Policy' }).click();
  await expect(page).toHaveURL(/\/cookie-policy\/?$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Cookie Policy.' })).toBeVisible();
  await expect(page.locator('main')).toContainText('No Analytics, Advertising, or Optional Cookies');
  const policyTrigger = page.getByRole('button', { name: 'Review Storage Details' });
  await policyTrigger.click();
  await expect(page.getByRole('dialog', { name: 'Browser Storage & Cookie Notice' })).toBeVisible();
  await banner.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(banner).toHaveCount(0);
  await expect(policyTrigger).toBeFocused();
});

test('all public routes have valid ASCEDENCY metadata, internal links, favicon, robots.txt, and responsive framing', async ({ page }) => {
  const routes = [
    '/',
    '/about',
    '/products',
    '/join-us',
    '/leadership',
    '/newsroom',
    '/faq',
    '/privacy',
    '/cookie-policy',
    '/terms',
    '/products/scarous',
    '/products/devlead-labs',
    '/products/debpth',
    '/products/regexvault',
    '/products/slycie',
    '/products/mycie',
    '/products/roamly',
    '/products/nearnest',
    '/newsroom/scarous-ai-launch-4-january-2027',
    '/newsroom/why-ascedency-starts-in-software',
    '/newsroom/engineering-discipline-devlead-and-regexvault',
    '/newsroom/calm-information-architecture-in-debpth',
    '/newsroom/portfolio-maturity-and-early-concepts',
  ];

  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const linkTargets = new Set<string>();

  for (const r of routes) {
    const res = await page.goto(r);
    expect(res?.status()).toBe(200);
    const meta = await page.evaluate(() => {
      const ldEl = document.querySelector('script[type="application/ld+json"]');
      return {
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
        robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') || '',
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
        ogUrl: document.querySelector('meta[property="og:url"]')?.getAttribute('content') || '',
        ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute('content') || '',
        ldJson: ldEl ? JSON.parse(ldEl.textContent || '{}') : null,
        bodyText: document.body.innerText,
        hrefs: [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href')!.split('#')[0] || '/'),
        h1Count: document.querySelectorAll('h1').length,
        imgsNoAlt: [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).length,
      };
    });

    expect(meta.title).toContain('ASCEDENCY');
    expect(meta.ogTitle).toBe(meta.title);
    expect(meta.robots).toBe('index, follow');
    const expectedCanonical =
      r === '/' ? 'https://ascedency.pages.dev/' : `https://ascedency.pages.dev${r}/`;
    expect(meta.canonical).toBe(expectedCanonical);
    expect(meta.ogUrl).toBe(expectedCanonical);
    expect(meta.description.length).toBeGreaterThanOrEqual(50);
    expect(titles.has(meta.title)).toBe(false);
    expect(descriptions.has(meta.description)).toBe(false);
    titles.add(meta.title);
    descriptions.add(meta.description);

    expect(Array.isArray(meta.ldJson?.['@graph'])).toBe(true);
    const orgNode = meta.ldJson['@graph'].find((n: { '@type'?: string }) => n['@type'] === 'Organization');
    expect(orgNode?.email).toBe('ascedency.in@gmail.com');

    expect(meta.bodyText).not.toContain('contact@parent-org.example');
    expect(meta.bodyText).not.toContain('Earth imagery: NASA Visible Earth (Blue Marble & Black Marble)');
    expect(meta.bodyText).not.toContain('Pre-incorporation organization.');
    expect(/\bPARENT\b/.test(meta.bodyText)).toBe(false);
    expect(meta.h1Count).toBe(1);
    expect(meta.imgsNoAlt).toBe(0);

    for (const href of meta.hrefs) {
      expect(href).not.toBe('/accessibility');
      linkTargets.add(href);
    }
  }

  // Removed /accessibility route must resolve to custom 404
  const removedRes = await page.goto('/accessibility');
  expect(removedRes?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'This page does not exist.' })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');

  for (const target of linkTargets) {
    const check = await page.request.get(target);
    expect(check.status()).toBe(200);
  }

  expect((await page.request.get('/favicon.svg')).status()).toBe(200);
  expect((await page.request.get('/favicon.ico')).status()).toBe(200);
  const robots = await page.request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  const robotsText = await robots.text();
  expect(robotsText).toContain('User-agent: *');
  expect(robotsText).toContain('Allow: /');
  expect(robotsText).toContain('Sitemap: https://ascedency.pages.dev/sitemap-index.xml');
  expect(robotsText).not.toContain('Disallow: /');

  const sitemapIndex = await page.request.get('/sitemap-index.xml');
  expect(sitemapIndex.status()).toBe(200);
  expect(await sitemapIndex.text()).toContain('https://ascedency.pages.dev/sitemap-0.xml');

  const sitemap0 = await page.request.get('/sitemap-0.xml');
  expect(sitemap0.status()).toBe(200);
  const sitemap0Xml = await sitemap0.text();
  expect(sitemap0Xml).toContain('https://ascedency.pages.dev/');
  expect(sitemap0Xml).toContain('https://ascedency.pages.dev/about/');
  expect(sitemap0Xml).not.toContain('/404');
  expect(sitemap0Xml).not.toContain('/accessibility');

  expect((await page.request.get('/google2cc5fb6258783823.html')).status()).toBe(200);
  expect((await page.request.get('/google74082bc2e782eb13.html')).status()).toBe(200);

  for (const vp of [
    { width: 320, height: 640 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
  ]) {
    await page.setViewportSize(vp);
    for (const r of ['/', '/about', '/products', '/cookie-policy', '/join-us']) {
      await page.goto(r);
      const dims = await page.evaluate(() => ({
        cw: document.documentElement.clientWidth,
        sw: document.documentElement.scrollWidth,
      }));
      expect(dims.sw).toBeLessThanOrEqual(dims.cw);
    }
  }
});

test('official contact email ascedency.in@gmail.com and structured footer links work across pages', async ({ page }) => {
  for (const path of ['/', '/join-us', '/privacy', '/terms', '/cookie-policy']) {
    await page.goto(path);
    const mailLinks = page.locator('a[href^="mailto:ascedency.in@gmail.com"]');
    expect(await mailLinks.count()).toBeGreaterThan(0);
    await expect(mailLinks.first()).toBeVisible();
  }

  await page.goto('/join-us');
  await expect(page.locator('main')).toContainText('Pre-Incorporation Contact Email');
  await expect(page.locator('main')).toContainText('monitoring');
  await page.getByLabel('Your Name').fill('Ada');
  await page.getByLabel('Brief Note').fill('Hello ASCEDENCY');
  const emailClientBtn = page.getByRole('link', { name: 'Open in Email Client' });
  await expect(emailClientBtn).toHaveAttribute('href', /^mailto:ascedency\.in@gmail\.com\?/);

  const footer = page.getByRole('contentinfo');
  await expect(footer.getByRole('navigation', { name: 'Footer organization links' })).toBeVisible();
  await expect(footer.getByRole('navigation', { name: 'Footer portfolio links' }).getByRole('link', { name: 'Scarous AI' })).toHaveAttribute('href', '/products/scarous');
  await expect(footer.getByRole('navigation', { name: 'Legal and policy links' }).getByRole('link', { name: 'Terms & Conditions' })).toHaveAttribute('href', '/terms');
  await expect(footer.getByRole('link', { name: 'Imagery & Attribution Credits' })).toHaveAttribute('href', '/terms#imagery-credits');
  await expect(footer).toContainText('Building useful technology today. Creating enduring ventures for tomorrow.');
  await expect(footer).toContainText('ASCEDENCY brings together ambitious ideas, disciplined execution and long-term thinking to develop ventures with practical purpose and lasting potential.');
  await expect(footer.locator('a[href="/accessibility"]')).toHaveCount(0);
  await expect(footer).not.toContainText('Pre-incorporation organization.');
  await expect(footer).not.toContainText('Earth imagery: NASA Visible Earth');

  // Verify NASA Visible Earth attribution remains preserved in Terms & Conditions
  await page.goto('/terms');
  await expect(page.locator('main')).toContainText('NASA Visible Earth');
});

test('ASCEDENCY wordmark rolls automatically right-to-left without layout shift and respects reduced motion', async ({ page }) => {
  await page.goto('/');
  const homeLink = page.getByRole('banner').getByRole('link', { name: 'ASCEDENCY' });
  await expect(homeLink).toBeVisible();
  const tracks = homeLink.locator('.wordmark-track');
  expect(await tracks.count()).toBe(9);

  const initialBox = await homeLink.boundingBox();
  expect(initialBox?.width).toBeGreaterThan(60);

  const motionProps = await tracks.evaluateAll((elements) =>
    elements.map((el) => {
      const cs = getComputedStyle(el);
      return {
        animationName: cs.animationName,
        iterationCount: cs.animationIterationCount,
        delaySeconds: parseFloat(cs.animationDelay),
      };
    })
  );
  for (const item of motionProps) {
    expect(item.animationName).toBe('wordmark-auto-roll');
    expect(item.iterationCount).toBe('infinite');
  }
  // Reverse direction: rightmost character ('Y') triggers first; leftmost ('A') triggers last
  expect(motionProps[8].delaySeconds).toBeLessThan(motionProps[0].delaySeconds);
  for (let i = 0; i < motionProps.length - 1; i++) {
    expect(motionProps[i].delaySeconds).toBeGreaterThan(motionProps[i + 1].delaySeconds);
  }

  const settledBox = await homeLink.boundingBox();
  expect(settledBox?.width).toBeCloseTo(initialBox!.width, 1);
  expect(settledBox?.height).toBeCloseTo(initialBox!.height, 1);

  // Verify clicking wordmark returns to homepage cleanly
  await page.goto('/about');
  await page.getByRole('banner').getByRole('link', { name: 'ASCEDENCY' }).click();
  await expect(page).toHaveURL(/\/$/);

  // Mobile viewport keeps wordmark animating automatically without shifting layout
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(homeLink).toBeVisible();
  expect(
    await page.getByRole('banner').locator('.wordmark-track').first().evaluate(
      (el) => getComputedStyle(el).animationName
    )
  ).toBe('wordmark-auto-roll');

  // Reduced motion disables animation
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const reducedName = await page.getByRole('banner').locator('.wordmark-track').first().evaluate(
    (el) => getComputedStyle(el).animationName
  );
  expect(reducedName).toBe('none');
});

test('Scarous AI upcoming launch countdown handles before, boundary, launch day, and post-date in Asia/Kolkata', async ({ page }) => {
  // 1. Before 4 January 2027 (25 Dec 2026 12:00:00 IST -> 9d 12h 0m 0s remaining)
  await page.clock.install({ time: new Date('2026-12-25T11:59:50+05:30') });
  await page.clock.pauseAt(new Date('2026-12-25T12:00:00+05:30'));
  await page.goto('/');
  const heroLaunch = page.locator('#scarous-launch');
  await expect(heroLaunch).toBeVisible();
  await expect(heroLaunch).toContainText('Scarous AI');
  await expect(heroLaunch).toContainText('4 January 2027');
  await expect(heroLaunch).toContainText('readiness checks remain in progress');
  await expect(heroLaunch.getByRole('link', { name: 'Explore Scarous AI' })).toHaveAttribute('href', '/products/scarous');

  const timer = heroLaunch.locator('[data-scarous-countdown]');
  await expect(timer).toHaveAttribute('data-countdown-mode', 'countdown');
  await expect(timer.locator('[data-countdown-unit="days"]')).toHaveText('09');
  await expect(timer.locator('[data-countdown-unit="hours"]')).toHaveText('12');
  await expect(timer.locator('[data-countdown-unit="minutes"]')).toHaveText('00');
  await expect(timer.locator('[data-countdown-unit="seconds"]')).toHaveText('00');

  await page.clock.runFor(1000);
  await expect(timer.locator('[data-countdown-unit="hours"]')).toHaveText('11');
  await expect(timer.locator('[data-countdown-unit="minutes"]')).toHaveText('59');
  await expect(timer.locator('[data-countdown-unit="seconds"]')).toHaveText('59');

  // 2. Date boundary in Asia/Kolkata (3 Jan 2027 23:59:58 IST -> 2 seconds before midnight IST)
  await page.clock.pauseAt(new Date('2027-01-03T23:59:58+05:30'));
  await page.goto('/products/scarous');
  const productTimer = page.locator('[data-scarous-countdown]');
  await expect(productTimer).toHaveAttribute('data-countdown-mode', 'countdown');
  await expect(productTimer.locator('[data-countdown-unit="days"]')).toHaveText('00');
  await expect(productTimer.locator('[data-countdown-unit="hours"]')).toHaveText('00');
  await expect(productTimer.locator('[data-countdown-unit="minutes"]')).toHaveText('00');
  await expect(productTimer.locator('[data-countdown-unit="seconds"]')).toHaveText('02');

  await page.clock.runFor(2000);
  await expect(productTimer).toHaveAttribute('data-countdown-mode', 'launch-day');
  await expect(productTimer).toContainText('Launch day: 4 January 2027');

  // 3. On 4 January 2027 late afternoon IST (does not claim launched automatically)
  await page.clock.pauseAt(new Date('2027-01-04T15:30:00+05:30'));
  await page.goto('/');
  const launchDayTimer = page.locator('#scarous-launch [data-scarous-countdown]');
  await expect(launchDayTimer).toHaveAttribute('data-countdown-mode', 'launch-day');
  await expect(launchDayTimer).toContainText('Launch day: 4 January 2027');
  await expect(launchDayTimer).not.toContainText('-');

  // 4. After 4 January 2027 IST (no negative countdown, neutral status notice)
  await page.clock.pauseAt(new Date('2027-01-05T00:00:01+05:30'));
  await page.goto('/');
  const postTimer = page.locator('#scarous-launch [data-scarous-countdown]');
  await expect(postTimer).toHaveAttribute('data-countdown-mode', 'post-date');
  await expect(postTimer).toContainText('Announced launch date passed (4 January 2027)');
  await expect(postTimer.locator('[data-countdown-unit]')).toHaveCount(0);
});

test('AEO structured data accurately represents FAQPage, Products ItemList, and Scarous AI SoftwareApplication', async ({ page }) => {
  await page.goto('/faq');
  const faqGraph = await page.evaluate(() =>
    JSON.parse(document.querySelector('script[type="application/ld+json"]')!.textContent!)['@graph']
  );
  const faqPage = faqGraph.find((n: { '@type'?: string }) => n['@type'] === 'FAQPage');
  expect(faqPage).toBeTruthy();
  expect(faqPage.mainEntity.length).toBeGreaterThanOrEqual(8);

  await page.goto('/products');
  const productsGraph = await page.evaluate(() =>
    JSON.parse(document.querySelector('script[type="application/ld+json"]')!.textContent!)['@graph']
  );
  const colPage = productsGraph.find((n: { '@type'?: string }) => n['@type'] === 'CollectionPage');
  expect(colPage?.mainEntity?.['@type']).toBe('ItemList');
  expect(colPage?.mainEntity?.numberOfItems).toBe(8);

  await page.goto('/products/scarous');
  const scarousGraph = await page.evaluate(() =>
    JSON.parse(document.querySelector('script[type="application/ld+json"]')!.textContent!)['@graph']
  );
  const sw = scarousGraph.find((n: { '@type'?: string }) => n['@type'] === 'SoftwareApplication');
  expect(sw?.name).toBe('Scarous AI');
  expect(sw?.offers).toBeUndefined();
  expect(sw?.aggregateRating).toBeUndefined();
  expect(scarousGraph.find((n: { '@type'?: string }) => n['@type'] === 'BreadcrumbList')).toBeTruthy();
});

test('Newsroom features Scarous AI dispatch, populates all editorial categories, and navigates to article pages', async ({ page }) => {
  await page.goto('/newsroom');
  await expect(page.getByRole('heading', { level: 1, name: 'Newsroom & Editorial Notes.' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Featured Dispatch' })).toBeVisible();

  const filterGroup = page.getByRole('group', { name: 'Filter dispatches by category' });
  const latestUpdates = page.locator('section[aria-labelledby="latest-updates-heading"]');
  for (const cat of ['Organization', 'Product Development', 'Technology', 'Research and Perspectives']) {
    const btn = filterGroup.getByRole('button', { name: cat, exact: true });
    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    const visibleArticles = latestUpdates.locator('article');
    expect(await visibleArticles.count()).toBeGreaterThan(0);
    // Featured article must never duplicate inside Latest Updates even when filtering Product Development
    await expect(latestUpdates.locator('#scarous-ai-launch-4-january-2027')).toHaveCount(0);
  }

  await page.getByRole('link', { name: 'Read Full Dispatch' }).click();
  await expect(page).toHaveURL(/\/newsroom\/scarous-ai-launch-4-january-2027\/?$/);
  await expect(page.getByRole('heading', { level: 1, name: /Scarous AI Targeted for Commercial Launch/ })).toBeVisible();
  await expect(page.locator('main')).toContainText('4 January 2027');
  await expect(page.locator('main')).toContainText('not yet completed');
  const articleSchema = await page.evaluate(() =>
    JSON.parse(document.querySelector('script[type="application/ld+json"]')!.textContent!)['@graph']
  );
  const articleNode = articleSchema.find((n: { '@type'?: string }) => n['@type'] === 'Article');
  expect(articleNode).toBeTruthy();
  expect(articleNode.datePublished).toBeUndefined();

  await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Newsroom', exact: true }).click();
  await expect(page).toHaveURL(/\/newsroom\/?$/);
});

test('Earth stage uses transparent WebGL background without opaque black ring and transitions on scroll', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator('#earth-stage');
  const mount = page.locator('#earth-webgl-mount');
  const layer = page.locator('#earth-persistent-layer');

  await expect(stage).toBeVisible();
  await expect(mount).toHaveCSS('opacity', '1');
  const visualChecks = await mount.evaluate((el) => {
    const cs = getComputedStyle(el);
    return {
      boxShadow: cs.boxShadow,
      backgroundColor: cs.backgroundColor,
    };
  });
  expect(visualChecks.boxShadow).toBe('none');
  expect(visualChecks.backgroundColor).toBe('rgba(0, 0, 0, 0)');

  await page.evaluate(() => window.scrollTo(0, 520));
  await expect(layer).toHaveAttribute('data-globe-state', 'background');
  await expect.poll(() => stage.evaluate((el) => parseFloat(getComputedStyle(el).opacity))).toBeLessThan(0.5);
});
