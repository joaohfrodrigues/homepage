import { addressOf, SUBJECTS } from '../../src/components/living/views'
import { test, expect, type Page } from './fixtures'

/** The sentence's two words, which move on when clicked. */
const subjectWord = (page: Page) => page.getByRole('button', { name: /, next subject$/ })
const wayWord = (page: Page) => page.getByRole('button', { name: /, next way to see it$/ })

test.describe('The living page', () => {
  const sentence = 'Get to know'

  test('opens on João, and leads into the house without starting the game itself', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('João Rodrigues')
    await expect(subjectWord(page)).toContainText('João,')
    await expect(wayWord(page)).toContainText('heart')
    await expect(page.locator('#game canvas')).toHaveCount(0)

    await page.getByRole('button', { name: 'A small house to play in' }).click()
    await expect(page).toHaveURL('/?know=house&by=room')
    await page.getByRole('region', { name: sentence }).getByRole('link', { name: 'Play the game' }).click()
    await expect(page).toHaveURL('/house')
    await expect(page.locator('canvas')).toBeVisible()
  })

  test('each word moves on in order, with its own address and a way back', async ({ page }) => {
    await page.goto('/')
    await wayWord(page).click()
    await expect(page).toHaveURL('/?know=joao&by=time')
    // The second word stays when the new subject has it too.
    await subjectWord(page).click()
    await expect(page).toHaveURL('/?know=work&by=time')
    await wayWord(page).click()
    await expect(page).toHaveURL('/?know=work&by=skill')
    await page.goBack()
    await expect(wayWord(page)).toContainText('time')
    await page.reload()
    await expect(subjectWord(page)).toContainText('João’s work')
    // Going round brings João back.
    for (let i = 1; i < SUBJECTS.length; i++) await subjectWord(page).click()
    await expect(page).toHaveURL('/')
  })

  test('nothing covers the links and buttons of any view', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    for (const subject of SUBJECTS) {
      for (const way of subject.ways) {
        await page.goto(addressOf({ subject, way }))
        await expect(page.getByRole('region', { name: 'Get to know João' }).locator('p').first()).toContainText(`by ${way.key}`)
        const stage = page.getByRole('region', { name: sentence })
        await expect(stage.locator('canvas')).not.toHaveAttribute('width', '300')
        for (const target of await stage.locator('a, button').all()) await target.click({ trial: true })
      }
    }
  })

  test('a role opens to what it was about', async ({ page }) => {
    await page.goto('/?know=work&by=time')
    const stage = page.getByRole('region', { name: sentence })
    await stage.getByRole('button', { name: /Scrum Master/ }).click()
    await expect(stage.getByText(/three, using Large-Scale Scrum/)).toBeVisible()
    await wayWord(page).click()
    await stage.getByRole('button', { name: 'Data Engineer', exact: true }).click()
    await expect(stage.getByText(/streaming lakehouse/)).toBeVisible()
  })

  test('the body and the photographs can be clicked', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    const canvas = page.locator('main canvas')
    const middle = async (dx: number) => {
      const box = (await canvas.boundingBox())!
      return { x: box.width / 2 + 40 * Math.min(box.width / 1200, box.height / 600) + dx, y: box.height / 2 }
    }
    await expect.poll(async () => (await canvas.getAttribute('width')) !== '300').toBe(true)
    await canvas.click({ position: await middle(0) })
    await expect(page).toHaveURL('/?know=home-server&by=day')

    await page.goto('/?know=photography&by=place')
    await expect.poll(async () => (await canvas.getAttribute('width')) !== '300').toBe(true)
    // The marks take a moment to arrive.
    await expect(async () => {
      // The first of those with no place, in the bottom corner.
      await canvas.click({ position: { x: 9, y: (await canvas.boundingBox())!.height - 16 } })
      await expect(page.locator('main a[href^="/photography/photo/"]')).toBeVisible({ timeout: 1000 })
    }).toPass()
  })

  test('stops moving on request, and never starts with reduced motion', async ({ page }) => {
    const still = async () => {
      const picture = () => page.locator('main canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
      const before = await picture()
      await page.waitForTimeout(300)
      return before === (await picture())
    }
    await page.goto('/')
    await page.getByRole('button', { name: 'Pause' }).click()
    expect(await still()).toBe(true)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.reload()
    await expect(page.getByRole('button', { name: 'Pause' })).toHaveCount(0)
    expect(await still()).toBe(true)
  })

  test('says everything in words too, in the HTML itself', async ({ request }) => {
    const html = await (await request.get('/')).text()
    for (const text of ['Senior Data Engineer', 'streaming lakehouse', 'Product Owner', 'BNP Paribas', 'Acultura-te', 'PySpark', 'written with AI', '/joao-rodrigues-cv.pdf']) {
      expect(html).toContain(text)
    }
  })

  test('is also there as plain text', async ({ page, request }) => {
    await page.goto('/')
    await expect(page.locator('link[rel="alternate"][type="text/plain"]')).toHaveAttribute('href', /\/llms\.txt$/)
    const response = await request.get('/llms.txt')
    expect(response.headers()['content-type']).toContain('text/plain')
    const text = await response.text()
    expect(text).toContain('# João Rodrigues')
    expect(text).toContain('Senior Data Engineer, Critical TechWorks')
    expect(text).toContain('written with AI')
    expect(text).toContain('Write-up: https://joaohfrodrigues.com/projects/acultura-te')
  })

  test('every view fits a phone without scrolling sideways', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 })
    for (const subject of SUBJECTS) {
      for (const way of subject.ways) {
        await page.goto(addressOf({ subject, way }))
        await expect(page.getByRole('region', { name: 'Get to know João' }).locator('p').first()).toContainText(`by ${way.key}`)
        expect(await page.evaluate(() => document.documentElement.scrollWidth), way.key).toBeLessThanOrEqual(360)
      }
    }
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
    await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeInViewport()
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

test('the plain list goes from experience to education, and skills are drawn on About', async ({ page }) => {
  await page.goto('/')
  const headings = await page.locator('#words h2').allTextContents()
  expect(headings).toEqual(['In words', 'Experience', 'Projects', 'Skills', 'Articles', 'Photography', 'Education'])
  await page.goto('/about')
  const skills = page.getByRole('region', { name: 'Skills & tools' })
  await expect(skills.locator('[data-animate="drawing"]')).toHaveCount(4)
  await expect(skills.getByText('PySpark', { exact: true })).toBeVisible()
})
