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
    await expect(page).toHaveURL('/projects/house')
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

  test('the arrow keys and a swipe move on too, both ways', async ({ page }) => {
    await page.goto('/')
    // Keys pressed before the page is ready do nothing.
    await expect(async () => {
      await page.keyboard.press('ArrowRight')
      await expect(page).toHaveURL('/?know=work&by=skill', { timeout: 1000 })
    }).toPass()
    await page.keyboard.press('ArrowLeft')
    await expect(page).toHaveURL('/')

    const swipe = (from: [number, number], to: [number, number]) =>
      page.getByRole('region', { name: sentence }).evaluate(
        (element, points) => {
          const touch = ([clientX, clientY]: number[]) => new Touch({ identifier: 1, target: element, clientX, clientY })
          element.dispatchEvent(new TouchEvent('touchstart', { touches: [touch(points[0])], changedTouches: [touch(points[0])], bubbles: true }))
          element.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [touch(points[1])], bubbles: true }))
        },
        [from, to],
      )
    await swipe([300, 400], [280, 200]) // a scroll
    await swipe([10, 400], [200, 400]) // the browser's own back gesture
    await expect(page).toHaveURL('/')
    await swipe([300, 400], [150, 410])
    await expect(page).toHaveURL('/?know=work&by=skill')
    await swipe([150, 400], [300, 410])
    await expect(page).toHaveURL('/')
  })

  test('the first word nudges once, and never again', async ({ page }) => {
    await page.goto('/')
    await expect(subjectWord(page)).toHaveClass(/nudge/, { timeout: 10_000 })
    await page.reload()
    await page.waitForTimeout(6000)
    await expect(subjectWord(page)).not.toHaveClass(/nudge/)
  })

  test('the menu opens every subject, and the text stays in one place', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    const marks = page.getByRole('navigation', { name: sentence }).getByRole('link')
    await expect(marks).toHaveCount(SUBJECTS.length)
    const tops = new Set<number>()
    for (const [i, subject] of SUBJECTS.entries()) {
      await marks.nth(i).click()
      await expect(marks.nth(i)).toHaveAttribute('aria-current', 'true')
      await expect(marks.nth(i)).toHaveAccessibleName(subject.short)
      tops.add(Math.round((await page.getByRole('region', { name: sentence }).locator('p').nth(1).boundingBox())!.y))
    }
    expect(tops.size).toBe(1)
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
    // The canvas is replaced once, when the page learns its address.
    await expect(async () => {
      await canvas.click({ position: await middle(0), timeout: 1000 })
      await expect(page).toHaveURL('/projects/homelab', { timeout: 1000 })
    }).toPass()

    await page.goto('/?know=photography&by=place')
    await expect.poll(async () => (await canvas.getAttribute('width')) !== '300').toBe(true)
    // The marks take a moment to arrive.
    await expect(async () => {
      // The first of those with no place, in the bottom corner.
      await canvas.click({ position: { x: 9, y: (await canvas.boundingBox())!.height - 16 } })
      await expect(page.getByRole('region', { name: sentence }).locator('a[href^="/photography/photo/"]')).toBeVisible({ timeout: 1000 })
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

  test('a chapter reached from outside the house is a plain page', async ({ page }) => {
    await page.goto(article)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('What the home server runs today')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.locator('canvas')).toHaveCount(0)
    await page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'Acultura-te', exact: true }).click()
    await expect(page).toHaveURL('/projects/acultura-te')
    await expect(page.getByRole('heading', { name: 'How it works' })).toBeVisible()
  })

  test('the photo gallery is a plain page too, and a collection leads back to it', async ({ page }) => {
    await page.goto('/photography')
    await expect(subjectWord(page)).toContainText('João’s photography')
    await expect(page.locator('#game canvas')).toHaveCount(0)
    await page.getByRole('region', { name: 'Albums' }).getByRole('link').first().click()
    await expect(page).toHaveURL(/\/photography\/.+/)
    await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Photography' }).click()
    await expect(page).toHaveURL('/photography')
    await expect(page.locator('#game canvas')).toHaveCount(0)
  })

  test('the same pages opened inside the house are windows over it', async ({ page }) => {
    await page.goto('/house')
    await expect(page.getByRole('button', { name: /Directory/ })).toBeVisible({ timeout: 15_000 })
    await page.getByRole('button', { name: 'Explore the house' }).click()
    await page.keyboard.press('m')
    await page.getByRole('navigation', { name: 'Subjects' }).getByRole('link', { name: /^Guides/ }).click()
    await expect(page.getByRole('dialog', { name: 'Guides' })).toBeVisible()
    await expect(page.locator('canvas')).toHaveCount(1)
  })
})

