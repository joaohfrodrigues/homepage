import { test, expect } from './fixtures'

test.describe('Landing page', () => {
  test('shows the work without the game, and leads into the house', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Data Engineer')
    await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Latest writing' })).toBeVisible()
    // The game only boots inside the house.
    await expect(page.locator('canvas')).toHaveCount(0)

    await page.getByRole('link', { name: 'Enter the house' }).first().click()
    await expect(page).toHaveURL('/house')
    await expect(page.locator('canvas')).toBeVisible()
  })
})

test.describe('Reader mode', () => {
  const article = '/writing/projects/raspberry-pi/home-server-part-1-foundation'

  test('an article reached from outside the house is a plain page', async ({ page }) => {
    await page.goto(article)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Part 1')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.locator('canvas')).toHaveCount(0)
    await page.getByRole('link', { name: 'Enter the house' }).click()
    await expect(page).toHaveURL('/house')
    await expect(page.locator('canvas')).toBeVisible()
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
