import { expect, test } from '@playwright/test'

test.describe('persona gallery', () => {
  test('/persona renders calling card and thief select', async ({ page }) => {
    await page.goto('/persona')
    await expect(page.getByRole('heading', { name: /take your heart/i })).toBeVisible({
      timeout: 15_000,
    })
    await expect(page.getByRole('heading', { name: /character select/i })).toBeVisible()
    // With P5_ASSETS_KEY (deploy/preview) real art is wired; without it, placeholders.
    // Either way the gallery shell must load.
    const placeholder = page.getByRole('status').filter({ hasText: /placeholder mode/i })
    const readyBannerHidden = (await placeholder.count()) === 0
    if (readyBannerHidden) {
      const realArt = page.locator('.p5-thief-card img, .p5-thief-card__media img').first()
      await expect(realArt).toBeVisible({ timeout: 15_000 })
      await expect
        .poll(() => realArt.evaluate((img) => (img as HTMLImageElement).naturalWidth), {
          timeout: 15_000,
        })
        .toBeGreaterThan(0)
    } else {
      await expect(placeholder).toBeVisible()
      await expect(page.locator('.p5-placeholder').first()).toBeVisible()
    }
  })

  test('/persona/gallery filters render', async ({ page }) => {
    await page.goto('/persona/gallery')
    await expect(page.getByText(/matches/i)).toBeVisible({ timeout: 15_000 })
    await page.getByLabel('Game').selectOption({ label: 'Persona 5 Royal' })
    await expect(page.getByText(/matches/i)).toBeVisible()
  })

  test('/persona/gallery opens lightbox from a card', async ({ page }) => {
    await page.goto('/persona/gallery?category=Portraits')
    const card = page.locator('.p5-gallery__hit').first()
    await expect(card).toBeVisible({ timeout: 15_000 })
    await card.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText(/filename/i)).toBeVisible()
    await expect(dialog.getByText(/^1\s*\/\s*\d+/)).toBeVisible()
    await page.keyboard.press('ArrowRight')
    await expect(dialog.getByText(/^2\s*\/\s*\d+/)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
  })

  test('/persona/thieves/joker opens character page', async ({ page }) => {
    await page.goto('/persona/thieves/joker')
    await expect(page.getByRole('heading', { name: 'Joker', exact: true })).toBeVisible({
      timeout: 15_000,
    })
  })

  test('archive still has Persona nav link', async ({ page }) => {
    await page.goto('/')
    await expect(
      page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Persona' }),
    ).toBeVisible()
  })
})
