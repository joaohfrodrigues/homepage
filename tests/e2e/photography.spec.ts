import { test, expect, type Page } from './fixtures'

test.describe('Photography gallery', () => {
  test('renders photo cards on the gallery page', async ({ page }) => {
    await page.goto('/photography')
    await expect(page.locator('[data-testid="photo-card"]').first()).toBeVisible({
      timeout: 15_000,
    })
  })

  test('opens lightbox when a photo card is clicked', async ({ page }) => {
    await page.goto('/photography')
    await page.locator('[data-testid="photo-card"]').first().waitFor({ state: 'visible', timeout: 15_000 })
    await page.locator('[data-testid="photo-card"]').first().click()
    await expect(page.locator('[data-testid="lightbox"]')).toBeVisible()
  })

  test('closes lightbox with Escape key', async ({ page }) => {
    await page.goto('/photography')
    await page.locator('[data-testid="photo-card"]').first().waitFor({ state: 'visible', timeout: 15_000 })
    await page.locator('[data-testid="photo-card"]').first().click()
    await expect(page.locator('[data-testid="lightbox"]')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-testid="lightbox"]')).not.toBeVisible()
  })

  test('Back closes the lightbox, not the page under it', async ({ page }) => {
    await page.goto('/photography')
    const card = page.locator('[data-testid="photo-card"]').first()
    await card.waitFor({ state: 'visible', timeout: 15_000 })
    await card.click()
    const lightbox = page.locator('[data-testid="lightbox"]')
    await expect(lightbox).toBeVisible()
    await page.goBack()
    await expect(lightbox).not.toBeVisible()
    await expect(page).toHaveURL('/photography')
    await expect(page.getByRole('heading', { name: 'Photography', level: 1 })).toBeVisible()
    await page.goBack()
    await expect(page).toHaveURL('about:blank')
  })

  for (const [name, close] of [
    ['Escape', (page: Page) => page.keyboard.press('Escape')],
    ['its close button', (page: Page) => page.getByRole('button', { name: 'Close lightbox' }).click()],
  ] as const) {
    test(`closing the lightbox with ${name} leaves no history behind`, async ({ page }) => {
      await page.goto('/photography')
      const card = page.locator('[data-testid="photo-card"]').first()
      await card.waitFor({ state: 'visible', timeout: 15_000 })
      await card.click()
      const lightbox = page.locator('[data-testid="lightbox"]')
      await expect(lightbox).toBeVisible()
      await close(page)
      await expect(lightbox).not.toBeVisible()
      await expect(page.getByRole('heading', { name: 'Photography', level: 1 })).toBeVisible()
      await page.goBack()
      await expect(page).toHaveURL('about:blank')
    })
  }
})

test('selected photos support keyboard and SVG controls without filling browser history', async ({ page }) => {
  await page.goto('/photography')
  const links = page.getByRole('region', { name: 'Selected work' }).getByRole('link')
  const first = await links.nth(0).getAttribute('href')
  const second = await links.nth(1).getAttribute('href')
  await links.first().click()
  await expect(page).toHaveURL(first!)
  await page.keyboard.press('ArrowRight')
  await expect(page).toHaveURL(second!)
  await page.keyboard.press('ArrowLeft')
  await expect(page).toHaveURL(first!)
  await page.getByRole('link', { name: 'Next photo' }).click()
  await expect(page).toHaveURL(second!)
  await page.goBack()
  await expect(page).toHaveURL('/photography')
})

test('horizontal swipes change photos while vertical gestures leave the image in place', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const first = '/photography/photo/u8DwxjnviiA'
  await page.goto(first)
  const swipe = async (x: number, y: number) => {
    const image = page.locator('figure img')
    await image.dispatchEvent('touchstart', { touches: [{ identifier: 1, clientX: 180, clientY: 220 }] })
    await image.dispatchEvent('touchend', { changedTouches: [{ identifier: 1, clientX: x, clientY: y }] })
  }
  await swipe(110, 30)
  await expect(page).toHaveURL(first)
  await swipe(50, 210)
  await expect(page).toHaveURL('/photography/photo/SMnc0kIFLqA')
  await swipe(340, 220)
  await expect(page).toHaveURL(first)
})

test('photo viewer uses the full image and falls back when it is unavailable', async ({ page }) => {
  const source = page.waitForRequest(request => request.url().startsWith('https://images.unsplash.com/'))
  await page.route('https://images.unsplash.com/**', route => route.abort())
  await page.goto('/photography/photo/bXTqi9Cm0k0')
  expect(new URL((await source).url()).searchParams.has('w')).toBe(false)
  await expect(page.locator('figure img')).toHaveAttribute('src', /w=1080/)
})

test('click zooms in place and dragging pans without navigating', async ({page}) => {
  await page.goto('/photography/photo/bXTqi9Cm0k0')
  const viewer = page.locator('figure button[data-zoomed]')
  await viewer.click()
  await expect(viewer).toHaveAttribute('data-zoomed', 'true')
  const position = () => viewer.locator('img').evaluate(image => {
    const matrix = new DOMMatrix(image.style.transform)
    return { x: matrix.e, y: matrix.f }
  })
  const before = await position()
  const bounds = (await viewer.boundingBox())!
  const x = bounds.x + bounds.width / 2
  const y = bounds.y + bounds.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 70, y + 20, { steps: 6 })
  await page.mouse.up()
  const after = await position()
  expect(after.x - before.x).toBeCloseTo(70, 1)
  expect(after.y - before.y).toBeCloseTo(20, 1)
  await viewer.click()
  await expect(viewer).toHaveAttribute('data-zoomed', 'false')
  expect(page.context().pages()).toHaveLength(1)
})
