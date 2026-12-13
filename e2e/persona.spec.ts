import { expect, test } from '@playwright/test'

test.describe('persona gallery', () => {
  test('/persona renders calling card in placeholder mode', async ({ page }) => {
    await page.goto('/persona')
    await expect(page.getByRole('heading', { name: /take your heart/i })).toBeVisible({
      timeout: 15_000,
    })
    await expect(page.getByRole('status')).toContainText(/placeholder mode/i)
    await expect(page.getByRole('heading', { name: /character select/i })).toBeVisible()
  })

  test('/persona/gallery filters render', async ({ page }) => {
    await page.goto('/persona/gallery')
    await expect(page.getByText(/matches/i)).toBeVisible({ timeout: 15_000 })
    await page.getByLabel('Game').selectOption({ label: 'Persona 5 Royal' })
    await expect(page.getByText(/matches/i)).toBeVisible()
  })

  test('/persona/thieves/joker opens character page', async ({ page }) => {
    await page.goto('/persona/thieves/joker')
    await expect(page.getByRole('heading', { name: 'Joker', exact: true })).toBeVisible({
      timeout: 15_000,
    })
  })

  test('archive still has Persona nav link', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Persona' })).toBeVisible()
  })
})
