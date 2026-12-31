import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test, expect } from './fixtures'

const ARTICLES_DIR = join(process.cwd(), 'content/articles')
const today = new Date().toISOString().slice(0, 10)

/** The raspberry-pi chapters split by whether the site should show them, read from their front matter. */
function raspberryPiArticles() {
  const articles = readdirSync(ARTICLES_DIR)
    .filter((file) => file.endsWith('.mdoc'))
    .map((file) => {
      const source = readFileSync(join(ARTICLES_DIR, file), 'utf8')
      const field = (name: string) => {
        const value = source.match(new RegExp(`^${name}: (.*)$`, 'm'))?.[1] ?? ''
        // Single-quoted YAML scalars escape a quote by doubling it.
        return /^'.*'$/.test(value) ? value.slice(1, -1).replaceAll("''", "'") : value
      }
      return {
        slug: file.replace(/\.mdoc$/, ''),
        title: field('title'),
        project: field('project'),
        chapter: Number(field('chapter')) || Infinity,
        hidden: field('draft') === 'true' || !field('publishedAt') || field('publishedAt') > today,
      }
    })
    .filter((article) => article.project === 'raspberry-pi')
    .sort((a, b) => a.chapter - b.chapter)
  return {
    published: articles.filter((article) => !article.hidden),
    hidden: articles.filter((article) => article.hidden),
  }
}

test.describe('/writing', () => {
  test('lists each guide with its chapters in order, and leads to the guide', async ({ page }) => {
    await page.goto('/writing')
    const guide = page.getByRole('region', { name: 'Raspberry Pi Home Server' })
    const titles = await guide.getByRole('article').getByRole('heading').allTextContents()
    expect(titles).toEqual(raspberryPiArticles().published.map(({ title }) => title))
    await expect(guide.getByRole('article').first()).toContainText(/Updated .+ min read/)
    await guide.getByRole('link', { name: 'Raspberry Pi Home Server' }).click()
    await expect(page).toHaveURL('/writing/projects/raspberry-pi')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Raspberry Pi Home Server')
  })

  test('the latest changes lead to the changelog, whose items lead to chapters', async ({ page }) => {
    await page.goto('/writing')
    await page.getByRole('link', { name: 'See the changelog' }).click()
    await expect(page).toHaveURL('/writing/changelog')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Changelog')
    const links = page.getByRole('region', { name: 'By week' }).getByRole('link')
    for (const href of await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')!))) {
      expect((await page.request.get(href)).status(), href).toBe(200)
    }
  })

  test('the old address of the article about this site leads to its chapter', async ({ page }) => {
    await page.goto('/writing/how-this-site-works')
    await expect(page).toHaveURL('/writing/projects/house/how-this-site-works')
  })
})

test.describe('/writing/projects/[project-slug]', () => {
  test('lists only published chapters for the project', async ({ page }) => {
    const { published, hidden } = raspberryPiArticles()
    await page.goto('/writing/projects/raspberry-pi')
    const articles = page.getByRole('region', { name: 'Chapters' })
    for (const article of published) {
      await expect(articles.getByRole('link', { name: article.title, exact: true })).toBeVisible()
    }
    for (const article of hidden) {
      await expect(page.locator(`a[href$="/${article.slug}"]`)).toHaveCount(0)
    }
  })

  test('clicking a chapter opens it', async ({ page }) => {
    await page.goto('/writing/projects/raspberry-pi')
    const firstLink = page
      .getByRole('link')
      .filter({ hasText: /What the home server runs today/ })
      .first()
    const href = await firstLink.getAttribute('href')
    await firstLink.click()
    await expect(page).toHaveURL(href!)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('What the home server runs today')
  })
})

test.describe('/writing/projects/[project-slug]/[article-slug]', () => {
  test('renders a chapter with breadcrumb, reading time', async ({ page }) => {
    await page.goto('/writing/projects/raspberry-pi/home-server-part-1-foundation')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('What the home server runs today')
    await expect(page.getByText(/min read/)).toBeVisible()
    const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' })
    await expect(breadcrumb.getByRole('link', { name: 'Guides' })).toBeVisible()
    await expect(breadcrumb.getByRole('link', { name: 'Raspberry Pi Home Server' })).toBeVisible()
  })

  test('draft and future-dated chapters return 404 to unauthenticated visitors', async ({ page }) => {
    const { hidden } = raspberryPiArticles()
    test.skip(hidden.length === 0, 'No raspberry-pi article is a draft or future-dated right now')
    for (const article of hidden) {
      const response = await page.goto(`/writing/projects/raspberry-pi/${article.slug}`)
      expect(response?.status(), article.slug).toBe(404)
    }
  })
})
