import { expect, type Page, test as base } from '@playwright/test'

// Every test fails if the page logs an error or scrolls sideways.
const test = base.extend<{ page: Page }>({
  page: async ({ page }, use) => {
    const problems: string[] = []
    page.on('pageerror', (error) => problems.push(error.message))
    page.on(
      'console',
      (m) => m.type() === 'error' && !m.text().includes('404') && problems.push(m.text()),
    )
    await use(page)
    expect(problems).toEqual([])
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(0)
  },
})

test('add, find, edit, delete and undo a record', async ({ page }, info) => {
  const title = `Test ${info.project.name} ${Date.now()}`
  await page.goto('/')
  await page.getByRole('link', { name: 'Add record' }).click()

  // A refused form keeps what was typed and says what is wrong, field by field.
  await page.getByLabel('Title', { exact: true }).fill(title)
  await page.getByLabel('Year', { exact: true }).fill('1200')
  await page.getByLabel('forest').check()
  await page.getByRole('button', { name: 'Add to crate' }).click()
  await expect(page.getByText('Enter an artist.')).toBeVisible()
  await expect(page.getByText('Enter a year from 1900')).toBeVisible()
  await expect(page.getByLabel('Artist', { exact: true })).toBeFocused()
  await expect(page.getByLabel('Title', { exact: true })).toHaveValue(title)
  await expect(page.getByLabel('forest')).toBeChecked()

  await page.getByLabel('Artist', { exact: true }).fill('The Testers')
  await page.getByLabel('Year', { exact: true }).fill('1999')
  await page.getByLabel('Soul').check()
  await page.getByLabel('4 stars').check()
  await page.getByRole('button', { name: 'Add to crate' }).click()
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
  await expect(page.getByLabel('4 out of 5 stars')).toBeVisible()

  await page.getByRole('link', { name: 'Edit' }).click()
  await expect(page.getByLabel('Artist', { exact: true })).toHaveValue('The Testers')
  await page.getByLabel('Artist', { exact: true }).fill('The Editors')
  await page.getByRole('button', { name: 'Clear' }).click()
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByLabel('Not rated')).toBeVisible()
  await expect(page.locator('main p').filter({ hasText: 'The Editors' })).toBeVisible()

  await page.getByRole('link', { name: 'All records' }).click()
  await page.getByLabel('Search titles and artists').fill(title)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('1 record for')
  await page.locator('main li a').click()

  await page.waitForURL(/\/records\//)
  const address = page.url()
  await page.getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByText('Record deleted')).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByText('Record deleted')).toBeHidden()
  await expect(page.locator('main li a').filter({ hasText: title })).toBeVisible()

  await page.goto(address)
  await page.getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByText('Record deleted')).toBeVisible()
  await expect(page).not.toHaveURL(/deleted/)
  await page.goto(address)
  await expect(
    page.getByRole('heading', { name: 'That record is not in the crate.' }),
  ).toBeVisible()
})

test('genres, sorting and an empty search', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('navigation', { name: 'Genres' }).getByRole('link', { name: /Jazz/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('jazz records')
  await page.getByLabel('Sort by').selectOption('year')
  await expect(page).toHaveURL(/genre=Jazz&sort=year/)
  await expect(page.locator('main li a').first()).toContainText('Second Breakfast')

  await page.getByLabel('Search titles and artists').fill('zzzz')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nothing for “zzzz”.')
  await page.getByRole('link', { name: 'Show every record' }).click()
  await expect(page.getByLabel('Search titles and artists')).toHaveValue('')
  await expect(page.locator('main li').nth(10)).toBeVisible()
})
