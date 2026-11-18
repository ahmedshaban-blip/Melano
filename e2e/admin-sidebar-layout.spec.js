import { expect, test } from './visual/visual-fixture.js'

// Guards the sidebar label fix: a two-word Arabic nav label (فحص الصور) must sit
// on ONE line beside its icon. Before the fix the label was a bare text node —
// an anonymous flex item that wrapped under the wide icon.
//
// The check is the label's own line box: one line of text occupies a single
// rect whose height is about one line-height. A wrapped label stacks two.
test.describe('admin sidebar nav layout', () => {
  test.use({ authMode: 'admin' })

  test('the two-word nav label renders on a single line', async ({ visualPage }) => {
    const { page } = visualPage
    await page.goto('/admin', { waitUntil: 'domcontentloaded' })

    const auditLink = page.getByRole('link', { name: 'فحص الصور' })
    await expect(auditLink).toBeVisible({ timeout: 15000 })

    const label = auditLink.locator('.sidebar-link__label')
    await expect(label).toHaveCount(1)
    await expect(label).toHaveText('فحص الصور')
    await expect(label).toHaveCSS('white-space', 'nowrap')

    const lineBoxes = await label.evaluate((el) => {
      const range = document.createRange()
      range.selectNodeContents(el)
      return [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0).length
    })
    expect(lineBoxes, 'label wrapped onto multiple lines').toBe(1)
  })
})
