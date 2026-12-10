import { expect, test } from '@playwright/test'

test('site serves the agent index and all package guide links', async ({ request }) => {
  const index = await request.get('/llms.txt')
  expect(index.ok()).toBe(true)
  expect(index.headers()['content-type']).not.toContain('text/html')
  const body = await index.text()
  expect(body).toContain('# @hum2a/playground')

  const links = [...body.matchAll(/\]\((docs\/package\/[^)]+)\)/g)]
  expect(links).toHaveLength(3)
  for (const [, path] of links) {
    const doc = await request.get('/' + path)
    expect(doc.ok()).toBe(true)
    expect(doc.headers()['content-type']).not.toContain('text/html')
    expect(await doc.text()).toMatch(/^# /)
  }
})

test('/docs renders every npm package import and interactive subpath explorer', async ({
  page,
}) => {
  await page.goto('/docs')
  await expect(
    page.getByRole('heading', { name: /Every import for @hum2a\/playground/i }),
  ).toBeVisible()

  // Package manager switcher updates install command
  await page.getByRole('tab', { name: 'pnpm' }).click()
  await expect(page.getByText('pnpm add @hum2a/playground')).toBeVisible()

  // Filter index by runtime exports
  await page.getByRole('button', { name: /^Runtime \(/ }).click()
  for (const symbol of [
    'specimens',
    'getSpecimen',
    'resolvePayload',
    'resolveSpecimen',
    'getSpecimenFrameProps',
    'Button',
    'SpecimenEmbed',
  ]) {
    await expect(
      page.locator('.docs-index-list').getByRole('link', { name: symbol, exact: true }),
    ).toBeVisible()
  }

  await page.getByRole('button', { name: /^Subpath \(/ }).click()
  await expect(
    page.locator('.docs-index-list').getByRole('link', { name: 'getSpecimenPrompt', exact: true }),
  ).toBeVisible()

  // Filter index by types
  await page.getByRole('button', { name: /^Types \(/ }).click()
  await expect(
    page.locator('.docs-index-list').getByRole('link', { name: 'SpecimenFrameProps', exact: true }),
  ).toBeVisible()
  await expect(
    page.locator('.docs-index-list').getByRole('link', { name: 'InspirationWorkId', exact: true }),
  ).toBeVisible()

  // Interactive subpath explorer generates exact slug import
  const explorer = page.locator('.subpath-explorer')
  await explorer.getByRole('searchbox').fill('coming-soon-tape')
  await explorer.getByRole('option', { name: /coming-soon-tape/i }).click()
  await expect(explorer).toContainText("@hum2a/playground/specimens/coming-soon-tape")

  // Recipe tab switcher
  await page.getByRole('tab', { name: 'Vanilla DOM' }).click()
  await expect(page.locator('.docs-recipes__panel')).toContainText('document.createElement')
})
