import { test, expect } from './fixtures'

test.describe('Landing page', () => {
  test('shows the work without the game, and leads into the house', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('João Rodrigues')
    await expect(page.getByRole('heading', { name: 'Senior Data Engineer' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible()
    // The game only boots inside the house.
    await expect(page.locator('canvas')).toHaveCount(0)

    await page.getByRole('link', { name: 'Play the game' }).click()
    await expect(page).toHaveURL('/house')
    await expect(page.locator('canvas')).toBeVisible()
  })

  test('the button sorts the shapes, and works from the keyboard', async ({ page }) => {
    await page.goto('/')
    const toggle = page.getByRole('checkbox', { name: 'Sort the data' })
    await toggle.focus()
    await page.keyboard.press('Space')
    await expect(page.getByRole('checkbox', { name: 'Mix it up again' })).toBeChecked()
  })

  test('is also there as plain text', async ({ page, request }) => {
    await page.goto('/')
    await expect(page.locator('link[rel="alternate"][type="text/plain"]')).toHaveAttribute('href', /\/llms\.txt$/)
    const response = await request.get('/llms.txt')
    expect(response.headers()['content-type']).toContain('text/plain')
    const text = await response.text()
    expect(text).toContain('# João Rodrigues')
    expect(text).toContain('Senior Data Engineer, Critical TechWorks')
    expect(text).toContain('Write-up: https://joaohfrodrigues.com/writing/projects/acultura-te')
  })

  test('fits a phone without scrolling sideways', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 })
    await page.goto('/')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  })
})

test.describe('Reader mode', () => {
  const article = '/writing/projects/raspberry-pi/home-server-part-1-foundation'

  test('an article reached from outside the house is a plain page', async ({ page }) => {
    await page.goto(article)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('What my home server runs today')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.locator('canvas')).toHaveCount(0)
    await page.getByRole('link', { name: 'Projects', exact: true }).click()
    await expect(page).toHaveURL('/#projects')
    await expect(page.getByRole('heading', { name: 'Acultura-te', exact: true })).toBeInViewport()
  })

  test('the photo gallery is a plain page too, and a collection leads back to it', async ({ page }) => {
    await page.goto('/photography')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Photography')
    await expect(page.locator('canvas')).toHaveCount(0)
    await page.getByRole('region', { name: 'Collections' }).getByRole('link').first().click()
    await expect(page).toHaveURL(/\/photography\/.+/)
    await page.getByRole('link', { name: 'Photography' }).last().click()
    await expect(page).toHaveURL('/photography')
    await expect(page.locator('canvas')).toHaveCount(0)
  })

  test('the same pages opened inside the house are windows over it', async ({ page }) => {
    await page.goto('/house')
    await expect(page.getByRole('button', { name: /Directory/ })).toBeVisible({ timeout: 15_000 })
    await page.getByRole('button', { name: 'Explore the house' }).click()
    await page.getByRole('link', { name: 'About & work' }).click()
    await expect(page.getByRole('dialog', { name: 'About João' })).toBeVisible()
    await expect(page.locator('canvas')).toHaveCount(1)
  })
})

test.describe('Landing page on a phone', () => {
  test.use({ viewport: { width: 390, height: 800 } })

  test('scrolling brings in a bar of links and a button back to the top', async ({ page }) => {
    await page.goto('/')
    const bar = page.getByRole('navigation', { name: 'Quick links' })
    const toTop = page.getByRole('button', { name: 'Back to top' })
    await expect(bar).toBeHidden()
    await expect(toTop).toBeHidden()

    await page.locator('#projects').scrollIntoViewIfNeeded()
    await page.mouse.wheel(0, 700)
    await expect(bar.getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'location')
    await expect(bar).toBeInViewport()

    await toTop.click()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
    await expect(bar).toBeHidden()
  })
})

test.describe('Landing page animations', () => {
  const opacity = () => getComputedStyle(document.querySelector('#projects [data-animate="drawing"] > svg > *')!).opacity

  test('a drawing further down is put together when it scrolls into view', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/')
    await expect.poll(() => page.evaluate(opacity)).toBe('0')
    await page.locator('#projects [data-animate="drawing"]').first().scrollIntoViewIfNeeded()
    await expect.poll(() => page.evaluate(opacity)).toBe('1')
  })

  test('the photos show once they scroll into view', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/')
    const photos = await page.locator('img[data-animate="photo"]').all()
    for (const photo of photos) await expect(photo).toHaveCSS('opacity', '0')
    for (const photo of photos) {
      await photo.scrollIntoViewIfNeeded()
      await expect(photo).toHaveCSS('opacity', '1')
    }
  })

  test('nothing is hidden with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState !== 'finished').length)).toBe(0)
    expect(await page.evaluate(opacity)).toBe('1')
  })
})

test.describe('The other plain pages', () => {
  test('writing shows the projects and articles without the bookshelf', async ({ page }) => {
    await page.goto('/writing')
    await expect(page.getByRole('region', { name: 'Projects' }).getByRole('article')).not.toHaveCount(0)
    await expect(page.getByText('Pull a binder off the shelf')).toHaveCount(0)
  })

  test('an unknown address leads back to the main page', async ({ page }) => {
    const response = await page.goto('/no-such-page')
    expect(response?.status()).toBe(404)
    await page.getByRole('link', { name: 'Go to the main page' }).click()
    await expect(page).toHaveURL('/')
  })

  for (const path of [
    '/writing',
    '/writing/projects/acultura-te',
    '/writing/projects/raspberry-pi/home-server-part-1-foundation',
    '/photography',
    '/about',
    '/no-such-page',
  ]) {
    test(`${path} fits a phone without scrolling sideways`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 780 })
      await page.goto(path)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
      // The grid clips what overflows it, so look for text that is cut off too.
      const cut = await page.locator('main :is(h1, h2, h3, p, a, dd)').evaluateAll((els) =>
        els.filter((el) => el.getClientRects().length && el.getBoundingClientRect().right > 361).map((el) => el.textContent),
      )
      expect(cut).toEqual([])
    })
  }
})
