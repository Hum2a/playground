import { expect, test } from '@playwright/test'

test('unknown routes render a 404 instead of the catalogue', async ({ page }) => {
  await page.goto('/not-a-plate')
  await expect(
    page.getByRole('heading', { name: 'That plate is not in the archive' }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Open the catalogue' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.locator('.specimen-plate').first()).toBeVisible({ timeout: 15_000 })
})

test('about explains the archive', async ({ page }) => {
  await page.goto('/about')
  await expect(page.getByRole('heading', { name: 'A parts catalogue for motion.' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Package' })).toBeVisible()
  await expect(page.getByText('npm install @hum2a/playground')).toBeVisible()
})

test('theme choice persists across reloads', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Switch to light theme' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: 'Switch to dark theme' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('an empty search explains itself and can be cleared', async ({ page }) => {
  await page.goto('/?q=zzzz-not-a-specimen')
  await expect(page.getByText('Nothing in the archive matches “zzzz-not-a-specimen”')).toBeVisible()
  await page.locator('.status-panel').getByRole('button', { name: 'Clear filters' }).click()
  await expect(page).not.toHaveURL(/q=/)
  await expect(page.locator('.specimen-plate').first()).toBeVisible({ timeout: 15_000 })
})

test('a phone shows a plate without scrolling through every filter', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Filters', exact: true })).toBeVisible()
  const plate = page.locator('.specimen-plate').first()
  await expect(plate).toBeVisible({ timeout: 15_000 })
  const box = await plate.boundingBox()
  expect(box).not.toBeNull()
  expect(box!.y).toBeGreaterThanOrEqual(0)
  expect(box!.y).toBeLessThan(844)

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  )
  expect(overflow).toBe(false)
})

test('detail, docs, and playground stay within the viewport width on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const path of ['/s/coming-soon-tape', '/playground', '/docs', '/about']) {
    await page.goto(path)
    await expect(page.locator('main')).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    )
    expect(overflow, path).toBe(false)
  }
})