test.describe('On a phone', () => {
  test.use({ viewport: { width: 390, height: 800 } })

  test('the plain list is one tap away, and so is the way back up', async ({ page }) => {
    await page.goto('/')
    const toTop = page.getByRole('button', { name: 'Back to top' })
    await expect(toTop).toBeHidden()
    await page.getByRole('link', { name: 'Plain list' }).click()
    await expect(page.getByRole('heading', { name: 'In words' })).toBeInViewport()
    await page.locator('#experience').scrollIntoViewIfNeeded()
    await expect(toTop).toBeVisible()
    await toTop.click()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  })
})

test.describe('The other plain pages', () => {
  const others = [
    '/photography/25-italy-2',
    '/photography/photo/u8DwxjnviiA',
    '/writing/projects/raspberry-pi',
    '/writing/projects/raspberry-pi/home-server-part-1-foundation',
    '/writing/changelog',
    '/no-such-page',
  ]

  for (const [device, width] of [['desktop', 1440], ['phone', 390]] as const) {
    test(`have their title, parts and foot where the living page has them, on a ${device}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      /** Where the title starts and how big it is, and the left edges of the first part and the foot. */
      const skeleton = (title: string) =>
        page.evaluate((selector) => {
          const left = (what: string) => document.querySelector(what)?.getBoundingClientRect().x
          const heading = document.querySelector(selector)!
          const { x, y } = heading.getBoundingClientRect()
          const part = left('#story > section, main article section')
          return { x, y, size: getComputedStyle(heading).fontSize, part: part ?? x, foot: left('footer p') }
        }, title)
      await page.goto('/projects/homelab')
      const living = await skeleton('main section[aria-label] > p')
      for (const path of others) {
        await page.goto(path)
        expect(await skeleton('main h1'), path).toEqual(living)
      }
    })
  }

  test('the living page moves on from the photography and the guides without starting the game', async ({ page }) => {
    for (const path of ['/photography', '/writing']) {
      await page.goto(path)
      await page.getByRole('navigation', { name: 'Get to know' }).getByRole('link', { name: 'João' }).click()
      await expect(page).toHaveURL('/')
      await expect(page.getByRole('heading', { name: 'In words' })).toBeAttached()
      await expect(page.locator('#game canvas')).toHaveCount(0)
      await page.goBack()
      await expect(page).toHaveURL(path)
      await expect(page.getByRole('heading', { name: 'In words' })).toHaveCount(0)
    }
  })

  test('don’t ask for JavaScript, which only the house needs', async ({ request }) => {
    const notice = 'The house needs JavaScript'
    expect(await (await request.get('/writing/changelog')).text()).not.toMatch(new RegExp(`<noscript>.*${notice}`))
    expect(await (await request.get('/house')).text()).toMatch(new RegExp(`<noscript>.*${notice}`))
  })

  test('all have the home page’s bar, which leads home and to every subject', async ({ page }) => {
    await page.goto('/')
    const bar = page.locator('.site > header')
    const words = await bar.innerText()
    const height = (await bar.boundingBox())!.height
    for (const path of ['/projects/homelab', '/writing', '/writing/changelog', '/writing/projects/house/how-this-site-works', '/photography', '/no-such-page']) {
      await page.goto(path)
      expect(await bar.innerText(), path).toBe(words)
      expect((await bar.boundingBox())!.height, path).toBeCloseTo(height, 0)
    }
    await bar.getByRole('link', { name: 'João Rodrigues' }).click()
    await expect(page).toHaveURL('/')
    await page.goto('/projects/homelab')
    await expect(bar.getByRole('link', { name: 'Home server' })).toHaveAttribute('aria-current', 'true')
    await bar.getByRole('link', { name: 'Photography' }).click()
    await expect(page).toHaveURL('/photography')
  })

  test('the guides start with their chapters, without the bookshelf', async ({ page }) => {
    await page.goto('/writing')
    await expect(page.getByRole('region', { name: 'Acultura-te' }).getByRole('article').first()).toBeVisible()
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
    '/writing/changelog',
    '/writing/projects/raspberry-pi/home-server-part-1-foundation',
    '/photography',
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

test('a project’s story is under its view, on the same page', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/')
  // A word that answers means the page is ready, and its canvas the one that stays.
  await wayWord(page).click()
  await expect(wayWord(page)).toContainText('time')
  await page.locator('canvas').evaluate((canvas) => canvas.setAttribute('data-first', ''))
  await page.getByRole('navigation', { name: 'Get to know' }).getByRole('link', { name: 'Acultura-te' }).click()
  await expect(page).toHaveURL('/projects/acultura-te')
  // The same canvas, so its marks move rather than start again.
  await expect(page.locator('canvas[data-first]')).toHaveCount(1)
  await expect(page.getByRole('heading', { name: 'In words' })).toHaveCount(0)
  const story = page.getByRole('heading', { name: 'How it works' })
  await expect(story).toBeInViewport()
  await page.getByRole('link', { name: 'How it works' }).click()
  await expect.poll(async () => (await story.boundingBox())!.y).toBeLessThan(200)
  await wayWord(page).click()
  await expect(page).toHaveURL('/projects/acultura-te?by=category')
  await page.goto('/?know=acultura-te&by=articles')
  await expect(story).toBeVisible()
})

test('a project’s own address has its story and title in the HTML', async ({ request }) => {
  for (const [slug, text] of [['acultura-te', 'Collect'], ['homelab', 'Outside watcher'], ['house', 'How it is made']]) {
    const html = await (await request.get('/projects/' + slug)).text()
    expect(html).toContain(text)
    expect(html).toContain('id="story"')
    expect(html).toMatch(new RegExp('rel="canonical" href="[^"]*/projects/' + slug + '"'))
  }
})

test('the experience is only under João and his work', async ({ page }) => {
  for (const subject of SUBJECTS) {
    await page.goto(addressOf({ subject, way: subject.ways[0] }))
    const experience = page.getByRole('heading', { name: 'Experience', exact: true })
    await expect(experience, subject.key).toHaveCount(['joao', 'work'].includes(subject.key) ? 1 : 0)
    await expect(page.locator('main section h2').last(), subject.key).toBeVisible()
  }
  await expect(page.getByRole('region', { name: 'Latest changes' })).toBeVisible()
})

test('the plain list is one click away from every kind of subject', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  for (const path of ['/?know=work&by=skill', '/projects/homelab', '/photography', '/writing']) {
    await page.goto(path)
    await page.getByRole('link', { name: 'Plain list' }).click()
    await expect(page).toHaveURL('/#words')
    await expect.poll(async () => (await page.getByRole('heading', { name: 'In words' }).boundingBox())?.y).toBeLessThan(200)
  }
})

test('the photography has its albums and gallery under it, not the experience', async ({ page }) => {
  await page.goto('/photography')
  await expect(page.getByRole('heading', { name: 'Experience' })).toHaveCount(0)
  const albums = page.getByRole('region', { name: 'Albums' })
  await expect(albums.getByRole('link').first()).toHaveAttribute('href', /^\/photography\/.+/)
  await page.getByTestId('photo-card').first().click()
  const photo = page.getByRole('dialog')
  await expect(photo).toBeVisible()
  // The arrows move between photographs here, not between subjects.
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.keyboard.press('ArrowRight')
  await expect(page).toHaveURL('/photography')
  await page.goBack()
  await expect(photo).toHaveCount(0)
  await expect(albums).toBeVisible()
  await albums.getByRole('link').first().click()
  await expect(page).toHaveURL(/\/photography\/.+/)
})

test('the home server’s parts say what they do when chosen', async ({ page }) => {
  await page.goto('/projects/homelab?by=app')
  const part = page.getByRole('button', { name: 'Home Assistant' })
  await part.click()
  await expect(part).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('region', { name: 'Get to know João' }).getByText('It follows Plex')).toBeVisible()
  await part.click()
  await expect(page.getByText('The ring is the monitoring')).toBeVisible()
})

test('the agent’s steps follow one another until one is chosen', async ({ page }) => {
  await page.goto('/projects/homelab?by=agent')
  await expect(page.getByRole('button', { name: '2. A look around' })).toHaveAttribute('aria-current', 'step', { timeout: 10_000 })
  const button = page.getByRole('button', { name: '4. A button' })
  await button.click()
  await page.waitForTimeout(5500)
  await expect(button).toHaveAttribute('aria-current', 'step')
})

test('both featured projects link to their own overview and guide', async ({ page }) => {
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
test('the plain list goes from experience to education', async ({ page }) => {
  await page.goto('/')
  const headings = await page.locator('#words h2').allTextContents()
  expect(headings).toEqual(['In words', 'In João’s own words', 'Experience', 'Projects', 'Skills', 'Guides', 'Photography', 'Education'])
})
