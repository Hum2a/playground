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
