import { test, expect } from './fixtures'

test.describe('Landing page', () => {
  test('shows the work without the game, and leads into the house', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('João Rodrigues')
    await expect(page.getByRole('heading', { name: 'Senior Data Engineer' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Selected projects' })).toBeVisible()
    // The game only boots inside the house.
    await expect(page.locator('canvas')).toHaveCount(0)

    await page.getByRole('link', { name: 'Play the game' }).click()
    await expect(page).toHaveURL('/house')
    await expect(page.locator('canvas')).toBeVisible()
  })

  test('the introduction leads with career details and contact actions', async ({ page }) => {
    await page.goto('/')
    const intro = page.getByRole('region', { name: 'Introduction' })
    await expect(intro.getByText(/Senior Data Engineer/)).toBeVisible()
    await expect(intro.getByRole('link', {name:'Download CV'})).toBeVisible()
    await expect(intro.getByRole('checkbox')).toHaveCount(0)
  })

  test('is also there as plain text', async ({ page, request }) => {
    await page.goto('/')
    await expect(page.locator('link[rel="alternate"][type="text/plain"]')).toHaveAttribute('href', /\/llms\.txt$/)
    const response = await request.get('/llms.txt')
    expect(response.headers()['content-type']).toContain('text/plain')
    const text = await response.text()
    expect(text).toContain('# João Rodrigues')
    expect(text).toContain('Senior Data Engineer, Critical TechWorks')
    expect(text).toContain('Write-up: https://joaohfrodrigues.com/projects/acultura-te')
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
    await page.locator('header').getByRole('link', { name: 'Projects', exact: true }).click()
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

  test('sticky menu links to projects and back to top works', async ({ page }) => {
    await page.goto('/')
    const bar = page.getByRole('navigation', { name: 'Site', exact: true })
    const toTop = page.getByRole('button', { name: 'Back to top' })
    await expect(bar).toBeHidden()
    await expect(toTop).toBeHidden()

    const menu = page.getByRole('button', { name: 'Menu' })
    await menu.click()
    await bar.getByRole('link', { name: 'Projects' }).click()
    await expect(page.getByRole('heading', { name: 'Selected projects' })).toBeInViewport()
    const cards = page.locator('#projects article')
    const first = (await cards.first().boundingBox())!
    const second = (await cards.nth(1).boundingBox())!
    expect(second.y).toBeGreaterThanOrEqual(first.y + first.height - 1)
    await menu.click()
    await expect(bar.getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'location')
    await expect(bar).toBeInViewport()

    await page.keyboard.press('Escape')
    await page.locator('#experience').scrollIntoViewIfNeeded()
    await expect(toTop).toBeVisible()
    await toTop.click()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
    await expect(bar).toBeHidden()
  })
})

test.describe('Landing page animations', () => {
  const opacity = () =>
    getComputedStyle(document.querySelector('#projects [data-animate="drawing"] > svg > *')!).opacity

  test('a drawing further down is put together when it scrolls into view', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/')
    await expect.poll(() => page.evaluate(opacity)).toBe('1')
    await page.locator('#projects [data-animate="drawing"]').first().scrollIntoViewIfNeeded()
    await expect.poll(() => page.evaluate(opacity)).toBe('1')
  })

  test('the photos show once they scroll into view', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/')
    const photos = await page.locator('img[data-animate="photo"]').all()
    for (const photo of photos) await expect(photo).toHaveCSS('opacity', '1')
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
  test('writing prioritises articles without the bookshelf or project cards', async ({ page }) => {
    await page.goto('/writing')
    await expect(page.getByRole('region', { name: 'Projects' })).toHaveCount(0)
    await expect(page.getByRole('region', { name: 'All articles' }).getByRole('article').first()).toBeVisible()
    await expect(page.getByText('Pull a binder off the shelf')).toHaveCount(0)
  })

  test('an unknown address leads back to the main page', async ({ page }) => {
    const response = await page.goto('/no-such-page')
    expect(response?.status()).toBe(404)
    await page.getByRole('link', { name: 'Go to the main page' }).click()
    await expect(page).toHaveURL('/')
  })

  for (const path of [
    '/projects/acultura-te',
    '/projects/homelab',
    '/projects/house',
    '/photography/photo/u8DwxjnviiA',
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
      const cut = await page
        .locator('main :is(h1, h2, h3, p, a, dd)')
        .evaluateAll((els) =>
          els
            .filter((el) => el.getClientRects().length && el.getBoundingClientRect().right > 361)
            .map((el) => el.textContent),
        )
      expect(cut).toEqual([])
    })
  }
})

test('both featured projects link to their own overview and articles', async ({ page }) => {
  for (const slug of ['homelab', 'acultura-te']) {
    await page.goto('/')
    await page
      .locator('#projects a[href="/projects/' + slug + '"]')
      .last()
      .click()
    await expect(page).toHaveURL('/projects/' + slug)
    await expect(page.locator('main article').first()).toBeVisible()
  }
})
test('writing can be filtered by topic', async ({ page }) => {
  await page.goto('/writing')
  await page.getByRole('button', { name: 'Acultura-te' }).click()
  const articles = page.getByRole('region', { name: 'All articles' })
  await expect(articles.locator('a[href*="raspberry-pi"]')).toHaveCount(0)
  await expect(articles.locator('article').first()).toBeVisible()
})

test('About puts interests first and links directly to the professional details', async ({ page }) => {
  await page.goto('/about')
  await expect(page.getByRole('region', {name: 'Outside work'}).getByRole('img')).toHaveCount(3)
  await expect(page.getByRole('heading', {name: 'Side projects'})).toHaveCount(0)
  await page.getByRole('link', {name: 'Experience & skills'}).click()
  await expect(page.getByRole('heading', {name:'Experience', exact:true})).toBeInViewport()
  await expect(page.getByRole('heading', {name:'Skills & tools'})).toBeVisible()
})

test('About illustrations respond to keyboard focus and respect reduced motion', async ({ page }) => {
  await page.goto('/about')
  const film = page.getByRole('link', { name: 'Explore the home server' })
  await film.focus()
  await expect.poll(() => page.evaluate(() => document.getAnimations().some(a => a instanceof CSSAnimation && a.animationName.includes('clap')))).toBe(true)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.getByRole('link', { name: 'Visit the house' }).focus()
  expect(await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length)).toBe(0)
})

test('projects lead into experience and the four expertise illustrations live on About', async ({ page }) => {
  await page.goto('/')
  const headings = await page.locator('main h2').allTextContents()
  expect(headings).toEqual(['Selected projects', 'Experience', 'Latest writing', 'Photography'])
  const featured = page.locator('#projects article').filter({ has: page.locator('ul') })
  await expect(featured).toHaveCount(2)
  await expect(featured.first()).toContainText('PostgreSQL')
  await expect(featured.last()).toContainText('Docker')
  await expect(page.locator('#experience')).toContainText('Data modelling')
  await page.goto('/about')
  const skills = page.getByRole('region', { name: 'Skills & tools' })
  await expect(skills.locator('[data-animate="drawing"]')).toHaveCount(4)
  await expect(skills.getByText('PySpark', { exact: true })).toBeVisible()
})
