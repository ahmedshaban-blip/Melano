import { expect, test, prepareVisualPage } from './visual-fixture.js'

const SNAPSHOT_DIR = '.agents/workspace/min-stock-level/snapshots'

test.describe('min-stock-level visual baseline @visual', () => {
  test.use({ authMode: 'admin' })

  test('[AC-01] admin settings panel and low-stock alert card baseline', async ({ visualPage }) => {
    const { page } = visualPage
    await prepareVisualPage(page, '/admin', '.admin-layout-root')

    const lowStockHeading = page.getByRole('heading', { name: /تنبيه حرج للمخزون/ })
    await expect(lowStockHeading).toBeVisible()
    const lowStockCard = lowStockHeading.locator('xpath=../../..')

    const settingsPanel = page.locator('.admin-settings-panel')
    await expect(settingsPanel).toBeVisible()
    await settingsPanel.locator('summary').click()
    await expect(settingsPanel).toHaveAttribute('open', '')

    if (process.env.CAPTURE_BASELINE === '1') {
      await lowStockCard.screenshot({ path: `${SNAPSHOT_DIR}/admin-low-stock-alert-card-baseline.png` })
      await settingsPanel.screenshot({ path: `${SNAPSHOT_DIR}/admin-settings-panel-baseline.png` })
    }

    await expect(lowStockCard).toHaveScreenshot('min-stock-low-stock-card.png')
  })
})
