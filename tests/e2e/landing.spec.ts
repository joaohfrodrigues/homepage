import { test, expect } from './fixtures'

test.describe('Landing page', () => {
  test('shows the work without the game, and leads into the house', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('João Rodrigues')
    await expect(page.getByRole('heading', { name: 'Senior Data Engineer' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Latest writing' })).toBeVisible()
    // The game only boots inside the house.
    await expect(page.locator('canvas')).toHaveCount(0)

    await page.getByRole('link', { name: 'Play the game' }).click()
    await expect(page).toHaveURL('/house')
    await expect(page.locator('canvas')).toBeVisible()
  })
})

test.describe('Landing page extras', () => {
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
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Part 1')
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
